# Open-source decision record

## Adopt now

### Microsoft Playwright 1.58.2

- Source: https://github.com/microsoft/playwright
- License: Apache-2.0
- Strategy: use as a pinned npm dependency behind the site-adapter boundary.
- Fit: mature browser automation, structured locators, file upload, response monitoring, screenshots, traces, and Chrome/Chromium support.
- Packaging: commit `package-lock.json`; do not bundle browser binaries or `node_modules`.
- Revisit: update after adapter tests pass on a newer pinned release.

### ExcelJS 4.4.0

- Source: https://github.com/exceljs/exceljs
- License: MIT
- Strategy: use as a pinned npm dependency behind the workbook adapter.
- Fit: read and write existing XLSX files without requiring Microsoft Excel.
- Known constraint: dependency audit results must be reviewed for each release; use trusted local workbooks and test any transitive override against ExcelJS's CommonJS UUID call before publishing.
- Security control: override the transitive `uuid` package to 11.1.1 until ExcelJS adopts a non-vulnerable supported range; remove the override only after `npm audit` and workbook tests pass without it.

## Absorb into the architecture

### Playwright code generation and Record & Replay

Use demonstrations and recorded actions to accelerate discovery, but rewrite generated steps into stable semantic locators, explicit waits, validation, and adapter tests. Do not treat recorded coordinates or generated code as production-ready.

## Future candidate

### Playwright MCP

Consider for interactive discovery and agent-operated browsing. Keep the delivered automation project independent and deterministic so it can run without an MCP server.

## Rejected for version 1

- Bundling `node_modules`: large, platform-sensitive, difficult to audit and update.
- Bundling browser binaries: large and operating-system-specific.
- A general visual RPA engine: substantially larger scope than the validated Playwright and ExcelJS architecture.
- A graphical first-run configurator: useful later, but not required to validate the reusable automation framework.
