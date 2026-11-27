'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { calculateVisitRisk } from '@/lib/inhomesss/risk-engine';
import {
  HomeVisitDrpInput,
  InhomesssAssessmentInput,
} from '@/lib/inhomesss/types';

export interface HomeVisitActionResult {
  success: boolean;
  error?: string;
  visitId?: string;
  message?: string;
}

/**
 * Helper to insert an entry into audit_logs (Zero-PII action tracking).
 */
export async function logHomeVisitAuditAction(
  action:
    | 'CREATE_VISIT'
    | 'UPDATE_VISIT'
    | 'DELETE_VISIT'
    | 'VIEW_VISIT'
    | 'EXPORT_SOAP'
    | 'SYNC_OFFLINE',
  resourceType: 'home_visits' | 'home_visit_drps',
  resourceId: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('hospital_name')
      .eq('id', user.id)
      .single();

    await supabase.from('audit_logs').insert({
      user_id: user.id,
      hospital_name:
        profile?.hospital_name || user.user_metadata?.hospital_name || null,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      details,
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

function addDaysToIsoDate(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export async function createHomeVisitAction(
  assessment: InhomesssAssessmentInput,
  drps: HomeVisitDrpInput[] = [],
  options?: { fromOfflineSync?: boolean }
): Promise<HomeVisitActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนบันทึกข้อมูล' };
    }

    const cleanCaseCode = assessment.case_code?.trim();
    if (!cleanCaseCode || cleanCaseCode.length < 3) {
      return { success: false, error: 'กรุณาระบุรหัสเคส (Case Code) ที่ไม่ใช่ข้อมูลระบุตัวตน' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('hospital_name')
      .eq('id', user.id)
      .single();

    const hospitalName =
      profile?.hospital_name ||
      user.user_metadata?.hospital_name ||
      'เครือข่ายบริการสุขภาพอำเภอสวรรคโลก';

    // Server-side authoritative risk calculation
    const risk = calculateVisitRisk({ ...assessment, drps });
    const nextVisitDate =
      assessment.next_visit_date ||
      addDaysToIsoDate(assessment.visit_date, risk.suggestedFollowUpDays);

    const { data: insertedVisit, error: insertError } = await supabase
      .from('home_visits')
      .insert({
        case_code: cleanCaseCode,
        visit_date: assessment.visit_date,
        visit_number: assessment.visit_number || 1,
        visitor_id: user.id,
        hospital_name: hospitalName,
        risk_level: risk.level,
        risk_score: risk.score,
        red_flags: risk.redFlags,
        risk_factors: risk.riskFactors,
        suggested_follow_up_days: risk.suggestedFollowUpDays,
        next_visit_date: nextVisitDate,
        adherence_level: assessment.adherence_level,
        adherence_percent: assessment.adherence_percent ?? null,
        leftover_drug_value_thb: Number(assessment.leftover_drug_value_thb) || 0,
        has_high_alert_drugs: Boolean(assessment.has_high_alert_drugs),
        has_frids: Boolean(assessment.has_frids),
        referral_needed: Boolean(assessment.referral_needed),
        referral_target: assessment.referral_target || 'none',
        assessment_details: {
          ...assessment,
          case_code: cleanCaseCode,
          next_visit_date: nextVisitDate,
        },
      })
      .select('id')
      .single();

    if (insertError || !insertedVisit) {
      console.error('Insert home_visit error:', insertError);
      return {
        success: false,
        error: insertError?.message || 'ไม่สามารถบันทึกข้อมูลการเยี่ยมบ้านได้',
      };
    }

    // Insert relational DRPs (PCNE v9.1)
    if (drps.length > 0) {
      const drpRows = drps.map((d) => ({
        visit_id: insertedVisit.id,
        case_code: cleanCaseCode,
        drug_name: d.drug_name.trim(),
        pcne_problem_code: d.pcne_problem_code,
        pcne_cause_code: d.pcne_cause_code,
        pcne_intervention_code: d.pcne_intervention_code,
        pcne_outcome_code: d.pcne_outcome_code || 'O0.0',
        intervention_notes: d.intervention_notes?.trim() || null,
      }));

      const { error: drpError } = await supabase
        .from('home_visit_drps')
        .insert(drpRows);

      if (drpError) {
        console.error('Insert home_visit_drps error:', drpError);
      }
    }

    await logHomeVisitAuditAction(
      options?.fromOfflineSync ? 'SYNC_OFFLINE' : 'CREATE_VISIT',
      'home_visits',
      insertedVisit.id,
      {
        case_code: cleanCaseCode,
        risk_level: risk.level,
        drp_count: drps.length,
      }
    );

    revalidatePath('/home-visit');
    revalidatePath('/home-visit/analytics');

    return {
      success: true,
      visitId: insertedVisit.id,
      message: 'บันทึกข้อมูลการเยี่ยมบ้านเรียบร้อยแล้ว',
    };
  } catch (err) {
    console.error('createHomeVisitAction error:', err);
    return { success: false, error: 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์' };
  }
}

export async function updateHomeVisitAction(
  visitId: string,
  assessment: InhomesssAssessmentInput,
  drps: HomeVisitDrpInput[] = []
): Promise<HomeVisitActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนแก้ไขข้อมูล' };
    }

    const cleanCaseCode = assessment.case_code?.trim();
    if (!cleanCaseCode) {
      return { success: false, error: 'กรุณาระบุรหัสเคส (Case Code)' };
    }

    const risk = calculateVisitRisk({ ...assessment, drps });
    const nextVisitDate =
      assessment.next_visit_date ||
      addDaysToIsoDate(assessment.visit_date, risk.suggestedFollowUpDays);

    const { error: updateError } = await supabase
      .from('home_visits')
      .update({
        case_code: cleanCaseCode,
        visit_date: assessment.visit_date,
        visit_number: assessment.visit_number || 1,
        risk_level: risk.level,
        risk_score: risk.score,
        red_flags: risk.redFlags,
        risk_factors: risk.riskFactors,
        suggested_follow_up_days: risk.suggestedFollowUpDays,
        next_visit_date: nextVisitDate,
        adherence_level: assessment.adherence_level,
        adherence_percent: assessment.adherence_percent ?? null,
        leftover_drug_value_thb: Number(assessment.leftover_drug_value_thb) || 0,
        has_high_alert_drugs: Boolean(assessment.has_high_alert_drugs),
        has_frids: Boolean(assessment.has_frids),
        referral_needed: Boolean(assessment.referral_needed),
        referral_target: assessment.referral_target || 'none',
        assessment_details: {
          ...assessment,
          case_code: cleanCaseCode,
          next_visit_date: nextVisitDate,
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', visitId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // Replace DRP rows cleanly
    await supabase.from('home_visit_drps').delete().eq('visit_id', visitId);
    if (drps.length > 0) {
      const drpRows = drps.map((d) => ({
        visit_id: visitId,
        case_code: cleanCaseCode,
        drug_name: d.drug_name.trim(),
        pcne_problem_code: d.pcne_problem_code,
        pcne_cause_code: d.pcne_cause_code,
        pcne_intervention_code: d.pcne_intervention_code,
        pcne_outcome_code: d.pcne_outcome_code || 'O0.0',
        intervention_notes: d.intervention_notes?.trim() || null,
      }));
      await supabase.from('home_visit_drps').insert(drpRows);
    }

    await logHomeVisitAuditAction('UPDATE_VISIT', 'home_visits', visitId, {
      case_code: cleanCaseCode,
      risk_level: risk.level,
      drp_count: drps.length,
    });

    revalidatePath('/home-visit');
    revalidatePath(`/home-visit/${visitId}`);
    revalidatePath('/home-visit/analytics');

    return {
      success: true,
      visitId,
      message: 'อัปเดตข้อมูลการเยี่ยมบ้านเรียบร้อยแล้ว',
    };
  } catch (err) {
    console.error('updateHomeVisitAction error:', err);
    return { success: false, error: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูล' };
  }
}

export async function deleteHomeVisitAction(
  visitId: string
): Promise<HomeVisitActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false, error: 'Unauthorized' };

    const { error } = await supabase
      .from('home_visits')
      .delete()
      .eq('id', visitId);

    if (error) return { success: false, error: error.message };

    await logHomeVisitAuditAction('DELETE_VISIT', 'home_visits', visitId);

    revalidatePath('/home-visit');
    revalidatePath('/home-visit/analytics');
    return { success: true, message: 'ลบข้อมูลเรียบร้อยแล้ว' };
  } catch (err) {
    console.error('deleteHomeVisitAction error:', err);
    return { success: false, error: 'เกิดข้อผิดพลาดในการลบข้อมูล' };
  }
}
