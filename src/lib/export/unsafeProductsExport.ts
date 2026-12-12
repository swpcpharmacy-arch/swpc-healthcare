import {
  ACTION_STATUSES,
  DISTRIBUTION_CHANNELS,
  PRODUCT_CATEGORIES,
  RISK_LEVELS,
  TEST_KIT_OPTIONS,
  UnsafeProductRecord,
} from '@/lib/constants/unsafeProducts';
import { formatThaiDate, getTodayIsoDate } from '@/lib/utils/fiscalYear';
import { downloadCsv, downloadExcelBuffer } from '@/lib/export/csvUtils';
import {
  applySheetTitle,
  autoFitColumns,
  getExcelJS,
  styleDataRow,
  styleTableHeader,
} from '@/lib/export/excelStyles';

export interface UnsafeProductsExportDataset {
  total: number;
  byCategory: Array<{ label: string; count: number }>;
  byTestKit: Array<{ label: string; count: number; isPositive: boolean }>;
  byStatus: Array<{ label: string; count: number }>;
  bySubdistrict: Array<{ subdistrict: string; count: number; positiveCount: number }>;
  headers: string[];
  rows: (string | number)[][];
}

export function buildUnsafeProductsExportData(
  records: UnsafeProductRecord[]
): UnsafeProductsExportDataset {
  const catMap = new Map<string, number>();
  const kitMap = new Map<string, number>();
  const statusMap = new Map<string, number>();
  const subMap = new Map<string, { count: number; positiveCount: number }>();

  for (const r of records) {
    catMap.set(r.product_category, (catMap.get(r.product_category) || 0) + 1);
    kitMap.set(r.test_kit_result, (kitMap.get(r.test_kit_result) || 0) + 1);
    statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1);

    const sub = r.subdistrict?.trim() || 'ไม่ระบุตำบล';
    const cur = subMap.get(sub) || { count: 0, positiveCount: 0 };
    cur.count++;
    if (r.test_kit_result.includes('positive')) {
      cur.positiveCount++;
    }
    subMap.set(sub, cur);
  }

  const byCategory = PRODUCT_CATEGORIES.map((c) => ({
    label: c.label,
    count: catMap.get(c.id) || 0,
  }));

  const byTestKit = TEST_KIT_OPTIONS.map((t) => ({
    label: t.label,
    count: kitMap.get(t.id) || 0,
    isPositive: t.id.includes('positive'),
  }));

  const byStatus = ACTION_STATUSES.map((s) => ({
    label: s.label,
    count: statusMap.get(s.id) || 0,
  }));

  const bySubdistrict = Array.from(subMap.entries())
    .map(([subdistrict, val]) => ({ subdistrict, ...val }))
    .sort((a, b) => b.count - a.count);

  const headers = [
    'ลำดับ',
    'วันที่แจ้ง',
    'ชื่อผลิตภัณฑ์ / ยาที่ตรวจพบ',
    'หมวดหมู่ผลิตภัณฑ์',
    'ข้อสงสัย / ความเสี่ยง',
    'ช่องทางจำหน่าย',
    'ชื่อร้านค้า / ร้านชำ',
    'หมู่ที่',
    'ตำบล',
    'พิกัด / สถานที่พบ',
    'ผลชุดทดสอบ (Test Kit)',
    'ระดับความเสี่ยง',
    'สถานะดำเนินการ',
    'ประกาศเตือนภัย',
    'รายละเอียดการจัดการ / ผลดำเนินงาน',
    'หน่วยงานที่รายงาน',
    'ผู้รายงาน',
    'ลิงก์สำรองหลักฐาน (Google Drive)',
  ];

  const rows = records.map((r, idx) => {
    const cat = PRODUCT_CATEGORIES.find((c) => c.id === r.product_category)?.label || r.product_category;
    const ch = DISTRIBUTION_CHANNELS.find((c) => c.id === r.distribution_channel)?.label || r.distribution_channel;
    const kit = TEST_KIT_OPTIONS.find((k) => k.id === r.test_kit_result)?.label || r.test_kit_result;
    const risk = RISK_LEVELS.find((l) => l.id === r.risk_level)?.label || r.risk_level;
    const st = ACTION_STATUSES.find((s) => s.id === r.status)?.label || r.status;

    return [
      idx + 1,
      formatThaiDate(r.created_at),
      r.product_name,
      cat,
      r.risk_type || '-',
      ch,
      r.store_name || '-',
      r.village_moo || '-',
      r.subdistrict || '-',
      r.location_found || '-',
      kit,
      risk,
      st,
      r.is_safety_alert ? 'ประกาศเตือนภัย' : 'ปกติ',
      r.action_details || r.description || '-',
      r.reporter_hospital || '-',
      r.reporter_name || '-',
      r.archive_drive_link || '-',
    ];
  });

  return {
    total: records.length,
    byCategory,
    byTestKit,
    byStatus,
    bySubdistrict,
    headers,
    rows,
  };
}

