import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import ExcelJS from 'exceljs';
import { loadConfig } from '../src/core/config.mjs';
import { openWorkbook } from '../src/core/workbook.mjs';
import { columnToNumber, normalizeKey, randomDelayMs, retry } from '../src/core/utils.mjs';

const require = createRequire(import.meta.url);

test('converts Excel column letters', () => {
  assert.equal(columnToNumber('A'), 1);
  assert.equal(columnToNumber('Z'), 26);
  assert.equal(columnToNumber('AA'), 27);
  assert.equal(columnToNumber(19), 19);
});

test('normalizes keys conservatively', () => {
  assert.equal(normalizeKey(' Ａ 公司 '), normalizeKey('A公司'));
});

test('keeps delay inside configured bounds', () => {
  assert.equal(randomDelayMs(0.5, 1.5, () => 0), 500);
  assert.equal(randomDelayMs(0.5, 1.5, () => 1), 1500);
});

test('bounded retry succeeds and stops retrying', async () => {
  let calls = 0;
  const value = await retry(async () => {
    calls += 1;
    if (calls < 2) throw new Error('temporary');
    return 42;
  }, { attempts: 3, delayMs: 0 });
  assert.equal(value, 42);
  assert.equal(calls, 2);
});

test('rejects project names that could escape the state directory', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'automation-config-'));
  try {
    const configPath = path.join(directory, 'config.json');
    await fs.writeFile(configPath, JSON.stringify({
      projectName: '../outside',
      site: { url: 'https://example.com/' },
      excel: {
        inputWorkbook: 'input.xlsx',
        sheetName: 'Data',
        columns: { key: 'A', result: 'D' },
      },
    }));
    await assert.rejects(loadConfig(configPath), /projectName may contain only/);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('keeps ExcelJS transitive UUID calls compatible with the security override', () => {
  const { v4: uuidv4 } = require('uuid');
  assert.match(uuidv4(), /^[a-f0-9-]{36}$/);
});

test('writes results to a new workbook without changing the source', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'automation-workbook-'));
  try {
    const inputWorkbook = path.join(directory, 'input.xlsx');
    const outputDirectory = path.join(directory, 'output');
    const source = new ExcelJS.Workbook();
    const sheet = source.addWorksheet('Data');
    sheet.addRow(['key', 'start', 'end', 'result']);
    sheet.addRow(['Company A', '2026-01-01', '2026-01-02', null]);
    await source.xlsx.writeFile(inputWorkbook);

    const config = {
      projectName: 'test-project',
      excel: {
        inputWorkbook,
        sheetName: 'Data',
        firstDataRow: 2,
        lastDataRow: null,
        columns: { key: 'A', start: 'B', end: 'C', result: 'D' },
        requireStartAndEnd: true,
        skipFilledRows: true,
      },
      output: { directory: outputDirectory, suffix: '_result' },
    };
    const opened = await openWorkbook(config, { completed: {} });
    assert.equal(opened.items.length, 1);
    assert.match(opened.items[0].key, /^[a-f0-9]{64}$/);
    assert.equal(opened.items[0].key.includes('Company A'), false);
    opened.setResult(opened.items[0], 7);
    await opened.save();

    const originalCheck = new ExcelJS.Workbook();
    await originalCheck.xlsx.readFile(inputWorkbook);
    assert.equal(originalCheck.getWorksheet('Data').getCell('D2').value, null);
    const outputCheck = new ExcelJS.Workbook();
    await outputCheck.xlsx.readFile(path.join(outputDirectory, 'input_result.xlsx'));
    assert.equal(outputCheck.getWorksheet('Data').getCell('D2').value, 7);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
