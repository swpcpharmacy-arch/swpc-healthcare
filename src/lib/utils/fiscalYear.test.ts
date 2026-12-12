import { describe, expect, it } from 'vitest';
import {
  formatThaiDate,
  getCurrentFiscalYearBE,
  getFiscalYearBEFromDate,
  getFiscalYearRange,
  getSelectableFiscalYears,
} from './fiscalYear';

describe('Thai Fiscal Year Helpers', () => {
  it('calculates fiscal year across Sep 30 / Oct 1 boundary without timezone drift', () => {
    expect(getFiscalYearBEFromDate('2026-09-30')).toBe(2569);
    expect(getFiscalYearBEFromDate('2026-10-01')).toBe(2570);
    expect(getFiscalYearBEFromDate('2026-12-12')).toBe(2570);
    expect(getFiscalYearBEFromDate('2027-01-15')).toBe(2570);
    expect(getFiscalYearBEFromDate('2027-09-30')).toBe(2570);
    expect(getFiscalYearBEFromDate('2027-10-01')).toBe(2571);
  });

  it('computes current fiscal year from Date object', () => {
    expect(getCurrentFiscalYearBE(new Date(2025, 8, 30))).toBe(2568); // Sep 30, 2025
    expect(getCurrentFiscalYearBE(new Date(2025, 9, 1))).toBe(2569); // Oct 1, 2025
  });

  it('returns exact fiscal year range in ISO CE dates', () => {
    const range = getFiscalYearRange(2570);
    expect(range.startDate).toBe('2026-10-01');
    expect(range.endDate).toBe('2027-09-30');
    expect(range.label).toContain('2570');
  });

  it('generates selectable fiscal years covering 2567 through current FY', () => {
    const years = getSelectableFiscalYears(2571);
    expect(years).toEqual([2567, 2568, 2569, 2570, 2571]);
  });

  it('formats Thai date safely or returns fallback', () => {
    expect(formatThaiDate(null)).toBe('-');
    expect(formatThaiDate('2026-10-01')).not.toBe('-');
  });
});