export async function createUnsafeProductsWorkbookBuffer(
  records: UnsafeProductRecord[],
  filterLabel = 'ทั้งหมดในเครือข่าย อ.สวรรคโลก'
): Promise<Uint8Array> {
  const ExcelJS = await getExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SWPC Healthcare';
  workbook.created = new Date();

  const data = buildUnsafeProductsExportData(records);

  // Sheet 1: สรุปเฝ้าระวัง คบส.
  const sumSheet = workbook.addWorksheet('สรุปเฝ้าระวัง คบส.');
  const sumHeaderRow = applySheetTitle(
    sumSheet,
    'รายงานสรุปงานเฝ้าระวังผลิตภัณฑ์สุขภาพไม่ปลอดภัยและร้านชำ (คบส.)',
    `ขอบเขตข้อมูล: ${filterLabel} | รวมทั้งสิ้น ${data.total} รายการ`,
    4
  );
  styleTableHeader(sumSheet, sumHeaderRow, [
    'มิติการจำแนก',
    'หัวข้อ / รายการ',
    'จำนวน (รายการ)',
    'หมายเหตุ / ผลตรวจ (+) ',
  ]);

  const pctText = (n: number) =>
    data.total > 0 ? `${((n / data.total) * 100).toFixed(1)}%` : '0%';

  data.byTestKit.forEach((item, i) => {
    const r = sumSheet.addRow([
      'ผลชุดทดสอบ (Test Kit)',
      item.label,
      item.count,
      item.isPositive && item.count > 0 ? 'พบสารอันตราย (+)' : pctText(item.count),
    ]);
    styleDataRow(r, i % 2 === 1, item.isPositive && item.count > 0);
  });

  sumSheet.addRow([]);
  data.byCategory.forEach((item, i) => {
    const r = sumSheet.addRow(['หมวดหมู่ผลิตภัณฑ์', item.label, item.count, pctText(item.count)]);
    styleDataRow(r, i % 2 === 1);
  });

  sumSheet.addRow([]);
  data.byStatus.forEach((item, i) => {
    const r = sumSheet.addRow(['สถานะการจัดการ', item.label, item.count, pctText(item.count)]);
    styleDataRow(r, i % 2 === 1);
  });

  sumSheet.addRow([]);
  data.bySubdistrict.forEach((item, i) => {
    const r = sumSheet.addRow([
      'สรุปรายตำบล',
      `ต.${item.subdistrict}`,
      item.count,
      item.positiveCount > 0 ? `พบผลบวก (+) ${item.positiveCount} เคส` : '-',
    ]);
    styleDataRow(r, i % 2 === 1, item.positiveCount > 0);
  });
  autoFitColumns(sumSheet, 14, 48);

  // Sheet 2: ทะเบียนผลิตภัณฑ์และร้านชำ
  const regSheet = workbook.addWorksheet('ทะเบียนผลิตภัณฑ์และร้านชำ');
  const regHeaderRow = applySheetTitle(
    regSheet,
    'ทะเบียนรายการผลิตภัณฑ์ไม่ปลอดภัย และประวัติการเฝ้าระวังร้านชำในชุมชน',
    `ขอบเขตข้อมูล: ${filterLabel} | วันที่ส่งออก: ${formatThaiDate(getTodayIsoDate())}`,
    data.headers.length
  );
  styleTableHeader(regSheet, regHeaderRow, data.headers);
  data.rows.forEach((row, i) => {
    const r = regSheet.addRow(row);
    styleDataRow(r, i % 2 === 1);
  });
  autoFitColumns(regSheet, 10, 44);

  const rawBuffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(rawBuffer as ArrayBuffer);
}

export async function exportUnsafeProductsToExcel(
  records: UnsafeProductRecord[],
  filterLabel?: string
): Promise<void> {
  const bytes = await createUnsafeProductsWorkbookBuffer(records, filterLabel);
  downloadExcelBuffer(bytes, `SWPC-Unsafe-Products-${getTodayIsoDate()}.xlsx`);
}

export function exportUnsafeProductsToCsv(records: UnsafeProductRecord[]): void {
  const data = buildUnsafeProductsExportData(records);
  downloadCsv(data.headers, data.rows, `SWPC-Unsafe-Products-${getTodayIsoDate()}.csv`);
}
