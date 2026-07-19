# Third-party notices

## Playwright 1.58.2

- Source: https://github.com/microsoft/playwright
- License: Apache License 2.0
- Use: browser automation through public APIs.

## ExcelJS 4.4.0

- Source: https://github.com/exceljs/exceljs
- License: MIT License
- Use: XLSX workbook reading and writing through public APIs.
- Security control: its transitive `uuid` dependency is overridden to 11.1.1 and covered by the template compatibility tests.

No upstream source code is copied into this template. Dependencies are installed from the pinned npm lockfile. Review `npm audit` output and upstream releases before publishing an updated template.
