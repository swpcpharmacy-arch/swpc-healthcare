import { describe, it, expect } from 'vitest';
import { calculateVisitRisk } from './risk-engine';
import { createDefaultInhomesssInput } from './constants';

describe('calculateVisitRisk (2-Tier Hybrid Model)', () => {
  it('classifies a completely normal assessment as low risk with 90 days follow-up', () => {
    const input = createDefaultInhomesssInput();
    const result = calculateVisitRisk(input);

    expect(result.level).toBe('low');
    expect(result.score).toBe(0);
    expect(result.redFlags).toHaveLength(0);
    expect(result.suggestedFollowUpDays).toBe(90);
  });

  it('triggers Tier 1 Red Flag when Warfarin/HAD is paired with bleeding sign', () => {
    const input = createDefaultInhomesssInput();
    input.has_high_alert_drugs = true;
    input.high_alert_drug_names = ['Warfarin'];
    input.suspected_adr_signs = ['bleeding'];

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.length).toBeGreaterThan(0);
    expect(result.suggestedFollowUpDays).toBe(7);
  });

  it('triggers Tier 1 Red Flag on severe hypoglycemia (DTX < 70)', () => {
    const input = createDefaultInhomesssInput();
    input.dtx = 58;

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.some((f) => f.includes('น้ำตาลในเลือดต่ำ'))).toBe(true);
    expect(result.suggestedFollowUpDays).toBe(7);
  });

  it('triggers Tier 1 Red Flag on severe hyperglycemia (DTX >= 300)', () => {
    const input = createDefaultInhomesssInput();
    input.dtx = 320;

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.some((f) => f.includes('น้ำตาลในเลือดสูงวิกฤต'))).toBe(true);
  });

  it('triggers Tier 1 Red Flag on hypertensive crisis (BP >= 180/110)', () => {
    const input = createDefaultInhomesssInput();
    input.bp_systolic = 185;
    input.bp_diastolic = 95;

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.some((f) => f.includes('ความดันโลหิตสูงวิกฤต'))).toBe(true);
  });

  it('triggers Tier 1 Red Flag on hypoxia (SpO2 < 92)', () => {
    const input = createDefaultInhomesssInput();
    input.spo2 = 89;

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.some((f) => f.includes('SpO2'))).toBe(true);
  });

  it('triggers Tier 1 Red Flag when HAD is combined with poor adherence or failed special technique', () => {
    const input = createDefaultInhomesssInput();
    input.has_high_alert_drugs = true;
    input.adherence_level = 'good';
    input.adherence_percent = 95;
    input.special_techniques_checked = [
      { technique_type: 'insulin', passed: false, notes: 'ลืมหมุนจุดฉีด' },
    ];

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.length).toBeGreaterThan(0);
    expect(result.score).toBe(5); // HAD (+3) + failed technique (+2)
  });

  it('triggers Tier 1 Red Flag for unprescribed steroid/herbal with uncontrolled vitals', () => {
    const input = createDefaultInhomesssInput();
    input.has_unprescribed_items = true;
    input.unprescribed_steroid_herbal_flag = true;
    input.bp_systolic = 155;
    input.bp_diastolic = 92;

    const result = calculateVisitRisk(input);
    expect(result.level).toBe('high');
    expect(result.redFlags.some((f) => f.includes('ยาชุด/สมุนไพร'))).toBe(true);
  });

  it('calculates medium risk accurately when score is between 3 and 6 without red flags', () => {
    const input = createDefaultInhomesssInput();
    input.has_high_alert_drugs = true; // +3
    input.storage_condition = 'heat_humidity'; // +1

    const result = calculateVisitRisk(input);
    expect(result.redFlags).toHaveLength(0);
    expect(result.score).toBe(4);
    expect(result.level).toBe('medium');
    expect(result.suggestedFollowUpDays).toBe(30);
  });

  it('calculates high risk via Tier 2 score >= 7 even without Tier 1 red flags', () => {
    const input = createDefaultInhomesssInput();
    input.adherence_level = 'poor'; // +3
    input.adherence_percent = 65;
    input.has_unprescribed_items = true; // +2
    input.has_frids = true;
    input.fall_hazards_present = true; // +2
    input.storage_condition = 'sunlight'; // +1

    const result = calculateVisitRisk(input);
    expect(result.redFlags).toHaveLength(0);
    expect(result.score).toBe(8);
    expect(result.level).toBe('high');
    expect(result.suggestedFollowUpDays).toBe(14);
  });
});
