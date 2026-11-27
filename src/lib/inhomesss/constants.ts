import {
  AdherenceLevel,
  AllergyCardStatus,
  FeedingRoute,
  HealthcareScheme,
  InhomesssAssessmentInput,
  MedManagerRole,
  RefillChannel,
  ReferralTarget,
  RiskLevel,
  SpecialTechniqueType,
  StorageCondition,
  UnderstandingLevel,
} from './types';

export const RISK_LEVEL_META: Record<RiskLevel, { labelTh: string; colorClass: string; badgeClass: string; daysText: string }> = {
  high: {
    labelTh: 'ความเสี่ยงสูง (High Risk)',
    colorClass: 'text-rose-700',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    daysText: '7-14 วัน',
  },
  medium: {
    labelTh: 'ความเสี่ยงปานกลาง (Medium Risk)',
    colorClass: 'text-amber-700',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    daysText: '30 วัน',
  },
  low: {
    labelTh: 'ความเสี่ยงต่ำ (Low Risk)',
    colorClass: 'text-emerald-700',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    daysText: '90-180 วัน',
  },
};

export const MEDICATION_HANDLING_ISSUES = [
  { id: 'opening_blisters', label: 'แกะแผงยา/เปิดขวดยาลำบาก' },
  { id: 'swallowing', label: 'กลืนยาลำบาก/สำลัก' },
  { id: 'inhaler_grip', label: 'แรงบีบ/กดพ่นยาไม่พอ' },
  { id: 'eye_drops', label: 'หยอดตาเองไม่ถนัด' },
  { id: 'vision', label: 'สายตาเลือนราง/อ่านฉลากไม่ชัด' },
] as const;

export const FEEDING_ROUTES: { id: FeedingRoute; label: string }[] = [
  { id: 'oral', label: 'รับประทานทางปาก (Oral)' },
  { id: 'ng_tube', label: 'สายยางให้อาหาร (NG Tube)' },
  { id: 'peg', label: 'สายหน้าท้อง (PEG)' },
];

export const DRUG_FOOD_RISKS = [
  { id: 'warfarin_greens', label: 'ทานผักใบเขียวไม่สม่ำเสมอร่วมกับ Warfarin' },
  { id: 'irregular_meals_dm', label: 'มื้ออาหารไม่ตรงเวลาร่วมกับยาลดน้ำตาล' },
  { id: 'crushing_issues', label: 'บดยาที่ห้ามบด (เช่น SR/EC) เพื่อใส่สายยาง' },
  { id: 'alcohol_caffeine', label: 'ดื่มแอลกอฮอล์/คาเฟอีนกระทบฤทธิ์ยา' },
] as const;

export const STORAGE_CONDITIONS: { id: StorageCondition; label: string }[] = [
  { id: 'appropriate', label: 'เหมาะสม (แห้ง เย็น พ้นแสง)' },
  { id: 'heat_humidity', label: 'อับชื้น / ร้อนอบอ้าว' },
  { id: 'sunlight', label: 'โดนแสงแดดโดยตรง' },
  { id: 'improper_fridge_storage', label: 'แช่ตู้เย็นไม่ถูกต้อง (เช่น แช่ช่องฟรีซ/ข้างประตู)' },
];

export const MED_MANAGER_ROLES: { id: MedManagerRole; label: string }[] = [
  { id: 'self', label: 'ผู้ป่วยจัด/กินเอง' },
  { id: 'spouse', label: 'คู่สมรส' },
  { id: 'child', label: 'บุตร/หลาน' },
  { id: 'caregiver', label: 'ผู้ดูแล (Caregiver/อสม.)' },
  { id: 'none', label: 'ไม่มีผู้ดูแลประจำ (อยู่ลำพัง)' },
];

export const UNDERSTANDING_LEVELS: { id: UnderstandingLevel; label: string }[] = [
  { id: 'good', label: 'เข้าใจดี จัดยาถูกต้อง' },
  { id: 'moderate', label: 'เข้าใจปานกลาง ต้องย้ำเตือน' },
  { id: 'poor', label: 'ไม่เข้าใจ / สับสนวิธีใช้ยา' },
];

export const ADHERENCE_LEVELS: { id: AdherenceLevel; label: string }[] = [
  { id: 'good', label: 'ดี (≥ 90%)' },
  { id: 'moderate', label: 'ปานกลาง (80-89%)' },
  { id: 'poor', label: 'แย่ (< 80%)' },
];

