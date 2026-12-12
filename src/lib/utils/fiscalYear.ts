/**
 * Thai Fiscal Year Helpers (1 ต.ค. – 30 ก.ย.)
 * Avoids UTC timezone off-by-one shifts when parsing YYYY-MM-DD strings.
 */

export function getCurrentFiscalYearBE(date: Date = new Date()): number {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed: 9 = October
  const fiscalYearCE = month >= 9 ? year + 1 : year;
  return fiscalYearCE + 543;
}

export function getFiscalYearBEFromDate(dateInput: string | Date): number {
  if (typeof dateInput === 'string') {
    const match = dateInput.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10); // 1-12
      const fiscalYearCE = month >= 10 ? year + 1 : year;
      return fiscalYearCE + 543;
    }
  }
  const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return getCurrentFiscalYearBE();
  }
  return getCurrentFiscalYearBE(parsed);
}

export function getFiscalYearRange(fiscalYearBE: number): {
  startDate: string;
  endDate: string;
  label: string;
} {
  const endCE = fiscalYearBE - 543;
  const startCE = endCE - 1;
  const startBE = fiscalYearBE - 1;
  return {
    startDate: `${startCE}-10-01`,
    endDate: `${endCE}-09-30`,
    label: `ปีงบประมาณ ${fiscalYearBE} (1 ต.ค. ${startBE} – 30 ก.ย. ${fiscalYearBE})`,
  };
}

export function getSelectableFiscalYears(currentFY?: number): number[] {
  const activeFY = currentFY ?? getCurrentFiscalYearBE();
  const minYear = 2567;
  const maxYear = Math.max(2570, activeFY);
  const years: number[] = [];
  for (let y = minYear; y <= maxYear; y++) {
    years.push(y);
  }
  return years;
}

export function formatThaiDate(dateInput?: string | null): string {
  if (!dateInput) return '-';
  const match = dateInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return dateInput;
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
