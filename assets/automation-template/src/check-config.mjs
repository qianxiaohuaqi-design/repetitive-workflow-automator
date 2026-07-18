import { loadConfig } from './core/config.mjs';

const config = await loadConfig();
console.log(`Configuration is valid for ${config.projectName}.`);
