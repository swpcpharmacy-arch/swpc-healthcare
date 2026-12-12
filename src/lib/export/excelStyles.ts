import type { Worksheet } from 'exceljs';

export const BRAND_TEAL_HEX = '0F766E';
export const BRAND_TEAL_LIGHT_HEX = 'F0FDFA';
export const ZEBRA_SLATE_HEX = 'F8FAFC';
export const BORDER_SLATE_HEX = 'CBD5E1';

/**
 * Dynamically imports ExcelJS so it never bloats initial page JS bundles.
 */
export async function getExcelJS() {
  const mod = await import('exceljs');
  return mod.default ?? mod;
}

export function applySheetTitle(
  sheet: Worksheet,
  title: string,
  subtitle: string,
  columnCount: number
): number {
  const titleRow = sheet.addRow([title]);
  titleRow.font = { name: 'Sarabun', size: 14, bold: true, color: { argb: 'FF0F172A' } };
  if (columnCount > 1) {
    sheet.mergeCells(1, 1, 1, columnCount);
  }
  titleRow.height = 24;

  const subRow = sheet.addRow([subtitle]);
  subRow.font = { name: 'Sarabun', size: 10, italic: true, color: { argb: 'FF475569' } };
  if (columnCount > 1) {
    sheet.mergeCells(2, 1, 2, columnCount);
  }
  subRow.height = 18;

  sheet.addRow([]); // blank spacer row (row 3)
  return 4; // header row index
}

export function styleTableHeader(
  sheet: Worksheet,
  headerRowNumber: number,
  headers: string[]
): void {
  const row = sheet.getRow(headerRowNumber);
  row.values = headers;
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { name: 'Sarabun', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${BRAND_TEAL_HEX}` },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: `FF${BRAND_TEAL_HEX}` } },
      bottom: { style: 'thin', color: { argb: `FF${BRAND_TEAL_HEX}` } },
      left: { style: 'thin', color: { argb: 'FF0D9488' } },
      right: { style: 'thin', color: { argb: 'FF0D9488' } },
    };
  });

  sheet.views = [{ state: 'frozen', ySplit: headerRowNumber }];
}

export function styleDataRow(
  row: ReturnType<Worksheet['addRow']>,
  isZebra: boolean,
  isSummary = false
): void {
  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.font = {
      name: 'Sarabun',
      size: 10.5,
      bold: isSummary,
      color: { argb: 'FF0F172A' },
    };
    if (isSummary) {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: `FF${BRAND_TEAL_LIGHT_HEX}` },
      };
    } else if (isZebra) {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: `FF${ZEBRA_SLATE_HEX}` },
      };
    }
    cell.border = {
      top: { style: 'thin', color: { argb: `FF${BORDER_SLATE_HEX}` } },
      bottom: { style: 'thin', color: { argb: `FF${BORDER_SLATE_HEX}` } },
      left: { style: 'thin', color: { argb: `FF${BORDER_SLATE_HEX}` } },
      right: { style: 'thin', color: { argb: `FF${BORDER_SLATE_HEX}` } },
    };
    cell.alignment = { vertical: 'top', wrapText: true };
  });
}

export function autoFitColumns(
  sheet: Worksheet,
  minWidth = 10,
  maxWidth = 48
): void {
  sheet.columns.forEach((col) => {
    let maxLen = minWidth;
    col.eachCell?.({ includeEmpty: false }, (cell) => {
      // Skip merged title rows (rows 1 and 2)
      if (Number(cell.row) <= 2) return;
      const val = cell.value;
      const text = val === null || val === undefined ? '' : String(val);
      const longestLine = text
        .split('\n')
        .reduce((m, line) => Math.max(m, line.length), 0);
      if (longestLine + 3 > maxLen) {
        maxLen = longestLine + 3;
      }
    });
    col.width = Math.min(maxWidth, Math.max(minWidth, maxLen));
  });
}
