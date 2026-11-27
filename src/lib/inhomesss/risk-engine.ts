import {
  HomeVisitDrpInput,
  InhomesssAssessmentInput,
  RiskAssessmentResult,
  RiskLevel,
} from './types';

/**
 * Pure 2-Tier Hybrid Risk Stratification Engine for Home Pharmacy Care (INHOMESSS).
 * Evaluates Tier 1 Immediate Red Flags and Tier 2 Weighted Score independently.
 */
export function calculateVisitRisk(
  input: InhomesssAssessmentInput & {
    drps?: HomeVisitDrpInput[];
    unresolved_high_severity_drp?: boolean;
  }
): RiskAssessmentResult {
  const redFlags: string[] = [];
  const riskFactors: string[] = [];
  let score = 0;

  const drps = input.drps ?? [];
  const hasUnresolvedDrp = drps.some((d) => d.pcne_outcome_code !== 'O1.1');
  const hasFailedTechnique = (input.special_techniques_checked ?? []).some(
    (t) => t.passed === false
  );
  const isPoorAdherence =
    input.adherence_level === 'poor' ||
    (input.adherence_percent !== undefined && input.adherence_percent < 80);
  const isModerateAdherence =
    !isPoorAdherence &&
    (input.adherence_level === 'moderate' ||
      (input.adherence_percent !== undefined &&
        input.adherence_percent >= 80 &&
        input.adherence_percent <= 89));

  // ===========================================================================
  // TIER 1: Immediate Red Flags -> Forces High Risk (7-14 days follow-up)
  // ===========================================================================
  const adrSigns = input.suspected_adr_signs ?? [];
  const hasWarfarin =
    input.has_high_alert_drugs &&
    ((input.high_alert_drug_names ?? []).some((n) =>
      n.toLowerCase().includes('warfarin')
    ) ||
      (input.special_techniques_checked ?? []).some(
        (t) => t.technique_type === 'warfarin'
      ) ||
      (input.high_alert_drug_names ?? []).length === 0);

  if (adrSigns.includes('bleeding') && hasWarfarin) {
    redFlags.push('พบอาการเลือดออกผิดปกติ/จ้ำเลือด ร่วมกับการใช้ยา Warfarin/HAD');
  }

  if (input.dtx !== undefined && input.dtx < 70) {
    redFlags.push(`ภาวะน้ำตาลในเลือดต่ำ (DTX = ${input.dtx} mg/dL < 70)`);
  }

  if (input.dtx !== undefined && input.dtx >= 300) {
    redFlags.push(`ภาวะน้ำตาลในเลือดสูงวิกฤต (DTX = ${input.dtx} mg/dL ≥ 300)`);
  }

  if (
    (input.bp_systolic !== undefined && input.bp_systolic >= 180) ||
    (input.bp_diastolic !== undefined && input.bp_diastolic >= 110)
  ) {
    redFlags.push(
      `ความดันโลหิตสูงวิกฤต (BP = ${input.bp_systolic ?? '-'}/${input.bp_diastolic ?? '-'} mmHg)`
    );
  }

  if (input.spo2 !== undefined && input.spo2 < 92) {
    redFlags.push(`ระดับออกซิเจนในเลือดต่ำ (SpO2 = ${input.spo2}% < 92%)`);
  }

  if (
    input.has_high_alert_drugs &&
    (isPoorAdherence || hasFailedTechnique)
  ) {
    redFlags.push(
      'ใช้ยาความเสี่ยงสูง (HAD) ร่วมกับความร่วมมือต่ำ (<80%) หรือใช้เทคนิคพิเศษไม่ผ่าน'
    );
  }

  const hasUncontrolledVitals =
    (input.bp_systolic !== undefined && input.bp_systolic >= 140) ||
    (input.bp_diastolic !== undefined && input.bp_diastolic >= 90) ||
    (input.dtx !== undefined && input.dtx >= 180);

  if (
    input.has_unprescribed_items &&
    input.unprescribed_steroid_herbal_flag &&
    hasUncontrolledVitals
  ) {
    redFlags.push(
      'พบยาชุด/สมุนไพร/สเตียรอยด์นอกแผน ร่วมกับสัญญาณชีพที่ควบคุมไม่ได้'
    );
  }

  if (input.unresolved_high_severity_drp) {
    redFlags.push('พบปัญหาการใช้ยา (DRP) ระดับรุนแรงที่ยังไม่ได้รับการแก้ไข');
  }

  // ===========================================================================
  // TIER 2: Weighted Score (Always evaluated for clinical breakdown)
  // ===========================================================================
  if (input.has_high_alert_drugs) {
    score += 3;
    riskFactors.push('ใช้ยาความเสี่ยงสูง (High-Alert Drugs) (+3)');
  }

  if (isPoorAdherence) {
    score += 3;
    riskFactors.push('ความร่วมมือในการใช้ยาต่ำ (<80% / Poor) (+3)');
  } else if (isModerateAdherence) {
    score += 1;
    riskFactors.push('ความร่วมมือในการใช้ยาปานกลาง (80-89% / Moderate) (+1)');
  }

  if (hasUnresolvedDrp) {
    score += 2;
    riskFactors.push('มีปัญหาการใช้ยา (DRP) ที่ยังไม่คลี่คลายสมบูรณ์ (+2)');
  }

  if (input.has_unprescribed_items || input.expired_or_deteriorated_found) {
    score += 2;
    riskFactors.push('พบยานอกแผน/ยาหมดอายุ/ยาเสื่อมสภาพ (+2)');
  }

  if (hasFailedTechnique) {
    score += 2;
    riskFactors.push('ประเมินเทคนิคการใช้ยาเฉพาะ (พ่น/ฉีด/หยอดตา) ไม่ผ่าน (+2)');
  }

  if (
    (input.medication_handling_issues ?? []).length > 0 &&
    (input.primary_med_manager === 'self' ||
      input.primary_med_manager === 'none')
  ) {
    score += 2;
    riskFactors.push('มีอุปสรรคในการหยิบ/แกะ/กลืนยา และไม่มีผู้ดูแลจัดยาให้ (+2)');
  }

  if (
    input.feeding_route !== 'oral' ||
    (input.drug_food_risks ?? []).length > 0
  ) {
    score += 2;
    riskFactors.push('ให้อาหารทางสายยาง หรือมีความเสี่ยงอันตรกิริยายา-อาหาร (+2)');
  }

  if (input.has_frids && input.fall_hazards_present) {
    score += 2;
    riskFactors.push('ใช้ยาเสี่ยงหกล้ม (FRIDs) ร่วมกับสิ่งแวดล้อมบ้านเสี่ยงหกล้ม (+2)');
  }

  if (input.storage_condition !== 'appropriate') {
    score += 1;
    riskFactors.push('สภาพการเก็บรักษายาไม่เหมาะสม (+1)');
  }

  if ((input.health_belief_barriers ?? []).length > 0) {
    score += 1;
    riskFactors.push('มีอุปสรรคด้านความเชื่อ/ทัศนคติต่อยา (+1)');
  }

  if ((input.access_barriers ?? []).length > 0) {
    score += 1;
    riskFactors.push('มีอุปสรรคในการเข้าถึงยา/การเดินทาง (+1)');
  }

  // ===========================================================================
  // Final Stratification & Follow-Up Interval
  // ===========================================================================
  let level: RiskLevel = 'low';
  let suggestedFollowUpDays = 90;

  if (redFlags.length > 0 || score >= 7) {
    level = 'high';
    suggestedFollowUpDays = redFlags.length > 0 ? 7 : 14;
  } else if (score >= 3) {
    level = 'medium';
    suggestedFollowUpDays = 30;
  } else {
    level = 'low';
    suggestedFollowUpDays = 90;
  }

  return {
    level,
    score,
    redFlags,
    riskFactors,
    suggestedFollowUpDays,
  };
}
