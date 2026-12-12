import { PART7_SECTIONS } from '@/lib/data/part7RubricData';
import { buildNetworkEvaluationMatrix } from '@/lib/part7/scoring-engine';
import {
  EVALUATION_TYPE_META,
  EVALUATOR_ROLE_META,
  ITEM_STATUS_META,
  Part7EvaluationRecord,
} from '@/lib/part7/types';
import { formatThaiDate, getTodayIsoDate } from '@/lib/utils/fiscalYear';
import { downloadCsv, downloadExcelBuffer } from '@/lib/export/csvUtils';
import {
  applySheetTitle,
  autoFitColumns,
  getExcelJS,
  styleDataRow,
  styleTableHeader,
} from '@/lib/export/excelStyles';

const TIER_LABEL: Record<string, string> = {
  not_evaluated: 'ยังไม่ประเมิน',
  self_only: 'ประเมินตนเองแล้ว (รอประเมินภายนอก)',
  externally_evaluated: 'ประเมินภายนอกแล้ว',
};

export function buildPart7HistoryRows(evaluations: Part7EvaluationRecord[]): {
  headers: string[];
  rows: (string | number)[][];
} {
  const headers = [
    'ลำดับ',
    'ปีงบประมาณ',
    'หน่วยบริการ (รพ.สต.)',
    'ครั้งที่',
    'วันที่ประเมิน',
    'รูปแบบการประเมิน',
    'ชื่อผู้ประเมิน',
    'บทบาทผู้ประเมิน',
    'สังกัดผู้ประเมิน',
    'บริการเภสัชกรรม (/64)',
    'งาน คบส. (/18)',
    'คะแนนรวม (/82)',
    'ร้อยละ (%)',
    'ผลการตัดสิน (เกณฑ์ ≥66)',
    'ผ่าน (ข้อ)',
    'บางส่วน (ข้อ)',
    'ไม่ผ่าน (ข้อ)',
    'ยกเว้น (ข้อ)',
    'สถานะบันทึก',
    'แผนพัฒนา / ข้อเสนอแนะ',
  ];

  const rows = evaluations.map((ev, idx) => [
    idx + 1,
    ev.fiscal_year,
    ev.hospital_name,
    ev.round_number,
    formatThaiDate(ev.evaluation_date),
    EVALUATION_TYPE_META[ev.evaluation_type]?.shortLabel || ev.evaluation_type,
    ev.evaluator_name,
    EVALUATOR_ROLE_META[ev.evaluator_role]?.shortLabel || ev.evaluator_role,
    ev.evaluator_organization || '-',
    Number(ev.pharmacy_score),
    Number(ev.consumer_score),
    Number(ev.total_score),
    Number(ev.score_percent),
    ev.pass_status === 'pass' ? 'ผ่านเกณฑ์' : 'ไม่ผ่านเกณฑ์ (ต้องจัดทำแผนพัฒนา)',
    ev.pass_count,
    ev.partial_count,
    ev.fail_count,
    ev.exempt_count,
    ev.status === 'submitted' ? 'ส่งผลแล้ว' : 'ฉบับร่าง',
    ev.improvement_plan || ev.overall_notes || '-',
  ]);

  return { headers, rows };
}