export const NON_ADHERENCE_REASONS = [
  { id: 'forgetting', label: 'หลงลืม' },
  { id: 'fear_side_effects', label: 'กลัวผลข้างเคียง' },
  { id: 'complex_regimen', label: 'ยามีหลายรายการ/ซับซ้อน' },
  { id: 'cost_access', label: 'ไม่สะดวกเดินทาง/ค่าใช้จ่าย' },
  { id: 'felt_better', label: 'อาการดีขึ้นเลยหยุดยาเอง' },
  { id: 'felt_worse', label: 'กินแล้วรู้สึกไม่สบาย/เวียนศีรษะ' },
] as const;

export const SUSPECTED_ADR_SIGNS = [
  { id: 'bleeding', label: 'เลือดออกง่าย / จ้ำเลือดตามตัว' },
  { id: 'edema', label: 'บวมกดบุ๋ม (ขา/หน้า)' },
  { id: 'hypoglycemia', label: 'อาการน้ำตาลต่ำ (ใจสั่น เหงื่อออก หน้ามืด)' },
  { id: 'lipohypertrophy', label: 'ก้อนไขมันนูน/แข็งบริเวณที่ฉีดอินซูลิน' },
  { id: 'rash', label: 'ผื่นแพ้ยา / คัน' },
  { id: 'dizziness', label: 'หน้ามืด/ความดันตกเมื่อเปลี่ยนท่า' },
] as const;

export const HIGH_ALERT_DRUGS_LIST = [
  'Warfarin',
  'Insulin',
  'Digoxin',
  'Methotrexate',
  'Theophylline',
  'Sulfonylurea (Glipizide/Glibenclamide)',
  'NOACs (Rivaroxaban/Dabigatran)',
] as const;

export const ALLERGY_CARD_STATUSES: { id: AllergyCardStatus; label: string }[] = [
  { id: 'yes', label: 'มีบัตรแพ้ยาพกติดตัว' },
  { id: 'no', label: 'มีประวัติแพ้ยา แต่ไม่มีบัตร' },
  { id: 'not_applicable', label: 'ไม่มีประวัติแพ้ยา' },
];

export const HEALTH_BELIEF_BARRIERS = [
  { id: 'fear_renal_toxicity', label: 'กลัวกินยาเยอะแล้วไตวาย' },
  { id: 'preference_herbs', label: 'เชื่อมั่นยาสมุนไพร/ยาต้มมากกว่ายา รพ.' },
  { id: 'pill_fatigue', label: 'เบื่อหน่ายการกินยาเรื้อรัง' },
  { id: 'disease_denial', label: 'ไม่ยอมรับว่าตนเองป่วยเรื้อรัง' },
  { id: 'religious_fasting', label: 'ข้อจำกัดทางศาสนา/การถือศีลอด' },
] as const;

export const HEALTHCARE_SCHEMES: { id: HealthcareScheme; label: string }[] = [
  { id: 'uc_gold_card', label: 'บัตรทอง (UC)' },
  { id: 'civil_servant', label: 'ข้าราชการ / อปท.' },
  { id: 'social_security', label: 'ประกันสังคม' },
  { id: 'self_pay', label: 'ชำระเงินเอง' },
];

export const REFILL_CHANNELS: { id: RefillChannel; label: string }[] = [
  { id: 'hospital', label: 'โรงพยาบาล (รพช./รพท.)' },
  { id: 'pcu', label: 'รพ.สต. / ศูนย์สุขภาพชุมชน' },
  { id: 'community_pharmacy', label: 'ร้านยาคุณภาพ (รับยาใกล้บ้าน)' },
  { id: 'mail', label: 'ส่งยาทางไปรษณีย์ / อสม. นำส่ง' },
];

export const ACCESS_BARRIERS = [
  { id: 'distance_transportation', label: 'ไม่มีรถ/ระยะทางไกล' },
  { id: 'no_caregiver_to_pick_up', label: 'ไม่มีญาติพาไปรับยา' },
  { id: 'financial', label: 'ปัญหาค่าเดินทาง/ค่าครองชีพ' },
  { id: 'frequent_stockout', label: 'ยาขาดสต๊อกบ่อยที่หน่วยบริการใกล้บ้าน' },
] as const;

export const REFERRAL_TARGETS: { id: ReferralTarget; label: string }[] = [
  { id: 'none', label: 'ไม่ต้องส่งต่อ' },
  { id: 'doctor', label: 'ส่งต่อแพทย์ปรับแผนการรักษา' },
  { id: 'pcu', label: 'ประสาน รพ.สต. ติดตามต่อเนื่อง' },
  { id: 'multidisciplinary', label: 'ทีมสหวิชาชีพ (พยาบาล/นักกายภาพ/นักโภชนาการ)' },
];

