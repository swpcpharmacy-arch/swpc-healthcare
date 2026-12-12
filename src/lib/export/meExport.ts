import {
  ME_ERROR_TYPES,
  ME_SEVERITY_LEVELS,
  MedicationErrorRecord,
  MESeverityLevel,
  MEStage,
} from '@/lib/constants/me';
import { formatThaiDate, getTodayIsoDate } from '@/lib/utils/fiscalYear';
import { downloadCsv, downloadExcelBuffer } from '@/lib/export/csvUtils';
import {
  applySheetTitle,
  autoFitColumns,
  getExcelJS,
  styleDataRow,
  styleTableHeader,
} from '@/lib/export/excelStyles';

const SEVERITY_ORDER: MESeverityLevel[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const STAGE_ORDER: MEStage[] = ['Prescribing', 'Transcribing', 'Dispensing', 'Administration'];
const SEVERE_SET = new Set<MESeverityLevel>(['E', 'F', 'G', 'H', 'I']);

export interface MEHospitalSummaryRow {
  hospitalName: string;
  total: number;
  nearMissCount: number; // A-B
  noHarmCount: number;   // C-D
  harmCount: number;     // E-I
  prescribing: number;
  transcribing: number;
  dispensing: number;
  administration: number;
}

export interface MEExportDataset {
  total: number;
  severityCounts: Record<MESeverityLevel, number>;
  groupCounts: { near_miss: number; no_harm: number; harm: number };
  stageCounts: Record<MEStage, number>;
  hospitalRows: MEHospitalSummaryRow[];
  incidentHeaders: string[];
  incidentRows: (string | number)[][];
}

export function buildMEExportData(
  records: MedicationErrorRecord[],
  knownHospitals: Array<{ name: string }> = []
): MEExportDataset {
  const severityCounts: Record<MESeverityLevel, number> = {
    A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, I: 0,
  };
  const groupCounts = { near_miss: 0, no_harm: 0, harm: 0 };
  const stageCounts: Record<MEStage, number> = {
    Prescribing: 0,
    Transcribing: 0,
    Dispensing: 0,
    Administration: 0,
  };

  const hospMap = new Map<string, MEHospitalSummaryRow>();
  const ensureHospital = (name: string) => {
    const key = name || 'ไม่ระบุหน่วยบริการ';
    let entry = hospMap.get(key);
    if (!entry) {
      entry = {
        hospitalName: key,
        total: 0,
        nearMissCount: 0,
        noHarmCount: 0,
        harmCount: 0,
        prescribing: 0,
        transcribing: 0,
        dispensing: 0,
        administration: 0,
      };
      hospMap.set(key, entry);
    }
    return entry;
  };

  for (const h of knownHospitals) {
    ensureHospital(h.name);
  }

  for (const r of records) {
    const sev = (String(r.severity || 'A').toUpperCase() as MESeverityLevel);
    if (sev in severityCounts) {
      severityCounts[sev]++;
    }
    const meta = ME_SEVERITY_LEVELS[sev];
    if (meta?.group === 'near_miss') groupCounts.near_miss++;
    else if (meta?.group === 'no_harm') groupCounts.no_harm++;
    else if (meta?.group === 'harm') groupCounts.harm++;

    if (r.error_type in stageCounts) {
      stageCounts[r.error_type]++;
    }

    const row = ensureHospital(r.hospital_name || 'ไม่ระบุหน่วยบริการ');
    row.total++;
    if (sev === 'A' || sev === 'B') row.nearMissCount++;
    else if (sev === 'C' || sev === 'D') row.noHarmCount++;
    else if (SEVERE_SET.has(sev)) row.harmCount++;

    if (r.error_type === 'Prescribing') row.prescribing++;
    else if (r.error_type === 'Transcribing') row.transcribing++;
    else if (r.error_type === 'Dispensing') row.dispensing++;
    else if (r.error_type === 'Administration') row.administration++;
  }

  const incidentHeaders = [
    'ลำดับ',
    'วันที่เกิดเหตุ',
    'หน่วยบริการ (รพ.สต./รพ.)',
    'ขั้นตอนความคลาดเคลื่อน',
    'รหัสขั้นตอน',
    'ระดับความรุนแรง (A-I)',
    'กลุ่มความรุนแรง',
    'ชื่อยาที่เกี่ยวข้อง',
    'HN ผู้ป่วย',
    'ปัจจัยที่เกี่ยวข้อง',
    'รายละเอียดเหตุการณ์',
    'การแก้ไขและป้องกัน',
    'ผู้รายงาน',
  ];

  const incidentRows = records.map((r, idx) => {
    const stageMeta = ME_ERROR_TYPES[r.error_type];
    const sevMeta = ME_SEVERITY_LEVELS[r.severity];
    return [
      idx + 1,
      formatThaiDate(r.report_date),
      r.hospital_name || '-',
      stageMeta?.label || r.error_type,
      stageMeta?.code || '-',
      r.severity,
      sevMeta?.groupLabel || '-',
      r.drug_name || '-',
      r.patient_hn || '-',
      r.contributing_factor || '-',
      r.description || '-',
      r.actions_taken || '-',
      r.reporter_name || '-',
    ];
  });

  return {
    total: records.length,
    severityCounts,
    groupCounts,
    stageCounts,
    hospitalRows: Array.from(hospMap.values()),
    incidentHeaders,
    incidentRows,
  };
}

export async function createMEWorkbookBuffer(
  records: MedicationErrorRecord[],
  knownHospitals: Array<{ name: string }>,
  periodLabel: string,
  hospitalFilterLabel: string
): Promise<Uint8Array> {
  const ExcelJS = await getExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SWPC Healthcare';
  workbook.created = new Date();

  const data = buildMEExportData(records, knownHospitals);

  // Sheet 1: สรุปสถิติ ME (A-I & PE/TE/DE/AE)
  const summarySheet = workbook.addWorksheet('สรุปสถิติ ME');
  const sumHeaderRow = applySheetTitle(
    summarySheet,
    'รายงานสรุปสถิติความคลาดเคลื่อนทางยา (Medication Errors) เครือข่าย อ.สวรรคโลก',
    `หน่วยงาน: ${hospitalFilterLabel} | ช่วงเวลา: ${periodLabel} | รวมทั้งสิ้น ${data.total} รายการ`,
    4
  );
  styleTableHeader(summarySheet, sumHeaderRow, [
    'หมวดหมู่ / ตัวชี้วัด',
    'คำอธิบาย',
    'จำนวน (รายการ)',
    'ร้อยละ (%)',
  ]);

  const pct = (n: number) =>
    data.total > 0 ? Number(((n / data.total) * 100).toFixed(1)) : 0;

  // Group summary rows
  const groupSummary: Array<[string, string, number]> = [
    ['รวมทั้งหมด (Total ME)', 'อุบัติการณ์ความคลาดเคลื่อนทางยาทั้งหมดในช่วงเวลาที่เลือก', data.total],
    ['กลุ่ม Near Miss (ระดับ A–B)', 'ยังไม่ถึงตัวผู้ป่วย', data.groupCounts.near_miss],
    ['กลุ่ม No Harm (ระดับ C–D)', 'ถึงตัวผู้ป่วยแต่ไม่เกิดอันตราย', data.groupCounts.no_harm],
    ['กลุ่ม Harm Events (ระดับ E–I)', 'เกิดอันตรายต่อผู้ป่วย (เฝ้าระวังใกล้ชิด)', data.groupCounts.harm],
  ];
  groupSummary.forEach(([label, desc, count], i) => {
    const r = summarySheet.addRow([label, desc, count, pct(count)]);
    styleDataRow(r, i % 2 === 1, i === 0);
  });

  summarySheet.addRow([]);
  // Stage breakdown
  STAGE_ORDER.forEach((stage, i) => {
    const meta = ME_ERROR_TYPES[stage];
    const count = data.stageCounts[stage];
    const r = summarySheet.addRow([
      `ขั้นตอน ${meta.code}`,
      meta.label,
      count,
      pct(count),
    ]);
    styleDataRow(r, i % 2 === 1);
  });

  summarySheet.addRow([]);
  // Severity A-I breakdown
  SEVERITY_ORDER.forEach((lvl, i) => {
    const meta = ME_SEVERITY_LEVELS[lvl];
    const count = data.severityCounts[lvl];
    const r = summarySheet.addRow([
      `ระดับความรุนแรง ${lvl}`,
      `${meta.title} (${meta.groupLabel})`,
      count,
      pct(count),
    ]);
    styleDataRow(r, i % 2 === 1, SEVERE_SET.has(lvl) && count > 0);
  });
  autoFitColumns(summarySheet, 14, 52);

  // Sheet 2: แยกตามหน่วยบริการ (19 รพ.สต. + รพ.สวรรคโลก)
  const hospSheet = workbook.addWorksheet('แยกตามหน่วยบริการ');
  const hospHeaderRow = applySheetTitle(
    hospSheet,
    'สรุปรายงาน Medication Errors แยกตามหน่วยบริการในเครือข่าย อ.สวรรคโลก',
    `ช่วงเวลา: ${periodLabel} | หน่วยบริการที่แสดง: ${data.hospitalRows.length} แห่ง`,
    9
  );
  styleTableHeader(hospSheet, hospHeaderRow, [
    'หน่วยบริการ (รพ.สต. / รพ.)',
    'รวมทั้งหมด',
    'Near Miss (A–B)',
    'No Harm (C–D)',
    'Harm (E–I)',
    'สั่งยา (PE)',
    'คัดลอก (TE)',
    'จัดจ่าย (DE)',
    'บริหารยา (AE)',
  ]);

  data.hospitalRows.forEach((row, i) => {
    const r = hospSheet.addRow([
      row.hospitalName,
      row.total,
      row.nearMissCount,
      row.noHarmCount,
      row.harmCount,
      row.prescribing,
      row.transcribing,
      row.dispensing,
      row.administration,
    ]);
    styleDataRow(r, i % 2 === 1);
  });

  const totalsRow = hospSheet.addRow([
    'รวมทั้งเครือข่าย',
    data.total,
    data.groupCounts.near_miss,
    data.groupCounts.no_harm,
    data.groupCounts.harm,
    data.stageCounts.Prescribing,
    data.stageCounts.Transcribing,
    data.stageCounts.Dispensing,
    data.stageCounts.Administration,
  ]);
  styleDataRow(totalsRow, false, true);
  autoFitColumns(hospSheet, 12, 46);

  // Sheet 3: รายการอุบัติการณ์ทั้งหมด
  const listSheet = workbook.addWorksheet('รายการอุบัติการณ์');
  const listHeaderRow = applySheetTitle(
    listSheet,
    'ทะเบียนรายการอุบัติการณ์ความคลาดเคลื่อนทางยา (Medication Errors)',
    `หน่วยงาน: ${hospitalFilterLabel} | ช่วงเวลา: ${periodLabel}`,
    data.incidentHeaders.length
  );
  styleTableHeader(listSheet, listHeaderRow, data.incidentHeaders);
  data.incidentRows.forEach((row, i) => {
    const r = listSheet.addRow(row);
    styleDataRow(r, i % 2 === 1);
  });
  autoFitColumns(listSheet, 10, 44);

  const rawBuffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(rawBuffer as ArrayBuffer);
}

export async function exportMEToExcel(
  records: MedicationErrorRecord[],
  knownHospitals: Array<{ name: string }>,
  periodLabel: string,
  hospitalFilterLabel: string
): Promise<void> {
  const bytes = await createMEWorkbookBuffer(
    records,
    knownHospitals,
    periodLabel,
    hospitalFilterLabel
  );
  downloadExcelBuffer(bytes, `SWPC-ME-Report-${getTodayIsoDate()}.xlsx`);
}

export function exportMEToCsv(records: MedicationErrorRecord[]): void {
  const data = buildMEExportData(records);
  downloadCsv(data.incidentHeaders, data.incidentRows, `SWPC-ME-Data-${getTodayIsoDate()}.csv`);
}
