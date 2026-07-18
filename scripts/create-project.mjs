import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const skillDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const templateDir = path.join(skillDir, 'assets', 'automation-template');
const destinationArg = process.argv[2];
const projectName = process.argv[3] || (destinationArg ? path.basename(path.resolve(destinationArg)) : 'automation-project');

if (!destinationArg) {
  console.error('Usage: node scripts/create-project.mjs <destination> [project-name]');
  process.exit(2);
}

const destination = path.resolve(destinationArg);
try {
  await fs.access(destination);
  const entries = await fs.readdir(destination);
  if (entries.length) throw new Error(`Destination is not empty: ${destination}`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

await fs.mkdir(destination, { recursive: true });
for (const entry of await fs.readdir(templateDir, { withFileTypes: true })) {
  await fs.cp(
    path.join(templateDir, entry.name),
    path.join(destination, entry.name),
    { recursive: true, errorOnExist: true, force: false },
  );
}

const packagePath = path.join(destination, 'package.json');
const packageJson = JSON.parse(await fs.readFile(packagePath, 'utf8'));
packageJson.name = projectName.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'automation-project';
await fs.writeFile(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8');

const configExample = path.join(destination, 'config.example.json');
await fs.copyFile(configExample, path.join(destination, 'config.json'));
const specExample = path.join(destination, 'workflow-spec.example.json');
await fs.copyFile(specExample, path.join(destination, 'workflow-spec.json'));

console.log(`Created automation project: ${destination}`);
console.log('Next: edit workflow-spec.json and config.json, implement src/site-adapter.mjs, then run npm ci and npm test.');