export const SPECIAL_TECHNIQUE_CHECKLISTS: Record<
  SpecialTechniqueType,
  { title: string; steps: string[] }
> = {
  inhaler: {
    title: 'เทคนิคการใช้ยาพ่นสูด (MDI / DPI)',
    steps: [
      'เขย่าหลอดพ่นยา (MDI) หรือขึ้นลำยา (DPI) ถูกต้อง',
      'หายใจออกทางปากให้สุดก่อนอมปากกระบอกพ่น',
      'สูดหายใจเข้าลึกและแรง (DPI) หรือช้าและลึก (MDI) พร้อมกดพ่น',
      'กลั้นหายใจอย่างน้อย 10 วินาทีหลังสูดยา',
      'บ้วนปากหลังใช้ยาสเตียรอยด์พ่นสูด (ICS)',
    ],
  },
  insulin: {
    title: 'เทคนิคการฉีดอินซูลิน & จุดฉีด',
    steps: [
      'คลึงปากกาเบาๆ (กรณีน้ำขุ่น) และไล่อากาศก่อนฉีด',
      'หมุนเวียนตำแหน่งฉีดยา ไม่ฉีดซ้ำจุดเดิม (ห่าง ≥ 1 นิ้ว)',
      'ไม่พบก้อนไขมันนูน/แข็ง (Lipohypertrophy) บริเวณที่ฉีด',
      'กดค้างไว้ 10 วินาทีหลังเดินยาเสร็จก่อนถอนเข็ม',
      'เปลี่ยนเข็มสม่ำเสมอ และเก็บรักษาปากกาในอุณหภูมิเหมาะสม',
    ],
  },
  eye_drop: {
    title: 'เทคนิคการใช้ยาหยอดตา',
    steps: [
      'ล้างมือสะอาดก่อนหยอดตาทุกครั้ง',
      'ดึงเปลือกตาล่างลงเป็นแอ่ง ไม่ให้ปลายหลอดสัมผัสตา/ขนตา',
      'หยอด 1 หยด แล้วหลับตาเบาๆ พร้อมกดหัวตา 1-2 นาที',
      'เว้นระยะห่างระหว่างยาหยอดตาคนละชนิดอย่างน้อย 5 นาที',
    ],
  },
  warfarin: {
    title: 'การให้คำปรึกษาเฉพาะยา Warfarin',
    steps: [
      'ผู้ป่วย/ผู้ดูแลทราบขนาดยาเม็ดสี และตารางวันรับประทานที่ถูกต้อง',
      'รู้วิธีสังเกตอาการเลือดออกผิดปกติที่ต้องรีบพบแพทย์',
      'เข้าใจการรับประทานผักใบเขียวในปริมาณคงที่สม่ำเสมอ',
      'หลีกเลี่ยงยาชุด ยาแก้ปวด NSAIDs และสมุนไพรที่มีผลต่อ INR',
    ],
  },
};

// PCNE v9.1 Standard Codes (Thai + English clinical summary)
export const PCNE_PROBLEMS = [
  { code: 'P1.1', label: 'P1.1 ไม่ได้ผลการรักษา (No effect of drug treatment)' },
  { code: 'P1.2', label: 'P1.2 ผลการรักษาไม่เพียงพอ (Effect of drug treatment not optimal)' },
  { code: 'P1.3', label: 'P1.3 มีอาการ/ข้อบ่งชี้ที่ไม่ได้รับการรักษา (Untreated symptoms or indication)' },
  { code: 'P2.1', label: 'P2.1 เกิดอาการไม่พึงประสงค์จากยา (Adverse drug event occurring)' },
  { code: 'P3.1', label: 'P3.1 การใช้ยาโดยไม่จำเป็น (Unnecessary drug-treatment)' },
  { code: 'P3.2', label: 'P3.2 ปัญหาความคุ้มค่า/ค่ายา (Unclear problem / Cost-effectiveness)' },
] as const;

