import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { columnToNumber } from './utils.mjs';

const projectDir = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));

function assert(condition, message) {
  if (!condition) throw new Error(`Invalid configuration: ${message}`);
}

export async function loadConfig(configPath = path.join(projectDir, 'config.json')) {
  const raw = JSON.parse(await fs.readFile(configPath, 'utf8'));
  const config = structuredClone(raw);
  config.output ??= {};
  config.runtime ??= {};
  config.browser ??= {};
  assert(typeof config.projectName === 'string' && config.projectName.trim(), 'projectName is required');
  assert(/^[a-z0-9][a-z0-9_-]*$/i.test(config.projectName), 'projectName may contain only letters, numbers, hyphens, and underscores');
  assert(typeof config.site?.url === 'string' && /^https?:\/\//i.test(config.site.url), 'site.url must be an HTTP(S) URL');
  assert(typeof config.excel?.inputWorkbook === 'string' && config.excel.inputWorkbook.trim(), 'excel.inputWorkbook is required');
  assert(typeof config.excel?.sheetName === 'string' && config.excel.sheetName.trim(), 'excel.sheetName is required');

  for (const name of ['key', 'result']) {
    assert(config.excel.columns?.[name] !== undefined, `excel.columns.${name} is required`);
    columnToNumber(config.excel.columns[name]);
  }
  for (const name of ['start', 'end']) {
    if (config.excel.columns?.[name] !== null && config.excel.columns?.[name] !== undefined) {
      columnToNumber(config.excel.columns[name]);
    }
  }

  const minAction = Number(config.runtime?.minimumActionDelaySeconds ?? 0);
  const maxAction = Number(config.runtime?.maximumActionDelaySeconds ?? minAction);
  const minItem = Number(config.runtime?.minimumItemDelaySeconds ?? 0);
  const maxItem = Number(config.runtime?.maximumItemDelaySeconds ?? minItem);
  assert([minAction, maxAction, minItem, maxItem].every(Number.isFinite), 'delay values must be finite numbers');
  assert(minAction >= 0 && maxAction >= minAction, 'action delay range is invalid');
  assert(minItem >= 0 && maxItem >= minItem, 'item delay range is invalid');

  config.__projectDir = projectDir;
  config.excel.inputWorkbook = path.resolve(projectDir, config.excel.inputWorkbook);
  config.output.directory = path.resolve(projectDir, config.output.directory || './output');
  return config;
}