export async function createPart7NetworkWorkbookBuffer(
  hospitals: Array<{
    id: string;
    name: string;
    unit_type?: string;
    responsible_pharmacist?: { full_name?: string | null } | null;
  }>,
  evaluations: Part7EvaluationRecord[],
  fiscalYear: number
): Promise<Uint8Array> {
  const ExcelJS = await getExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SWPC Healthcare';
  workbook.created = new Date();

  const matrix = buildNetworkEvaluationMatrix(hospitals, evaluations, fiscalYear);

  // Sheet 1: สรุปคะแนนเครือข่าย
  const netSheet = workbook.addWorksheet('สรุปคะแนนเครือข่าย');
  const netHeaders = [
    'ลำดับ',
    'หน่วยบริการ (รพ.สต. / รพ.)',
    'เภสัชกรผู้รับผิดชอบ',
    'สถานะปีงบประมาณ',
    'ประเมินตนเอง (ครั้ง)',
    'คะแนนตนเองล่าสุด (/82)',
    'ประเมินภายนอก (ครั้ง)',
    'คะแนนภายนอกล่าสุด (/82)',
    'ร้อยละล่าสุด (%)',
    'ผลการตัดสิน (≥66)',
    'วันที่ประเมินล่าสุด',
    'ผู้ประเมินล่าสุด',
  ];
  const netHeaderRow = applySheetTitle(
    netSheet,
    `สรุปผลการประเมินเกณฑ์มาตรฐานส่วนที่ 7 (82 คะแนน) ประจำปีงบประมาณ ${fiscalYear}`,
    `ประเมินภายนอกแล้ว ${matrix.externallyEvaluatedCount}/${matrix.totalHospitals} แห่ง | ประเมินตนเองแล้วรอภายนอก ${matrix.selfOnlyCount} แห่ง | ยังไม่ประเมิน ${matrix.notEvaluatedCount} แห่ง`,
    netHeaders.length
  );
  styleTableHeader(netSheet, netHeaderRow, netHeaders);

  matrix.rows.forEach((row, idx) => {
    const s = row.summary;
    const latest = s.latestExternal || s.latestSelf;
    const r = netSheet.addRow([
      idx + 1,
      row.hospitalName,
      row.responsiblePharmacistName || '-',
      TIER_LABEL[s.tier] || s.tier,
      s.selfCount,
      s.latestSelf ? Number(s.latestSelf.total_score) : '-',
      s.externalCount,
      s.latestExternal ? Number(s.latestExternal.total_score) : '-',
      latest ? Number(latest.score_percent) : '-',
      latest ? (latest.pass_status === 'pass' ? 'ผ่านเกณฑ์' : 'ไม่ผ่านเกณฑ์') : 'ยังไม่ประเมิน',
      latest ? formatThaiDate(latest.evaluation_date) : '-',
      latest ? latest.evaluator_name : '-',
    ]);
    styleDataRow(r, idx % 2 === 1, s.tier === 'not_evaluated');
  });
  autoFitColumns(netSheet, 10, 44);

  // Sheet 2: ประวัติการประเมินทั้งหมด
  const histSheet = workbook.addWorksheet('ประวัติการประเมินทั้งหมด');
  const hist = buildPart7HistoryRows(evaluations);
  const histHeaderRow = applySheetTitle(
    histSheet,
    `ประวัติการประเมินเกณฑ์ส่วนที่ 7 ทั้งหมด ประจำปีงบประมาณ ${fiscalYear}`,
    `จำนวนรอบการประเมินทั้งหมด ${evaluations.length} ครั้ง`,
    hist.headers.length
  );
  styleTableHeader(histSheet, histHeaderRow, hist.headers);
  hist.rows.forEach((row, idx) => {
    const r = histSheet.addRow(row);
    styleDataRow(r, idx % 2 === 1);
  });
  autoFitColumns(histSheet, 10, 44);

  const rawBuffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(rawBuffer as ArrayBuffer);
}