export const PCNE_CAUSES = [
  { code: 'C1.1', label: 'C1.1 เลือกใช้ยาไม่เหมาะสม (Inappropriate drug according to guidelines)' },
  { code: 'C1.3', label: 'C1.3 ไม่มียาสำหรับข้อบ่งชี้นั้น (No drug treatment in spite of existing indication)' },
  { code: 'C1.4', label: 'C1.4 ได้รับยาซ้ำซ้อน (Inappropriate duplication of therapeutic group)' },
  { code: 'C3.1', label: 'C3.1 ขนาดยาต่ำเกินไป (Drug dose too low)' },
  { code: 'C3.2', label: 'C3.2 ขนาดยาสูงเกินไป (Drug dose too high)' },
  { code: 'C5.1', label: 'C5.1 จ่ายยาผิด/ฉลากยาคลาดเคลื่อน (Prescribing/Dispensing error)' },
  { code: 'C7.1', label: 'C7.1 ผู้ป่วยใช้ยาน้อยกว่าที่สั่ง (Patient uses/takes less drug than prescribed)' },
  { code: 'C7.2', label: 'C7.2 ผู้ป่วยใช้ยามากกว่าที่สั่ง (Patient uses/takes more drug than prescribed)' },
  { code: 'C7.4', label: 'C7.4 ผู้ป่วยใช้ยาผิดวิธี/เทคนิค (Patient uses drug in the wrong way)' },
  { code: 'C7.5', label: 'C7.5 ผู้ป่วยใช้ยาอื่นนอกแผน/ยาสมุนไพร/ยาชุด (Patient takes food/herb/OTC interacting)' },
  { code: 'C7.7', label: 'C7.7 ผู้ป่วยเก็บรักษายาไม่เหมาะสม (Inappropriate storage)' },
] as const;

export const PCNE_INTERVENTIONS = [
  { code: 'I1.1', label: 'I1.1 แจ้ง/ปรึกษาแพทย์ผู้สั่งใช้ยา (Prescriber informed only)' },
  { code: 'I1.3', label: 'I1.3 เสนอแนะแพทย์ปรับเปลี่ยนแผนการรักษา (Intervention proposed to prescriber)' },
  { code: 'I2.1', label: 'I2.1 ให้คำแนะนำ/สอนผู้ป่วยหรือผู้ดูแล (Patient/caregiver counselling)' },
  { code: 'I2.2', label: 'I2.2 จัดทำสื่อ/ตารางยา/กล่องจัดยาให้ผู้ป่วย (Written information / pillbox provided)' },
  { code: 'I3.1', label: 'I3.1 ปรับเปลี่ยนขนาด/วิธีบริหารยาตามแนวทาง (Drug/Dose changed)' },
  { code: 'I3.5', label: 'I3.5 หยุดยา/กำจัดยาเสื่อมหรือยาซ้ำซ้อน (Drug paused or stopped)' },
] as const;

export const PCNE_OUTCOMES = [
  { code: 'O1.1', label: 'O1.1 แก้ไขปัญหาได้สมบูรณ์ (Problem totally solved)' },
  { code: 'O1.2', label: 'O1.2 แก้ไขปัญหาได้บางส่วน (Problem partially solved)' },
  { code: 'O1.3', label: 'O1.3 ยังแก้ไขปัญหาไม่ได้ (Problem not solved)' },
  { code: 'O0.0', label: 'O0.0 อยู่ระหว่างติดตามผล (Outcome unknown / Pending follow-up)' },
] as const;

export function createDefaultInhomesssInput(): InhomesssAssessmentInput {
  const today = new Date().toISOString().split('T')[0];
  const yearBe = new Date().getFullYear() + 543;
  const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
  return {
    case_code: `HHC-${yearBe}-${randomSeq}`,
    visit_date: today,
    visit_number: 1,
    medication_handling_issues: [],
    feeding_route: 'oral',
    drug_food_risks: [],
    storage_condition: 'appropriate',
    fall_hazards_present: false,
    lighting_adequate: true,
    primary_med_manager: 'self',
    manager_understanding: 'good',
    med_sharing_risk: false,
    has_unprescribed_items: false,
    unprescribed_details: '',
    unprescribed_steroid_herbal_flag: false,
    has_duplicates: false,
    expired_or_deteriorated_found: false,
    adherence_level: 'good',
    adherence_percent: 100,
    non_adherence_reasons: [],
    leftover_drug_value_thb: 0,
    special_techniques_checked: [],
    suspected_adr_signs: [],
    has_high_alert_drugs: false,
    high_alert_drug_names: [],
    has_frids: false,
    allergy_card_available: 'not_applicable',
    safe_sharps_disposal: true,
    health_belief_barriers: [],
    healthcare_scheme: 'uc_gold_card',
    primary_refill_channel: 'hospital',
    access_barriers: [],
    referral_needed: false,
    referral_target: 'none',
    referral_reason: '',
    drps: [],
  };
}
