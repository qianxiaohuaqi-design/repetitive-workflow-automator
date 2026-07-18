import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const skillDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const templateDir = path.join(skillDir, 'assets', 'automation-template');
const required = [
  'package.json',
  'config.example.json',
  'workflow-spec.example.json',
  'run.mjs',
  'src/site-adapter.mjs',
  'src/core/config.mjs',
  'src/core/runtime.mjs',
  'src/core/workbook.mjs',
  'test/core.test.mjs',
];

for (const relative of required) {
  await fs.access(path.join(templateDir, relative));
}

const pkg = JSON.parse(await fs.readFile(path.join(templateDir, 'package.json'), 'utf8'));
if (pkg.dependencies?.playwright !== '1.58.2') throw new Error('Playwright must remain pinned to 1.58.2 until explicitly reviewed.');
if (pkg.dependencies?.exceljs !== '4.4.0') throw new Error('ExcelJS must remain pinned to 4.4.0 until explicitly reviewed.');

const files = [];
async function collect(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) await collect(full);
    else if (entry.name.endsWith('.mjs')) files.push(full);
  }
}
await collect(templateDir);

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Syntax check failed for ${file}:\n${result.stderr}`);
}

console.log(`Template validation passed (${files.length} JavaScript files).`);
