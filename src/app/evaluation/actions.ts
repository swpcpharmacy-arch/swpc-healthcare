'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { calculatePart7Score } from '@/lib/part7/scoring-engine';
import {
  EvaluationType,
  EvaluatorRole,
  ItemScoreEntry,
  Part7EvaluationRecord,
} from '@/lib/part7/types';

export interface SaveEvaluationInput {
  id?: string;
  hospital_name: string;
  fiscal_year: number;
  evaluation_type: EvaluationType;
  evaluation_date: string;
  evaluator_name: string;
  evaluator_role: EvaluatorRole;
  evaluator_organization?: string;
  item_scores: Record<string, ItemScoreEntry>;
  overall_notes?: string;
  improvement_plan?: string;
  status: 'draft' | 'submitted';
}

export interface EvaluationActionResult {
  success: boolean;
  error?: string;
  message?: string;
  record?: Part7EvaluationRecord;
}

function isTableMissingError(err: any): boolean {
  const msg = String(err?.message || '').toLowerCase();
  const code = String(err?.code || '');
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('part7_evaluations') && (msg.includes('does not exist') || msg.includes('schema cache'))
  );
}

/**
 * ดึงผลการประเมินเกณฑ์ส่วนที่ 7 ตามปีงบประมาณ (รองรับทุกหน่วยบริการสำหรับเภสัชกร และเฉพาะหน่วยตนเองสำหรับเจ้าหน้าที่)
 */
export async function getEvaluationsAction(
  fiscalYear: number,
  hospitalName?: string
): Promise<{
  data: Part7EvaluationRecord[];
  tableMissing?: boolean;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: [], error: 'กรุณาเข้าสู่ระบบก่อนดูข้อมูล' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, hospital_name, email, status')
      .eq('id', user.id)
      .single();

    const isNetworkAdmin =
      (profile?.email || user.email || '').trim().toLowerCase() === 'swpc.pharmacy@gmail.com';
    const isPharmacist =
      isNetworkAdmin || (profile?.role === 'pharmacist' && profile?.status === 'approved');

    let query = supabase
      .from('part7_evaluations')
      .select('*')
      .eq('fiscal_year', fiscalYear)
      .order('evaluation_date', { ascending: false })
      .order('round_number', { ascending: false })
      .order('created_at', { ascending: false });

    if (!isPharmacist) {
      const ownHospital = profile?.hospital_name || hospitalName;
      if (ownHospital) {
        query = query.eq('hospital_name', ownHospital);
      }
    } else if (hospitalName && hospitalName !== 'all') {
      query = query.eq('hospital_name', hospitalName);
    }

    const { data, error } = await query;

    if (error) {
      if (isTableMissingError(error)) {
        return {
          data: [],
          tableMissing: true,
          error:
            'ยังไม่ได้สร้างตาราง part7_evaluations ใน Supabase กรุณารันไฟล์ supabase_part7_evaluations.sql ใน Supabase SQL Editor',
        };
      }
      return { data: [], error: error.message };
    }

    return { data: (data as Part7EvaluationRecord[]) || [] };
  } catch (err: any) {
    return { data: [], error: err?.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูลการประเมิน' };
  }
}

/**
 * บันทึกหรือแก้ไขผลการประเมินเกณฑ์ส่วนที่ 7 (คำนวณคะแนนใหม่ฝั่ง Server เสมอ)
 */
