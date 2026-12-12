import { describe, expect, it } from 'vitest';
import ExcelJS from 'exceljs';
import { buildCsvString, escapeCsvCell } from './csvUtils';
import { buildMEExportData, createMEWorkbookBuffer } from './meExport';
import {
  buildUnsafeProductsExportData,
  createUnsafeProductsWorkbookBuffer,
} from './unsafeProductsExport';
import {
  createPart7NetworkWorkbookBuffer,
  createPart7SingleWorkbookBuffer,
} from './part7Export';
import { DEFAULT_ME_RECORDS } from '@/lib/data/defaultMEData';
import { DEFAULT_UNSAFE_PRODUCTS } from '@/lib/data/defaultUnsafeProductsData';
import { ALL_PART7_ITEMS } from '@/lib/data/part7RubricData';
import { calculatePart7Score } from '@/lib/part7/scoring-engine';
import { Part7EvaluationRecord } from '@/lib/part7/types';

describe('Data Export Engine (CSV & ExcelJS)', () => {
  it('builds UTF-8 BOM CSV and prevents formula injection', () => {
    expect(escapeCsvCell('=CMD()')).toBe("'=CMD()");
    expect(escapeCsvCell('-12.5')).toBe('-12.5');
    expect(escapeCsvCell('สวัสดี, "รพ.สต."')).toBe('"สวัสดี, ""รพ.สต."""');

    const csv = buildCsvString(['หน่วยงาน', 'คะแนน'], [['รพ.สต.คลองกระจง', 75]]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('รพ.สต.คลองกระจง,75');
  });

  it('aggregates ME statistics and builds readable 3-sheet Excel workbook', async () => {
    const dataset = buildMEExportData(DEFAULT_ME_RECORDS, [
      { name: 'โรงพยาบาลสวรรคโลก' },
    ]);
    expect(dataset.total).toBe(DEFAULT_ME_RECORDS.length);
    expect(dataset.hospitalRows.length).toBeGreaterThanOrEqual(1);

    const buffer = await createMEWorkbookBuffer(
      DEFAULT_ME_RECORDS,
      [{ name: 'โรงพยาบาลสวรรคโลก' }],
      'ข้อมูลสะสมทั้งหมด',
      'ทุกหน่วยบริการ'
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(Buffer.from(buffer) as any);
    expect(wb.worksheets.map((w) => w.name)).toEqual([
      'สรุปสถิติ ME',
      'แยกตามหน่วยบริการ',
      'รายการอุบัติการณ์',
    ]);
    const listSheet = wb.getWorksheet('รายการอุบัติการณ์');
    expect(listSheet?.rowCount).toBe(4 + DEFAULT_ME_RECORDS.length);
  });

  it('aggregates Unsafe Products and builds readable 2-sheet Excel workbook', async () => {
    const dataset = buildUnsafeProductsExportData(DEFAULT_UNSAFE_PRODUCTS);
    expect(dataset.total).toBe(DEFAULT_UNSAFE_PRODUCTS.length);

    const buffer = await createUnsafeProductsWorkbookBuffer(DEFAULT_UNSAFE_PRODUCTS);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(Buffer.from(buffer) as any);
    expect(wb.worksheets.map((w) => w.name)).toEqual([
      'สรุปเฝ้าระวัง คบส.',
      'ทะเบียนผลิตภัณฑ์และร้านชำ',
    ]);
    const regSheet = wb.getWorksheet('ทะเบียนผลิตภัณฑ์และร้านชำ');
    expect(regSheet?.rowCount).toBe(4 + DEFAULT_UNSAFE_PRODUCTS.length);
  });

  it('builds Part 7 Network and Single 82-Item Excel workbooks', async () => {
    const itemScores = Object.fromEntries(
      ALL_PART7_ITEMS.map((item) => [item.code, { status: 'pass' as const, score: 1 }])
    );
    const calc = calculatePart7Score(itemScores);

    const sampleEval: Part7EvaluationRecord = {
      id: 'ev-1',
      hospital_name: 'โรงพยาบาลส่งเสริมสุขภาพตำบลหนองกลับ',
      fiscal_year: 2570,
      evaluation_type: 'external_evaluation',
      round_number: 1,
      evaluation_date: '2026-12-10',
      evaluator_name: 'ภก.ทดสอบ นิเทศงาน',
      evaluator_role: 'primary_care_pharmacist',
      evaluator_organization: 'รพ.สวรรคโลก',
      pharmacy_score: calc.pharmacyScore,
      consumer_score: calc.consumerScore,
      total_score: calc.totalScore,
      max_score: 82,
      score_percent: calc.scorePercent,
      pass_status: calc.passStatus,
      pass_count: calc.passCount,
      partial_count: calc.partialCount,
      fail_count: calc.failCount,
      exempt_count: calc.exemptCount,
      section_scores: calc.sectionScores,
      item_scores: itemScores,
      status: 'submitted',
      created_at: '2026-12-10T09:00:00Z',
    };

    const netBuffer = await createPart7NetworkWorkbookBuffer(
      [{ id: 'h1', name: 'โรงพยาบาลส่งเสริมสุขภาพตำบลหนองกลับ' }],
      [sampleEval],
      2570
    );
    const netWb = new ExcelJS.Workbook();
    await netWb.xlsx.load(Buffer.from(netBuffer) as any);
    expect(netWb.worksheets.map((w) => w.name)).toEqual([
      'สรุปคะแนนเครือข่าย',
      'ประวัติการประเมินทั้งหมด',
    ]);

    const singleBuffer = await createPart7SingleWorkbookBuffer(sampleEval);
    const singleWb = new ExcelJS.Workbook();
    await singleWb.xlsx.load(Buffer.from(singleBuffer) as any);
    expect(singleWb.worksheets.map((w) => w.name)).toEqual([
      'สรุปผล 10 หมวด',
      'รายละเอียด 82 ข้อ',
    ]);
    expect(singleWb.getWorksheet('รายละเอียด 82 ข้อ')?.rowCount).toBe(4 + 82);
  });
});
