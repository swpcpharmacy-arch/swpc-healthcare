export type EvaluationType = 'self_assessment' | 'external_evaluation';

export type EvaluatorRole =
  | 'pcu_staff'
  | 'responsible_pharmacist'
  | 'primary_care_pharmacist'
  | 'supervisor'
  | 'ssj_pharmacist'
  | 'other_external';

export type ItemScoreStatus = 'pass' | 'partial' | 'fail' | 'exempt';

export interface ItemScoreEntry {
  status: ItemScoreStatus;
  score: number;
  note?: string;
}

export interface Part7RubricItem {
  code: string;
  sectionId: string;
  subtopicCode: string;
  subtopicTitle: string;
  category: 'pharmacy' | 'consumer';
  title: string;
  evidenceHint: string;
  footnote?: string;
  maxScore: 1;
  allowExempt?: boolean;
  exemptionNote?: string;
}

export interface Part7RubricSection {
  id: string;
  code: string;
  order: number;
  category: 'pharmacy' | 'consumer';
  categoryLabel: string;
  title: string;
  maxScore: number;
  evidenceGroupId: string;
  evidenceSummaryHint: string;
  sectionNote?: string;
  items: Part7RubricItem[];
}

export interface SectionScoreSummary {
  sectionId: string;
  code: string;
  title: string;
  category: 'pharmacy' | 'consumer';
  earned: number;
  max: number;
  percent: number;
  answeredCount: number;
  totalCount: number;
}

export interface Part7ScoreCalculation {
  pharmacyScore: number;
  pharmacyMax: 64;
  consumerScore: number;
  consumerMax: 18;
  totalScore: number;
  maxScore: 82;
  scorePercent: number;
  passStatus: 'pass' | 'fail';
  passCount: number;
  partialCount: number;
  failCount: number;
  exemptCount: number;
  unansweredCount: number;
  sectionScores: SectionScoreSummary[];
}

export interface Part7EvaluationRecord {
  id: string;
  hospital_name: string;
  fiscal_year: number;
  evaluation_type: EvaluationType;
  round_number: number;
  evaluation_date: string;
  evaluator_name: string;
  evaluator_role: EvaluatorRole;
  evaluator_organization?: string | null;
  recorded_by?: string | null;
  pharmacy_score: number;
  consumer_score: number;
  total_score: number;
  max_score: number;
  score_percent: number;
  pass_status: 'pass' | 'fail';
  pass_count: number;
  partial_count: number;
  fail_count: number;
  exempt_count: number;
  section_scores: SectionScoreSummary[];
  item_scores: Record<string, ItemScoreEntry>;
  overall_notes?: string | null;
  improvement_plan?: string | null;
  status: 'draft' | 'submitted';
  created_at: string;
  updated_at?: string | null;
}

export type HospitalEvalBadgeTier =
  | 'not_evaluated'
  | 'self_only'
  | 'externally_evaluated';

export interface HospitalEvaluationStatusSummary {
  hospitalName: string;
  fiscalYear: number;
  tier: HospitalEvalBadgeTier;
  totalCount: number;
  selfCount: number;
  externalCount: number;
  latestSelf: Part7EvaluationRecord | null;
  latestExternal: Part7EvaluationRecord | null;
  latestOverall: Part7EvaluationRecord | null;
  history: Part7EvaluationRecord[];
}

export interface NetworkEvaluationRow {
  hospitalId: string;
  hospitalName: string;
  unitType?: string;
  responsiblePharmacistName?: string | null;
  summary: HospitalEvaluationStatusSummary;
}

export interface NetworkEvaluationMatrix {
  fiscalYear: number;
  rows: NetworkEvaluationRow[];
  totalHospitals: number;
  notEvaluatedCount: number;
  selfOnlyCount: number;
  externallyEvaluatedCount: number;
  passedCount: number;
  failedCount: number;
  avgExternalScore: number | null;
}

