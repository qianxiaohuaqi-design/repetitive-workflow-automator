import fs from 'node:fs/promises';
import path from 'node:path';

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function writeJsonAtomic(filePath, value) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.tmp`;
  await fs.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  await fs.rm(filePath, { force: true });
  await fs.rename(temporary, filePath);
}

export async function openCheckpoint(stateDirectory, projectName) {
  const filePath = path.join(stateDirectory, `${projectName}.progress.json`);
  const state = await readJson(filePath, { version: 1, completed: {}, failed: {} });
  return {
    state,
    async complete(key, result) {
      state.completed[key] = { result, completedAt: new Date().toISOString() };
      delete state.failed[key];
      await writeJsonAtomic(filePath, state);
    },
    async fail(key, error) {
      state.failed[key] = { message: String(error?.message || error), failedAt: new Date().toISOString() };
      await writeJsonAtomic(filePath, state);
    },
  };
}
