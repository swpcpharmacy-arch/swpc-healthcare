import { describe, expect, it } from 'vitest';
import { ALL_PART7_ITEMS, PART7_SECTIONS } from '@/lib/data/part7RubricData';
import { EVIDENCE_CRITERIA_GROUPS } from '@/lib/data/evidenceChecklistData';
import {
  buildNetworkEvaluationMatrix,
  calculatePart7Score,
  getHospitalEvaluationStatus,
  PART7_PASS_SCORE,
  suggestItemScoresFromEvidence,
} from './scoring-engine';
import { ItemScoreEntry, Part7EvaluationRecord } from './types';

function makeEvalRecord(
  overrides: Partial<Part7EvaluationRecord>
): Part7EvaluationRecord {
  return {
    id: 'eval-1',
    hospital_name: 'โรงพยาบาลส่งเสริมสุขภาพตำบลคลองกระจง',
    fiscal_year: 2570,
    evaluation_type: 'self_assessment',
    round_number: 1,
    evaluation_date: '2026-11-01',
    evaluator_name: 'นายสมชาย ใจดี',
    evaluator_role: 'pcu_staff',
    pharmacy_score: 54,
    consumer_score: 14,
    total_score: 68,
    max_score: 82,
    score_percent: 82.93,
    pass_status: 'pass',
    pass_count: 68,
    partial_count: 0,
    fail_count: 14,
    exempt_count: 0,
    section_scores: [],
    item_scores: {},
    status: 'submitted',
    created_at: '2026-11-01T10:00:00Z',
    ...overrides,
  };
}

