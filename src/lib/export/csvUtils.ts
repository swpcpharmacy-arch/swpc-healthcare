/**
 * UTF-8 BOM CSV Utilities for Thai Microsoft Excel compatibility
 * Includes formula-injection protection and RFC-4180 escaping.
 */

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value);

  // Prevent CSV formula injection in spreadsheet apps (keep negative numbers like -5 safe)
  if (FORMULA_PREFIX_RE.test(str) && !/^-\d+(\.\d+)?$/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvString(headers: string[], rows: unknown[][]): string {
  const lines: string[] = [];
  lines.push(headers.map(escapeCsvCell).join(','));
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  // UTF-8 BOM ensures Microsoft Excel on Windows displays Thai characters properly
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  if (typeof window === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(
  headers: string[],
  rows: unknown[][],
  filename: string
): void {
  const csv = buildCsvString(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const finalName = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  downloadBlob(blob, finalName);
}

export function downloadExcelBuffer(
  buffer: ArrayBuffer | Uint8Array,
  filename: string
): void {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const finalName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  downloadBlob(blob, finalName);
}
