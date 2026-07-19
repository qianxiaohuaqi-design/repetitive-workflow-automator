import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import ExcelJS from 'exceljs';
import { columnToNumber, normalizeKey } from './utils.mjs';

function cellText(cell) {
  return String(cell.text ?? cell.value ?? '').trim();
}

function outputPathFor(config) {
  const parsed = path.parse(config.excel.inputWorkbook);
  return path.join(config.output.directory, `${parsed.name}${config.output.suffix || '_automated'}${parsed.ext || '.xlsx'}`);
}

export async function openWorkbook(config, checkpointState) {
  const outputPath = outputPathFor(config);
  await fs.mkdir(config.output.directory, { recursive: true });
  const inputStat = await fs.stat(config.excel.inputWorkbook);
  const sourceIdentity = [
    path.resolve(config.excel.inputWorkbook),
    inputStat.size,
    inputStat.mtimeMs,
  ].join('|');
  const workbookPath = await fs.access(outputPath).then(() => outputPath).catch(() => config.excel.inputWorkbook);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookPath);
  const sheet = workbook.getWorksheet(config.excel.sheetName);
  if (!sheet) throw new Error(`Worksheet not found: ${config.excel.sheetName}`);

  const columns = Object.fromEntries(Object.entries(config.excel.columns).map(([key, value]) => [key, value == null ? null : columnToNumber(value)]));
  const firstRow = Math.max(1, Number(config.excel.firstDataRow || 2));
  const lastRow = config.excel.lastDataRow == null ? sheet.rowCount : Math.min(sheet.rowCount, Number(config.excel.lastDataRow));
  const items = [];

  for (let rowNumber = firstRow; rowNumber <= lastRow; rowNumber += 1) {
    const keyText = cellText(sheet.getCell(rowNumber, columns.key));
    if (!keyText) continue;
    const start = columns.start ? cellText(sheet.getCell(rowNumber, columns.start)) : '';
    const end = columns.end ? cellText(sheet.getCell(rowNumber, columns.end)) : '';
    if (config.excel.requireStartAndEnd && (!start || !end)) continue;
    const resultCell = sheet.getCell(rowNumber, columns.result);
    const keyMaterial = [sourceIdentity, config.excel.sheetName, rowNumber, normalizeKey(keyText), start, end].join('|');
    const key = createHash('sha256').update(keyMaterial).digest('hex');

    const completed = checkpointState.completed[key];
    if (completed) {
      resultCell.value = completed.result.value;
      continue;
    }
    if (config.excel.skipFilledRows && resultCell.value !== null && resultCell.value !== undefined && resultCell.value !== '') continue;
    items.push({ key, rowNumber, recordKey: keyText, start, end, resultColumn: columns.result });
  }

  return {
    workbook,
    sheet,
    items,
    outputPath,
    setResult(item, value) {
      sheet.getCell(item.rowNumber, item.resultColumn).value = value;
    },
    async save() {
      const temporary = `${outputPath}.tmp.xlsx`;
      await workbook.xlsx.writeFile(temporary);
      await fs.rm(outputPath, { force: true });
      await fs.rename(temporary, outputPath);
    },
  };
}