describe('Part 7 Rubric Integrity & Auto-Scoring Engine', () => {
  it('matches official MOPH 2568-2570 structure with exact 82 items (64 + 18)', () => {
    expect(PART7_SECTIONS).toHaveLength(10);
    expect(ALL_PART7_ITEMS).toHaveLength(82);

    const pharmacyItems = ALL_PART7_ITEMS.filter((i) => i.category === 'pharmacy');
    const consumerItems = ALL_PART7_ITEMS.filter((i) => i.category === 'consumer');
    expect(pharmacyItems).toHaveLength(64);
    expect(consumerItems).toHaveLength(18);

    const uniqueCodes = new Set(ALL_PART7_ITEMS.map((i) => i.code));
    expect(uniqueCodes.size).toBe(82);

    const validEvidenceGroups = new Set(EVIDENCE_CRITERIA_GROUPS.map((g) => g.id));
    for (const sec of PART7_SECTIONS) {
      expect(sec.items.length).toBe(sec.maxScore);
      expect(validEvidenceGroups.has(sec.evidenceGroupId)).toBe(true);
    }
  });

  it('computes pass=1, partial=0.5, fail=0, exempt=1 and checks pass threshold 66/82', () => {
    // 65 pass + 1 partial = 65.5 -> fail
    const itemsFail: Record<string, ItemScoreEntry> = {};
    ALL_PART7_ITEMS.forEach((item, idx) => {
      if (idx < 65) {
        itemsFail[item.code] = { status: 'pass', score: 1 };
      } else if (idx === 65) {
        itemsFail[item.code] = { status: 'partial', score: 0.5 };
      } else {
        itemsFail[item.code] = { status: 'fail', score: 0 };
      }
    });

    const failResult = calculatePart7Score(itemsFail);
    expect(failResult.totalScore).toBe(65.5);
    expect(failResult.passStatus).toBe('fail');
    expect(failResult.passCount).toBe(65);
    expect(failResult.partialCount).toBe(1);
    expect(failResult.failCount).toBe(16);

    // 64 pass + 2 exempt = 66 -> pass
    const itemsPass: Record<string, ItemScoreEntry> = {};
    ALL_PART7_ITEMS.forEach((item, idx) => {
      if (idx < 64) {
        itemsPass[item.code] = { status: 'pass', score: 1 };
      } else if (idx < 66) {
        itemsPass[item.code] = { status: 'exempt', score: 1, note: 'ยกเว้นตามเงื่อนไข' };
      } else {
        itemsPass[item.code] = { status: 'fail', score: 0 };
      }
    });

    const passResult = calculatePart7Score(itemsPass);
    expect(passResult.totalScore).toBe(PART7_PASS_SCORE);
    expect(passResult.passStatus).toBe('pass');
    expect(passResult.exemptCount).toBe(2);

    // All 82 pass -> 82 / 82 (100%)
    const allPass: Record<string, ItemScoreEntry> = {};
    ALL_PART7_ITEMS.forEach((item) => {
      allPass[item.code] = { status: 'pass', score: 1 };
    });
    const fullResult = calculatePart7Score(allPass);
    expect(fullResult.pharmacyScore).toBe(64);
    expect(fullResult.consumerScore).toBe(18);
    expect(fullResult.totalScore).toBe(82);
    expect(fullResult.scorePercent).toBe(100);
    expect(fullResult.unansweredCount).toBe(0);
  });

  it('derives 3-tier fiscal year evaluation badge and ignores drafts', () => {
    const hosp = 'โรงพยาบาลส่งเสริมสุขภาพตำบลคลองกระจง';

    // 1. No submitted evaluations (only a draft) -> not_evaluated
    const draftOnly = [makeEvalRecord({ status: 'draft' })];
    const s0 = getHospitalEvaluationStatus(draftOnly, hosp, 2570);
    expect(s0.tier).toBe('not_evaluated');
    expect(s0.totalCount).toBe(0);

    // 2. Self assessment submitted -> self_only
    const selfList = [
      makeEvalRecord({ id: 's1', evaluation_type: 'self_assessment', evaluation_date: '2026-10-15' }),
      makeEvalRecord({ id: 's2', evaluation_type: 'self_assessment', round_number: 2, evaluation_date: '2026-11-20' }),
    ];
    const s1 = getHospitalEvaluationStatus(selfList, hosp, 2570);
    expect(s1.tier).toBe('self_only');
    expect(s1.selfCount).toBe(2);
    expect(s1.externalCount).toBe(0);
    expect(s1.latestSelf?.id).toBe('s2');

    // 3. External evaluation submitted -> externally_evaluated
    const withExternal = [
      ...selfList,
      makeEvalRecord({
        id: 'ext1',
        evaluation_type: 'external_evaluation',
        evaluator_role: 'ssj_pharmacist',
        evaluator_name: 'ภก.วิชัย สสจ.',
        round_number: 3,
        evaluation_date: '2026-12-05',
        total_score: 74,
      }),
    ];
    const s2 = getHospitalEvaluationStatus(withExternal, hosp, 2570);
    expect(s2.tier).toBe('externally_evaluated');
    expect(s2.totalCount).toBe(3);
    expect(s2.externalCount).toBe(1);
    expect(s2.latestExternal?.id).toBe('ext1');
  });

  it('builds network evaluation matrix accurately across hospitals', () => {
    const hospitals = [
      { id: '1', name: 'รพ.สต. ก' },
      { id: '2', name: 'รพ.สต. ข' },
      { id: '3', name: 'รพ.สต. ค' },
    ];
    const evals = [
      makeEvalRecord({ id: 'a1', hospital_name: 'รพ.สต. ก', evaluation_type: 'self_assessment', total_score: 70, pass_status: 'pass' }),
      makeEvalRecord({ id: 'b1', hospital_name: 'รพ.สต. ข', evaluation_type: 'external_evaluation', total_score: 60, pass_status: 'fail' }),
    ];
    const matrix = buildNetworkEvaluationMatrix(hospitals, evals, 2570);
    expect(matrix.totalHospitals).toBe(3);
    expect(matrix.notEvaluatedCount).toBe(1);
    expect(matrix.selfOnlyCount).toBe(1);
    expect(matrix.externallyEvaluatedCount).toBe(1);
    expect(matrix.passedCount).toBe(1);
    expect(matrix.failedCount).toBe(1);
    expect(matrix.avgExternalScore).toBe(60);
  });

  it('suggests scores from verified /evidence items', () => {
    const crit1 = EVIDENCE_CRITERIA_GROUPS[0];
    const docs = crit1.items.map((item, i) => ({
      id: `doc-${i}`,
      staff_id: 'u1',
      hospital_name: 'รพ.สต. ก',
      checklist_item_key: item.key,
      checklist_item_title: item.title,
      document_link: 'https://drive.google.com/example',
      fiscal_year: 2570,
      status: 'verified' as const,
      created_at: '2026-10-10T00:00:00Z',
    }));

    const suggested = suggestItemScoresFromEvidence(docs);
    expect(suggested['1.1.1']?.status).toBe('pass');
    expect(suggested['1.1.2']?.status).toBe('pass');
    expect(suggested['1.1.3']?.status).toBe('pass');
  });
});
