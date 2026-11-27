import { describe, it, expect } from 'vitest';
import { formatThaiDateBE, generateThaiSoapNote } from './soap-generator';
import { calculateVisitRisk } from './risk-engine';
import { createDefaultInhomesssInput } from './constants';
import { HomeVisitDrpInput } from './types';

describe('formatThaiDateBE', () => {
  it('converts ISO YYYY-MM-DD to DD/MM/BBBB in Buddhist Era', () => {
    expect(formatThaiDateBE('2026-11-20')).toBe('20/11/2569');
    expect(formatThaiDateBE('2026-01-05')).toBe('05/01/2569');
  });

  it('returns hyphen for empty input', () => {
    expect(formatThaiDateBE(undefined)).toBe('-');
    expect(formatThaiDateBE('')).toBe('-');
  });
});

describe('generateThaiSoapNote', () => {
  it('outputs strict plain text without Markdown bolding or tables and formats BE date', () => {
    const input = createDefaultInhomesssInput();
    input.case_code = 'HHC-2569-0042';
    input.visit_date = '2026-11-20';
    input.visit_number = 2;
    input.bp_systolic = 148;
    input.bp_diastolic = 92;
    input.dtx = 165;
    input.adherence_percent = 75;
    input.adherence_level = 'poor';
    input.leftover_drug_value_thb = 450;
    input.non_adherence_reasons = ['forgetting', 'complex_regimen'];
    input.has_high_alert_drugs = true;
    input.referral_needed = true;
    input.referral_target = 'doctor';
    input.referral_reason = 'ปรับขนาดยาความดัน';
    input.next_visit_date = '2026-12-04';

    const drps: HomeVisitDrpInput[] = [
      {
        drug_name: 'Enalapril 20 mg',
        pcne_problem_code: 'P1.2',
        pcne_cause_code: 'C7.1',
        pcne_intervention_code: 'I2.1',
        pcne_outcome_code: 'O1.2',
        intervention_notes: 'จัดทำตารางยาและสอนผู้ดูแล',
      },
    ];

    const risk = calculateVisitRisk({ ...input, drps });
    const note = generateThaiSoapNote(input, risk, drps);

    // Header & BE date check
    expect(note).toContain('[Home Pharmacy Care - INHOMESSS] เยี่ยมครั้งที่ 2 | วันที่ 20/11/2569');
    expect(note).toContain('รหัสเคส (Case Code): HHC-2569-0042');

    // Sections present
    expect(note).toContain('\nS:\n');
    expect(note).toContain('\nO:\n');
    expect(note).toContain('\nA:\n');
    expect(note).toContain('\nP:\n');

    // Plain text check (no Markdown **bold** or | tables)
    expect(note).not.toContain('**');
    expect(note).not.toContain('##');

    // DRP & Intervention formatting
    expect(note).toContain('DRP 1 [P1.2 / C7.1] Enalapril 20 mg: จัดทำตารางยาและสอนผู้ดูแล');
    expect(note).toContain('[I2.1 -> O1.2] จัดทำตารางยาและสอนผู้ดูแล');
    expect(note).toContain('450 บาท');
    expect(note).toContain('นัดติดตามเยี่ยมครั้งถัดไป: 04/12/2569');
  });

  it('omits empty/normal sections cleanly so the note stays concise', () => {
    const input = createDefaultInhomesssInput();
    input.visit_date = '2026-11-20';
    input.storage_condition = 'appropriate';

    const risk = calculateVisitRisk(input);
    const note = generateThaiSoapNote(input, risk, []);

    expect(note).not.toContain('สาเหตุความไม่ร่วมมือในการใช้ยา');
    expect(note).not.toContain('อาการสงสัยไม่พึงประสงค์จากยา');
    expect(note).not.toContain('การเก็บรักษายา');
    expect(note).not.toContain('มูลค่ายาเหลือใช้');
    expect(note).toContain('ไม่พบปัญหาการใช้ยา (DRP) ที่ต้องแก้ไขเร่งด่วน');
  });
});
