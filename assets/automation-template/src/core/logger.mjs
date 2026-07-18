import fs from 'node:fs/promises';
import path from 'node:path';

export function createLogger(logDirectory) {
  const eventPath = path.join(logDirectory, 'events.ndjson');
  return async function log(event, details = {}) {
    await fs.mkdir(logDirectory, { recursive: true });
    const record = { time: new Date().toISOString(), event, ...details };
    await fs.appendFile(eventPath, `${JSON.stringify(record)}\n`, 'utf8');
    console.log(`[${record.time}] ${event}${details.message ? `: ${details.message}` : ''}`);
  };
}
