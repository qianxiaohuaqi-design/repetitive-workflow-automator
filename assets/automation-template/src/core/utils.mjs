export function normalizeKey(value) {
  return String(value ?? '').normalize('NFKC').replace(/\s+/g, '').trim();
}

export function columnToNumber(value) {
  if (Number.isInteger(value) && value > 0) return value;
  const text = String(value ?? '').trim().toUpperCase();
  if (!/^[A-Z]+$/.test(text)) throw new Error(`Invalid Excel column: ${value}`);
  let number = 0;
  for (const character of text) number = number * 26 + character.charCodeAt(0) - 64;
  return number;
}

export function randomDelayMs(minSeconds, maxSeconds, random = Math.random) {
  const min = Math.max(0, Number(minSeconds));
  const max = Math.max(min, Number(maxSeconds));
  return Math.round((min + (max - min) * random()) * 1000);
}

export async function sleep(ms) {
  await new Promise(resolve => setTimeout(resolve, ms));
}

export async function retry(operation, options = {}) {
  const attempts = Math.max(1, Number(options.attempts ?? 3));
  const delayMs = Math.max(0, Number(options.delayMs ?? 1000));
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;
      await options.onError?.(error, attempt);
      if (attempt < attempts) await sleep(delayMs);
    }
  }
  throw lastError;
}
