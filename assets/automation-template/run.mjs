import { runAutomation } from './src/core/runtime.mjs';
import adapter from './src/site-adapter.mjs';

runAutomation({ adapter, argv: process.argv.slice(2) }).catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