export async function createPart7SingleWorkbookBuffer(
  evaluation: Part7EvaluationRecord
): Promise<Uint8Array> {
  const ExcelJS = await getExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SWPC Healthcare';
  workbook.created = new Date();

  const evalTypeLabel =
    EVALUATION_TYPE_META[evaluation.evaluation_type]?.label || evaluation.evaluation_type;
  const roleLabel =
    EVALUATOR_ROLE_META[evaluation.evaluator_role]?.label || evaluation.evaluator_role;

  // Sheet 1: สรุปผล 10 หมวด
  const sumSheet = workbook.addWorksheet('สรุปผล 10 หมวด');
  const sumHeaders = ['หมวด/หัวข้อ', 'ชื่อเกณฑ์การประเมิน', 'คะแนนที่ได้', 'คะแนนเต็ม', 'ร้อยละ (%)'];
  const sumHeaderRow = applySheetTitle(
    sumSheet,
    `แบบสรุปคะแนนเกณฑ์ส่วนที่ 7 — ${evaluation.hospital_name} (ปีงบประมาณ ${evaluation.fiscal_year})`,
    `ครั้งที่ ${evaluation.round_number} | ${evalTypeLabel} | วันที่: ${formatThaiDate(evaluation.evaluation_date)} | ผู้ประเมิน: ${evaluation.evaluator_name} (${roleLabel})`,
    sumHeaders.length
  );
  styleTableHeader(sumSheet, sumHeaderRow, sumHeaders);

  const sectionList = Array.isArray(evaluation.section_scores)
    ? evaluation.section_scores
    : [];
  sectionList.forEach((sec, idx) => {
    const r = sumSheet.addRow([
      sec.code,
      sec.title,
      Number(sec.earned),
      Number(sec.max),
      Number(sec.percent),
    ]);
    styleDataRow(r, idx % 2 === 1);
  });

  const totalRow = sumSheet.addRow([
    'รวม',
    `ผลประเมินรวม (${evaluation.pass_status === 'pass' ? 'ผ่านเกณฑ์ ≥66 คะแนน' : 'ไม่ผ่านเกณฑ์ <66 คะแนน'})`,
    Number(evaluation.total_score),
    Number(evaluation.max_score),
    Number(evaluation.score_percent),
  ]);
  styleDataRow(totalRow, false, true);
  autoFitColumns(sumSheet, 12, 54);

  // Sheet 2: รายละเอียด 82 ข้อ
  const detailSheet = workbook.addWorksheet('รายละเอียด 82 ข้อ');
  const detailHeaders = [
    'รหัสข้อ',
    'หมวดงาน',
    'หัวข้อย่อย',
    'รายการประเมินตามคู่มือ 2568–2570',
    'ผลการประเมิน',
    'คะแนนที่ได้',
    'คะแนนเต็ม',
    'หมายเหตุ / คำอธิบายเพิ่มเติม',
  ];
  const detailHeaderRow = applySheetTitle(
    detailSheet,
    `รายละเอียดการประเมินส่วนที่ 7 ครบ 82 ข้อย่อย — ${evaluation.hospital_name}`,
    `ปีงบประมาณ ${evaluation.fiscal_year} | ครั้งที่ ${evaluation.round_number} | ผู้ประเมิน: ${evaluation.evaluator_name}`,
    detailHeaders.length
  );
  styleTableHeader(detailSheet, detailHeaderRow, detailHeaders);

  let idx = 0;
  for (const section of PART7_SECTIONS) {
    for (const item of section.items) {
      const entry = evaluation.item_scores?.[item.code];
      const statusLabel = entry
        ? ITEM_STATUS_META[entry.status]?.label || entry.status
        : 'ยังไม่ประเมิน';
      const r = detailSheet.addRow([
        item.code,
        section.category === 'pharmacy' ? 'บริการเภสัชกรรม (64)' : 'งาน คบส. (18)',
        `${section.code} ${section.title}`,
        item.title,
        statusLabel,
        entry ? Number(entry.score) : 0,
        item.maxScore,
        entry?.note || '-',
      ]);
      styleDataRow(r, idx % 2 === 1);
      idx++;
    }
  }
  autoFitColumns(detailSheet, 10, 56);

  const rawBuffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(rawBuffer as ArrayBuffer);
}

export async function exportPart7NetworkToExcel(
  hospitals: Array<{
    id: string;
    name: string;
    unit_type?: string;
    responsible_pharmacist?: { full_name?: string | null } | null;
  }>,
  evaluations: Part7EvaluationRecord[],
  fiscalYear: number
): Promise<void> {
  const bytes = await createPart7NetworkWorkbookBuffer(hospitals, evaluations, fiscalYear);
  downloadExcelBuffer(bytes, `SWPC-Part7-Network-FY${fiscalYear}-${getTodayIsoDate()}.xlsx`);
}

export async function exportPart7SingleToExcel(
  evaluation: Part7EvaluationRecord
): Promise<void> {
  const bytes = await createPart7SingleWorkbookBuffer(evaluation);
  downloadExcelBuffer(
    bytes,
    `SWPC-Part7-FY${evaluation.fiscal_year}-Round${evaluation.round_number}-${getTodayIsoDate()}.xlsx`
  );
}

export function exportPart7HistoryToCsv(
  evaluations: Part7EvaluationRecord[],
  fiscalYear: number
): void {
  const hist = buildPart7HistoryRows(evaluations);
  downloadCsv(hist.headers, hist.rows, `SWPC-Part7-History-FY${fiscalYear}-${getTodayIsoDate()}.csv`);
}
