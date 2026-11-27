import {
  ACCESS_BARRIERS,
  ADHERENCE_LEVELS,
  HEALTH_BELIEF_BARRIERS,
  MEDICATION_HANDLING_ISSUES,
  MED_MANAGER_ROLES,
  NON_ADHERENCE_REASONS,
  REFERRAL_TARGETS,
  RISK_LEVEL_META,
  SPECIAL_TECHNIQUE_CHECKLISTS,
  STORAGE_CONDITIONS,
  SUSPECTED_ADR_SIGNS,
  UNDERSTANDING_LEVELS,
} from './constants';
import {
  HomeVisitDrpInput,
  InhomesssAssessmentInput,
  RiskAssessmentResult,
} from './types';

/**
 * Formats an ISO date string (YYYY-MM-DD) to Thai Buddhist Era (DD/MM/BBBB).
 */
export function formatThaiDateBE(isoDate?: string | null): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  const year = parseInt(parts[0], 10);
  const month = parts[1];
  const day = parts[2];
  if (Number.isNaN(year)) return isoDate;
  const beYear = year > 2400 ? year : year + 543;
  return `${day}/${month}/${beYear}`;
}

function lookupLabel<T extends { id: string; label: string }>(
  list: readonly T[],
  id: string
): string {
  return list.find((item) => item.id === id)?.label ?? id;
}

/**
 * Generates a strict plain-text Thai SOAP Note (no Markdown symbols)
 * for direct copy-paste into hospital HIS (e.g. HOSxP).
 * Guarantees Zero-PII: never outputs names, HN, CID, phone, or addresses.
 */