export async function saveEvaluationAction(
  input: SaveEvaluationInput
): Promise<EvaluationActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, hospital_name, email, status, full_name')
      .eq('id', user.id)
      .single();

    const isNetworkAdmin =
      (profile?.email || user.email || '').trim().toLowerCase() === 'swpc.pharmacy@gmail.com';
    const isPharmacist =
      isNetworkAdmin || (profile?.role === 'pharmacist' && profile?.status === 'approved');

    const hospitalName = input.hospital_name?.trim();
    if (!hospitalName) {
      return { success: false, error: 'กรุณาระบุหน่วยบริการ (รพ.สต.)' };
    }

    if (!isPharmacist) {
      if (profile?.hospital_name && profile.hospital_name !== hospitalName) {
        return { success: false, error: 'คุณไม่มีสิทธิ์บันทึกการประเมินของหน่วยบริการอื่น' };
      }
      if (input.evaluation_type !== 'self_assessment') {
        return {
          success: false,
          error: 'เฉพาะเภสัชกร/ผู้ดูแลเครือข่ายเท่านั้นที่สามารถบันทึกผลประเมินโดยบุคคลภายนอกได้',
        };
      }
    }

    const evaluatorName = input.evaluator_name?.trim();
    if (!evaluatorName) {
      return { success: false, error: 'กรุณาระบุชื่อ-สกุลผู้ประเมิน' };
    }

    if (!input.evaluation_date) {
      return { success: false, error: 'กรุณาระบุวันที่ประเมิน' };
    }

    // Authoritative server-side score calculation
    const calc = calculatePart7Score(input.item_scores || {});

    const payload: Record<string, any> = {
      hospital_name: hospitalName,
      fiscal_year: input.fiscal_year,
      evaluation_type: input.evaluation_type,
      evaluation_date: input.evaluation_date,
      evaluator_name: evaluatorName,
      evaluator_role: input.evaluator_role,
      evaluator_organization: input.evaluator_organization?.trim() || null,
      pharmacy_score: calc.pharmacyScore,
      consumer_score: calc.consumerScore,
      total_score: calc.totalScore,
      max_score: calc.maxScore,
      score_percent: calc.scorePercent,
      pass_status: calc.passStatus,
      pass_count: calc.passCount,
      partial_count: calc.partialCount,
      fail_count: calc.failCount,
      exempt_count: calc.exemptCount,
      section_scores: calc.sectionScores,
      item_scores: input.item_scores || {},
      overall_notes: input.overall_notes?.trim() || null,
      improvement_plan: input.improvement_plan?.trim() || null,
      status: input.status,
      updated_at: new Date().toISOString(),
    };

    let savedRecord: Part7EvaluationRecord | null = null;

    if (input.id) {
      const { data: existing, error: fetchErr } = await supabase
        .from('part7_evaluations')
        .select('id, hospital_name, evaluation_type')
        .eq('id', input.id)
        .single();

      if (fetchErr || !existing) {
        return { success: false, error: 'ไม่พบข้อมูลรอบการประเมินที่ต้องการแก้ไข' };
      }

      if (!isPharmacist) {
        if (
          existing.hospital_name !== profile?.hospital_name ||
          existing.evaluation_type !== 'self_assessment'
        ) {
          return { success: false, error: 'คุณไม่มีสิทธิ์แก้ไขผลประเมินรายการนี้' };
        }
      }

      const { data: updated, error: updateErr } = await supabase
        .from('part7_evaluations')
        .update(payload)
        .eq('id', input.id)
        .select()
        .single();

      if (updateErr) {
        if (isTableMissingError(updateErr)) {
          return {
            success: false,
            error: 'ยังไม่ได้สร้างตาราง part7_evaluations กรุณารัน supabase_part7_evaluations.sql',
          };
        }
        return { success: false, error: `ไม่สามารถอัปเดตผลประเมินได้: ${updateErr.message}` };
      }
      savedRecord = updated as Part7EvaluationRecord;
    } else {
      // Auto-compute sequential round_number within the same hospital & fiscal year
      const { count } = await supabase
        .from('part7_evaluations')
        .select('id', { count: 'exact', head: true })
        .eq('hospital_name', hospitalName)
        .eq('fiscal_year', input.fiscal_year);

      payload.round_number = (count || 0) + 1;
      payload.recorded_by = user.id;

      const { data: inserted, error: insertErr } = await supabase
        .from('part7_evaluations')
        .insert(payload)
        .select()
        .single();

      if (insertErr) {
        if (isTableMissingError(insertErr)) {
          return {
            success: false,
            error: 'ยังไม่ได้สร้างตาราง part7_evaluations กรุณารัน supabase_part7_evaluations.sql',
          };
        }
        return { success: false, error: `ไม่สามารถบันทึกผลประเมินได้: ${insertErr.message}` };
      }
      savedRecord = inserted as Part7EvaluationRecord;
    }

    revalidatePath('/evaluation');
    revalidatePath('/dashboard');
    revalidatePath('/evidence');

    return {
      success: true,
      message:
        input.status === 'draft'
          ? 'บันทึกร่างแบบประเมินเรียบร้อยแล้ว'
          : `บันทึกผลประเมินเรียบร้อย (${calc.totalScore} / 82 คะแนน • ${
              calc.passStatus === 'pass' ? 'ผ่านเกณฑ์' : 'ไม่ผ่านเกณฑ์'
            })`,
      record: savedRecord || undefined,
    };
  } catch (err: any) {
    return { success: false, error: err?.message || 'เกิดข้อผิดพลาดในการบันทึกผลประเมิน' };
  }
}

/**
 * ลบรอบการประเมินเกณฑ์ส่วนที่ 7
 */
export async function deleteEvaluationAction(id: string): Promise<EvaluationActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, hospital_name, email, status')
      .eq('id', user.id)
      .single();

    const isNetworkAdmin =
      (profile?.email || user.email || '').trim().toLowerCase() === 'swpc.pharmacy@gmail.com';
    const isPharmacist =
      isNetworkAdmin || (profile?.role === 'pharmacist' && profile?.status === 'approved');

    const { data: target } = await supabase
      .from('part7_evaluations')
      .select('id, hospital_name, evaluation_type')
      .eq('id', id)
      .single();

    if (!target) {
      return { success: false, error: 'ไม่พบรอบการประเมินที่ต้องการลบ' };
    }

    if (!isPharmacist) {
      if (
        target.hospital_name !== profile?.hospital_name ||
        target.evaluation_type !== 'self_assessment'
      ) {
        return { success: false, error: 'คุณไม่มีสิทธิ์ลบผลประเมินรายการนี้' };
      }
    }

    const { error: deleteErr } = await supabase
      .from('part7_evaluations')
      .delete()
      .eq('id', id);

    if (deleteErr) {
      return { success: false, error: `ไม่สามารถลบข้อมูลได้: ${deleteErr.message}` };
    }

    revalidatePath('/evaluation');
    revalidatePath('/dashboard');
    revalidatePath('/evidence');

    return { success: true, message: 'ลบรอบการประเมินเรียบร้อยแล้ว' };
  } catch (err: any) {
    return { success: false, error: err?.message || 'เกิดข้อผิดพลาดในการลบผลประเมิน' };
  }
}
