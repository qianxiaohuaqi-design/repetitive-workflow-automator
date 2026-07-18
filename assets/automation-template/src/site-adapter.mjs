// Replace only this adapter for a new website. Keep reusable runtime behavior in src/core.
const adapter = {
  async prepare({ page, config, paced }) {
    await page.goto(config.site.url, { waitUntil: 'domcontentloaded' });
    if (config.site.initialReadyDelaySeconds) {
      await paced.wait(config.site.initialReadyDelaySeconds * 1000);
    }
    // TODO: wait for a stable, observable page-ready condition.
  },

  async execute({ item }) {
    // TODO: fill the live page, submit once, verify the response, and return the workbook value.
    throw new Error(`Site adapter is not implemented for item ${item.key}.`);
  },

  async reset() {},

  isFatal(error) {
    return /401|403|429|access denied|captcha|authentication/i.test(String(error?.message));
  },
};

export default adapter;