export function generateThaiSoapNote(
  input: InhomesssAssessmentInput,
  risk: RiskAssessmentResult,
  drps: HomeVisitDrpInput[] = []
): string {
  const dateTh = formatThaiDateBE(input.visit_date);
  const riskLabelTh = RISK_LEVEL_META[risk.level].labelTh;

  const lines: string[] = [];

  // 1. Header
  lines.push(
    `[Home Pharmacy Care - INHOMESSS] เยี่ยมครั้งที่ ${input.visit_number} | วันที่ ${dateTh} | ความเสี่ยง: ${riskLabelTh}`
  );
  lines.push(`รหัสเคส (Case Code): ${input.case_code}`);
  lines.push('');

  // 2. S (Subjective)
  const sLines: string[] = [];
  const managerLabel = lookupLabel(MED_MANAGER_ROLES, input.primary_med_manager);
  const understandingLabel = lookupLabel(
    UNDERSTANDING_LEVELS,
    input.manager_understanding
  );
  sLines.push(`- ผู้จัดการยาหลัก: ${managerLabel} (${understandingLabel})`);

  if (input.non_adherence_reasons.length > 0) {
    const reasons = input.non_adherence_reasons
      .map((r) => lookupLabel(NON_ADHERENCE_REASONS, r))
      .join(', ');
    sLines.push(`- สาเหตุความไม่ร่วมมือในการใช้ยา: ${reasons}`);
  }

  if (input.health_belief_barriers.length > 0) {
    const beliefs = input.health_belief_barriers
      .map((b) => lookupLabel(HEALTH_BELIEF_BARRIERS, b))
      .join(', ');
    sLines.push(`- อุปสรรคด้านความเชื่อ/ทัศนคติ: ${beliefs}`);
  }

  if (input.access_barriers.length > 0) {
    const barriers = input.access_barriers
      .map((a) => lookupLabel(ACCESS_BARRIERS, a))
      .join(', ');
    sLines.push(`- อุปสรรคการเข้าถึงบริการ/ยา: ${barriers}`);
  }

  lines.push('S:');
  lines.push(...sLines);
  lines.push('');

  // 3. O (Objective)
  const oLines: string[] = [];
  const vitals: string[] = [];
  if (input.bp_systolic !== undefined || input.bp_diastolic !== undefined) {
    vitals.push(`BP ${input.bp_systolic ?? '-'}/${input.bp_diastolic ?? '-'} mmHg`);
  }
  if (input.pulse_rate !== undefined) vitals.push(`PR ${input.pulse_rate}/min`);
  if (input.dtx !== undefined) vitals.push(`DTX ${input.dtx} mg/dL`);
  if (input.pefr !== undefined) vitals.push(`PEFR ${input.pefr} L/min`);
  if (input.spo2 !== undefined) vitals.push(`SpO2 ${input.spo2}%`);

  if (vitals.length > 0) {
    oLines.push(`- สัญญาณชีพ/ตรวจติดตาม: ${vitals.join(', ')}`);
  }

  if (input.suspected_adr_signs.length > 0) {
    const adrs = input.suspected_adr_signs
      .map((s) => lookupLabel(SUSPECTED_ADR_SIGNS, s))
      .join(', ');
    oLines.push(`- อาการสงสัยไม่พึงประสงค์จากยา (ADR): ${adrs}`);
  }

  const adherenceLabel = lookupLabel(ADHERENCE_LEVELS, input.adherence_level);
  const adherencePct =
    input.adherence_percent !== undefined ? `${input.adherence_percent}% ` : '';
  const leftoverText =
    input.leftover_drug_value_thb > 0
      ? ` | มูลค่ายาเหลือใช้: ${input.leftover_drug_value_thb.toLocaleString('th-TH')} บาท`
      : '';
  oLines.push(
    `- ความร่วมมือในการใช้ยา: ${adherencePct}(${adherenceLabel})${leftoverText}`
  );

  const brownBagFlags: string[] = [];
  if (input.has_unprescribed_items) {
    brownBagFlags.push(
      `พบยานอกแผน/สมุนไพร/ยาชุด${input.unprescribed_details ? ` (${input.unprescribed_details})` : ''}`
    );
  }
  if (input.has_duplicates) brownBagFlags.push('พบยาซ้ำซ้อน');
  if (input.expired_or_deteriorated_found) brownBagFlags.push('พบยาหมดอายุ/เสื่อมสภาพ');
  if (brownBagFlags.length > 0) {
    oLines.push(`- ผลการตรวจถุงยา (Brown Bag): ${brownBagFlags.join(', ')}`);
  }

  if (input.storage_condition !== 'appropriate') {
    oLines.push(
      `- การเก็บรักษายา: ${lookupLabel(STORAGE_CONDITIONS, input.storage_condition)}`
    );
  }

  if (input.medication_handling_issues.length > 0) {
    const handling = input.medication_handling_issues
      .map((h) => lookupLabel(MEDICATION_HANDLING_ISSUES, h))
      .join(', ');
    oLines.push(`- อุปสรรคการหยิบ/บริหารยา: ${handling}`);
  }

  const failedTechniques = input.special_techniques_checked.filter(
    (t) => !t.passed
  );
  if (failedTechniques.length > 0) {
    const techText = failedTechniques
      .map(
        (t) =>
          `${SPECIAL_TECHNIQUE_CHECKLISTS[t.technique_type].title} (ไม่ผ่าน${t.notes ? `: ${t.notes}` : ''})`
      )
      .join('; ');
    oLines.push(`- เทคนิคการใช้ยาเฉพาะที่ต้องแก้ไข: ${techText}`);
  }

  lines.push('O:');
  lines.push(...oLines);
  lines.push('');

  // 4. A (Assessment)
  lines.push('A:');
  lines.push(
    `- การประเมินความเสี่ยง: ${riskLabelTh} (คะแนน ${risk.score} คะแนน)`
  );
  if (risk.redFlags.length > 0) {
    lines.push(`- Red Flags ที่ตรวจพบ:`);
    risk.redFlags.forEach((flag) => {
      lines.push(`  * ${flag}`);
    });
  }
  if (drps.length > 0) {
    lines.push(`- ปัญหาการใช้ยา (DRP - PCNE v9.1):`);
    drps.forEach((drp, idx) => {
      const detail = drp.intervention_notes?.trim()
        ? drp.intervention_notes.trim()
        : 'อยู่ระหว่างดำเนินการแก้ไข';
      lines.push(
        `  * DRP ${idx + 1} [${drp.pcne_problem_code} / ${drp.pcne_cause_code}] ${drp.drug_name}: ${detail}`
      );
    });
  } else {
    lines.push('- ไม่พบปัญหาการใช้ยา (DRP) ที่ต้องแก้ไขเร่งด่วน');
  }
  lines.push('');

  // 5. P (Plan)
  lines.push('P:');
  if (drps.length > 0) {
    drps.forEach((drp) => {
      const note = drp.intervention_notes?.trim() || drp.drug_name;
      lines.push(
        `- [${drp.pcne_intervention_code} -> ${drp.pcne_outcome_code}] ${note}`
      );
    });
  } else {
    lines.push('- ให้คำปรึกษาการใช้ยาอย่างต่อเนื่องและเสริมพลังผู้ป่วย/ผู้ดูแล');
  }

  if (input.referral_needed && input.referral_target && input.referral_target !== 'none') {
    const targetLabel = lookupLabel(REFERRAL_TARGETS, input.referral_target);
    const reasonText = input.referral_reason?.trim()
      ? ` (${input.referral_reason.trim()})`
      : '';
    lines.push(`- การส่งต่อ: ${targetLabel}${reasonText}`);
  }

  const nextDateText = input.next_visit_date
    ? formatThaiDateBE(input.next_visit_date)
    : `ภายใน ${risk.suggestedFollowUpDays} วัน`;
  lines.push(`- นัดติดตามเยี่ยมครั้งถัดไป: ${nextDateText}`);

  return lines.join('\n').trim();
}