export const EVALUATION_TYPE_META: Record<
  EvaluationType,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
  }
> = {
  self_assessment: {
    label: 'ประเมินตนเอง (เจ้าหน้าที่ รพ.สต.)',
    shortLabel: 'ประเมินตนเอง',
    description: 'เจ้าหน้าที่หน่วยบริการประเมินตนเองตามเกณฑ์ 82 ข้อย่อยก่อนรับการนิเทศ',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  external_evaluation: {
    label: 'ประเมินโดยบุคคลภายนอก',
    shortLabel: 'ประเมินภายนอก',
    description: 'ประเมินโดยเภสัชกรผู้รับผิดชอบ, เภสัชกร คบส., ผู้นิเทศก์ หรือเภสัชกร สสจ.',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
};

export const EVALUATOR_ROLE_META: Record<
  EvaluatorRole,
  {
    label: string;
    shortLabel: string;
    type: EvaluationType;
    defaultOrg: string;
  }
> = {
  pcu_staff: {
    label: 'เจ้าหน้าที่ รพ.สต. / หน่วยบริการ (ประเมินตนเอง)',
    shortLabel: 'จนท. รพ.สต.',
    type: 'self_assessment',
    defaultOrg: '',
  },
  responsible_pharmacist: {
    label: 'เภสัชกรผู้รับผิดชอบ รพ.สต.',
    shortLabel: 'เภสัชกรประจำ รพ.สต.',
    type: 'external_evaluation',
    defaultOrg: 'โรงพยาบาลสวรรคโลก',
  },
  primary_care_pharmacist: {
    label: 'เภสัชกรงานปฐมภูมิ / เภสัช คบส. อำเภอ',
    shortLabel: 'เภสัชกร คบส.',
    type: 'external_evaluation',
    defaultOrg: 'เครือข่ายบริการสุขภาพ อ.สวรรคโลก',
  },
  supervisor: {
    label: 'ผู้นิเทศก์ / คณะกรรมการ ค.ป.ค.ม.',
    shortLabel: 'ผู้นิเทศก์',
    type: 'external_evaluation',
    defaultOrg: 'ทีมนิเทศงานสาธารณสุข',
  },
  ssj_pharmacist: {
    label: 'เภสัชกร สสจ. (สำนักงานสาธารณสุขจังหวัด)',
    shortLabel: 'เภสัชกร สสจ.',
    type: 'external_evaluation',
    defaultOrg: 'สำนักงานสาธารณสุขจังหวัดสุโขทัย',
  },
  other_external: {
    label: 'ผู้ประเมินภายนอกอื่นๆ',
    shortLabel: 'ผู้ประเมินภายนอก',
    type: 'external_evaluation',
    defaultOrg: '',
  },
};

export const ITEM_STATUS_META: Record<
  ItemScoreStatus,
  {
    label: string;
    shortLabel: string;
    score: number;
    activeClass: string;
    printSymbol: string;
  }
> = {
  pass: {
    label: 'ผ่าน (1 คะแนน)',
    shortLabel: 'ผ่าน (1)',
    score: 1,
    activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
    printSymbol: '✓ ผ่าน',
  },
  partial: {
    label: 'ผ่านบางส่วน (0.5)',
    shortLabel: 'บางส่วน (0.5)',
    score: 0.5,
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    printSymbol: '◐ บางส่วน',
  },
  fail: {
    label: 'ไม่ผ่าน (0 คะแนน)',
    shortLabel: 'ไม่ผ่าน (0)',
    score: 0,
    activeClass: 'bg-rose-600 text-white border-rose-600 shadow-xs',
    printSymbol: '✕ ไม่ผ่าน',
  },
  exempt: {
    label: 'ยกเว้นได้เต็ม (1*)',
    shortLabel: 'ยกเว้น (1*)',
    score: 1,
    activeClass: 'bg-indigo-600 text-white border-indigo-600 shadow-xs',
    printSymbol: '◎ ยกเว้น',
  },
};
