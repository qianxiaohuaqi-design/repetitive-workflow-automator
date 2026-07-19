import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import process from 'node:process';
import { chromium } from 'playwright';
import { loadConfig } from './config.mjs';
import { openCheckpoint } from './checkpoint.mjs';
import { RunController } from './controller.mjs';
import { createLogger } from './logger.mjs';
import { openWorkbook } from './workbook.mjs';
import { randomDelayMs, retry, sleep } from './utils.mjs';

async function confirm(count) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`About to process ${count} item(s). Type YES to continue: `);
  rl.close();
  if (answer.trim() !== 'YES') throw new Error('Run cancelled by user.');
}

export async function runAutomation({ adapter, argv = [] }) {
  const config = await loadConfig();
  const dryRun = argv.includes('--dry-run') || Boolean(config.runtime.dryRun);
  const stateDirectory = path.join(config.__projectDir, '.automation-state');
  const logDirectory = path.join(config.__projectDir, 'logs');
  const checkpoint = await openCheckpoint(stateDirectory, config.projectName);
  const workbook = await openWorkbook(config, checkpoint.state);
  const log = createLogger(logDirectory);

  console.log(`Project: ${config.projectName}`);
  console.log(`Pending items: ${workbook.items.length}`);
  console.log(`Output: ${workbook.outputPath}`);
  if (dryRun) {
    console.log('Dry run complete. No browser opened and no workbook was written.');
    return;
  }
  if (!workbook.items.length) return;
  if (config.runtime.requireConfirmation) await confirm(workbook.items.length);

  const browser = await chromium.launch({
    channel: config.browser.channel || undefined,
    headless: Boolean(config.browser.headless),
  });
  const page = await browser.newPage();
  const controller = new RunController();
  const paced = {
    wait: sleep,
    async action() {
      await sleep(randomDelayMs(config.runtime.minimumActionDelaySeconds, config.runtime.maximumActionDelaySeconds));
    },
  };
  const screenshot = async label => {
    await fs.mkdir(logDirectory, { recursive: true });
    const safe = String(label).replace(/[^a-z0-9_-]+/gi, '-');
    const filePath = path.join(logDirectory, `${new Date().toISOString().replace(/[:.]/g, '-')}-${safe}.png`);
    await page.screenshot({ path: filePath }).catch(() => {});
    return filePath;
  };

  try {
    await adapter.prepare({ page, config, paced, retry, log, screenshot });
    for (let index = 0; index < workbook.items.length; index += 1) {
      if (await controller.checkpoint() === 'stop') break;
      const item = workbook.items[index];
      await log('item-start', { key: item.key, row: item.rowNumber, index: index + 1, total: workbook.items.length });
      try {
        const result = await adapter.execute({ page, item, config, paced, retry, log, screenshot });
        if (!result || !Object.hasOwn(result, 'value')) throw new Error('Adapter must return an object containing value.');
        await checkpoint.complete(item.key, result);
        workbook.setResult(item, result.value);
        await workbook.save();
        await log('item-complete', { key: item.key, row: item.rowNumber });
        await adapter.reset?.({ page, item, config, paced, retry, log, screenshot });
      } catch (error) {
        const screenshotPath = await screenshot(`row-${item.rowNumber}-failed`);
        await checkpoint.fail(item.key, error);
        await log('item-failed', { key: item.key, message: error.message, screenshotPath });
        if (adapter.isFatal?.(error) || !config.runtime.continueOnItemError) throw error;
      }
      if (index < workbook.items.length - 1) {
        await sleep(randomDelayMs(config.runtime.minimumItemDelaySeconds, config.runtime.maximumItemDelaySeconds));
      }
    }
  } finally {
    controller.dispose();
    await browser.close();
  }
}
