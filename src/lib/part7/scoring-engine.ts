import { PART7_SECTIONS } from '@/lib/data/part7RubricData';
import { EvidenceDocument } from '@/lib/constants/evidence';
import { EVIDENCE_CRITERIA_GROUPS } from '@/lib/data/evidenceChecklistData';
import {
  HospitalEvaluationStatusSummary,
  ITEM_STATUS_META,
  ItemScoreEntry,
  ItemScoreStatus,
  NetworkEvaluationMatrix,
  NetworkEvaluationRow,
  Part7EvaluationRecord,
  Part7ScoreCalculation,
  SectionScoreSummary,
} from '@/lib/part7/types';

export const PART7_MAX_SCORE = 82;
export const PART7_PHARMACY_MAX = 64;
export const PART7_CONSUMER_MAX = 18;
export const PART7_PASS_SCORE = 66; // เกณฑ์ผ่านตามคู่มือ 2568-2570: >= 66 / 82 คะแนน (ร้อยละ 80)

export const ITEM_SCORE_VALUES: Record<ItemScoreStatus, number> = {
  pass: ITEM_STATUS_META.pass.score,
  partial: ITEM_STATUS_META.partial.score,
  fail: ITEM_STATUS_META.fail.score,
  exempt: ITEM_STATUS_META.exempt.score,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * คำนวณคะแนนเกณฑ์ส่วนที่ 7 อัตโนมัติจากคำตอบรายข้อย่อย 82 ข้อ
 * ผ่าน = 1, ผ่านบางส่วน = 0.5, ไม่ผ่าน = 0, ยกเว้นได้เต็มตามเงื่อนไข = 1
 */
export function calculatePart7Score(
  itemScores: Record<string, ItemScoreEntry | undefined>
): Part7ScoreCalculation {
  let pharmacyScore = 0;
  let consumerScore = 0;
  let passCount = 0;
  let partialCount = 0;
  let failCount = 0;
  let exemptCount = 0;
  let unansweredCount = 0;

  const sectionScores: SectionScoreSummary[] = PART7_SECTIONS.map((section) => {
    let sectionEarned = 0;
    let answeredCount = 0;

    for (const item of section.items) {
      const entry = itemScores[item.code];
      if (!entry || !entry.status || !(entry.status in ITEM_SCORE_VALUES)) {
        unansweredCount++;
        continue;
      }

      const value = ITEM_SCORE_VALUES[entry.status];
      sectionEarned += value;
      answeredCount++;

      if (entry.status === 'pass') passCount++;
      else if (entry.status === 'partial') partialCount++;
      else if (entry.status === 'fail') failCount++;
      else if (entry.status === 'exempt') exemptCount++;
    }

    const earnedRounded = round2(sectionEarned);
    if (section.category === 'pharmacy') {
      pharmacyScore += earnedRounded;
    } else {
      consumerScore += earnedRounded;
    }

    return {
      sectionId: section.id,
      code: section.code,
      title: section.title,
      category: section.category,
      earned: earnedRounded,
      max: section.maxScore,
      percent: section.maxScore > 0 ? round2((earnedRounded / section.maxScore) * 100) : 0,
      answeredCount,
      totalCount: section.items.length,
    };
  });

  const pharmacyRounded = round2(pharmacyScore);
  const consumerRounded = round2(consumerScore);
  const totalScore = round2(pharmacyRounded + consumerRounded);
  const scorePercent = round2((totalScore / PART7_MAX_SCORE) * 100);
  const passStatus = totalScore >= PART7_PASS_SCORE ? 'pass' : 'fail';

  return {
    pharmacyScore: pharmacyRounded,
    pharmacyMax: PART7_PHARMACY_MAX,
    consumerScore: consumerRounded,
    consumerMax: PART7_CONSUMER_MAX,
    totalScore,
    maxScore: PART7_MAX_SCORE,
    scorePercent,
    passStatus,
    passCount,
    partialCount,
    failCount,
    exemptCount,
    unansweredCount,
    sectionScores,
  };
}

/**
 * จัดเรียงประวัติการประเมินจากล่าสุดไปเก่าสุด
 */
export function sortEvaluationsDesc(
  records: Part7EvaluationRecord[]
): Part7EvaluationRecord[] {
  return [...records].sort((a, b) => {
    const dateDiff = (b.evaluation_date || '').localeCompare(a.evaluation_date || '');
    if (dateDiff !== 0) return dateDiff;
    const roundDiff = (b.round_number || 0) - (a.round_number || 0);
    if (roundDiff !== 0) return roundDiff;
    return (b.created_at || '').localeCompare(a.created_at || '');
  });
}

/**
 * สรุปสถานะการประเมินของ 1 หน่วยบริการในปีงบประมาณที่กำหนด (Badge 3 ระดับ)
 * เฉพาะรายการที่ status === 'submitted' เท่านั้นจึงจะนับว่าผ่านการประเมิน
 */
export function getHospitalEvaluationStatus(
  evaluations: Part7EvaluationRecord[],
  hospitalName: string,
  fiscalYear: number
): HospitalEvaluationStatusSummary {
  const matchingAll = sortEvaluationsDesc(
    evaluations.filter(
      (ev) => ev.hospital_name === hospitalName && ev.fiscal_year === fiscalYear
    )
  );

  const submittedOnly = matchingAll.filter((ev) => ev.status === 'submitted');
  const selfList = submittedOnly.filter((ev) => ev.evaluation_type === 'self_assessment');
  const externalList = submittedOnly.filter(
    (ev) => ev.evaluation_type === 'external_evaluation'
  );

  let tier: HospitalEvaluationStatusSummary['tier'] = 'not_evaluated';
  if (externalList.length > 0) {
    tier = 'externally_evaluated';
  } else if (selfList.length > 0) {
    tier = 'self_only';
  }

  return {
    hospitalName,
    fiscalYear,
    tier,
    totalCount: submittedOnly.length,
    selfCount: selfList.length,
    externalCount: externalList.length,
    latestSelf: selfList[0] || null,
    latestExternal: externalList[0] || null,
    latestOverall: submittedOnly[0] || null,
    history: matchingAll,
  };
}

/**
 * สร้างตารางสรุปผลการประเมินระดับเครือข่าย (19 รพ.สต. + รพ.สวรรคโลก)
 */
export function buildNetworkEvaluationMatrix(
  hospitals: Array<{
    id: string;
    name: string;
    unit_type?: string;
    responsible_pharmacist?: { full_name?: string | null } | null;
  }>,
  evaluations: Part7EvaluationRecord[],
  fiscalYear: number
): NetworkEvaluationMatrix {
  const rows: NetworkEvaluationRow[] = hospitals.map((h) => ({
    hospitalId: h.id,
    hospitalName: h.name,
    unitType: h.unit_type,
    responsiblePharmacistName: h.responsible_pharmacist?.full_name || null,
    summary: getHospitalEvaluationStatus(evaluations, h.name, fiscalYear),
  }));

  let notEvaluatedCount = 0;
  let selfOnlyCount = 0;
  let externallyEvaluatedCount = 0;
  let passedCount = 0;
  let failedCount = 0;
  let extScoreSum = 0;
  let extScoreCount = 0;

  for (const row of rows) {
    const s = row.summary;
    if (s.tier === 'not_evaluated') notEvaluatedCount++;
    else if (s.tier === 'self_only') selfOnlyCount++;
    else externallyEvaluatedCount++;

    const referenceEval = s.latestExternal || s.latestSelf;
    if (referenceEval) {
      if (referenceEval.pass_status === 'pass') passedCount++;
      else failedCount++;
    }

    if (s.latestExternal) {
      extScoreSum += Number(s.latestExternal.total_score) || 0;
      extScoreCount++;
    }
  }

  return {
    fiscalYear,
    rows,
    totalHospitals: rows.length,
    notEvaluatedCount,
    selfOnlyCount,
    externallyEvaluatedCount,
    passedCount,
    failedCount,
    avgExternalScore: extScoreCount > 0 ? round2(extScoreSum / extScoreCount) : null,
  };
}

/**
 * ช่วยแนะนำคะแนนตั้งต้นจากสถานะเอกสารหลักฐานในโมดูล /evidence
 * - หากรายการหลักฐานในหมวดนั้น status === 'verified' ครบทุกข้อ -> แนะนำ 'pass' (1)
 * - หาก verified >= 50% -> แนะนำ 'partial' (0.5)
 */
export function suggestItemScoresFromEvidence(
  evidenceDocs: EvidenceDocument[]
): Record<string, ItemScoreEntry> {
  const docMap: Record<string, EvidenceDocument> = {};
  for (const doc of evidenceDocs) {
    docMap[doc.checklist_item_key] = doc;
  }

  const suggested: Record<string, ItemScoreEntry> = {};

  for (const section of PART7_SECTIONS) {
    const group = EVIDENCE_CRITERIA_GROUPS.find((g) => g.id === section.evidenceGroupId);
    if (!group || group.items.length === 0) continue;

    let verifiedCount = 0;
    for (const evItem of group.items) {
      if (docMap[evItem.key]?.status === 'verified') {
        verifiedCount++;
      }
    }

    if (verifiedCount === 0) continue;

    const ratio = verifiedCount / group.items.length;
    const status: ItemScoreStatus = ratio >= 1 ? 'pass' : ratio >= 0.5 ? 'partial' : 'fail';
    if (status === 'fail') continue;

    for (const item of section.items) {
      suggested[item.code] = {
        status,
        score: ITEM_SCORE_VALUES[status],
        note:
          status === 'pass'
            ? `อ้างอิงจาก /evidence (ตรวจผ่าน ${verifiedCount}/${group.items.length} รายการ)`
            : `อ้างอิงจาก /evidence (ตรวจผ่านบางส่วน ${verifiedCount}/${group.items.length} รายการ)`,
      };
    }
  }

  return suggested;
}
