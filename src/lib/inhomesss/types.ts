export type RiskLevel = 'low' | 'medium' | 'high';
export type FeedingRoute = 'oral' | 'ng_tube' | 'peg';
export type StorageCondition = 'appropriate' | 'heat_humidity' | 'sunlight' | 'improper_fridge_storage';
export type MedManagerRole = 'self' | 'spouse' | 'child' | 'caregiver' | 'none';
export type UnderstandingLevel = 'good' | 'moderate' | 'poor';
export type AdherenceLevel = 'good' | 'moderate' | 'poor';
export type AllergyCardStatus = 'yes' | 'no' | 'not_applicable';
export type HealthcareScheme = 'uc_gold_card' | 'civil_servant' | 'social_security' | 'self_pay';
export type RefillChannel = 'hospital' | 'pcu' | 'community_pharmacy' | 'mail';
export type ReferralTarget = 'doctor' | 'pcu' | 'multidisciplinary' | 'none';
export type SpecialTechniqueType = 'inhaler' | 'insulin' | 'eye_drop' | 'warfarin';

export interface SpecialTechniqueCheck {
  technique_type: SpecialTechniqueType;
  passed: boolean;
  checked_steps?: string[];
  notes?: string;
}

export interface HomeVisitDrpInput {
  id?: string;
  drug_name: string;
  pcne_problem_code: string;
  pcne_cause_code: string;
  pcne_intervention_code: string;
  pcne_outcome_code: string;
  intervention_notes?: string;
}

export interface HomeVisitDrp extends HomeVisitDrpInput {
  id: string;
  visit_id: string;
  case_code: string;
  created_at: string;
  updated_at: string;
}

export interface InhomesssAssessmentInput {
  case_code: string;
  visit_date: string; // YYYY-MM-DD
  visit_number: number;

  // I - Immobility
  adl_score?: number; // 0-20
  medication_handling_issues: string[];

  // N - Nutrition
  feeding_route: FeedingRoute;
  drug_food_risks: string[];

  // H - Home Environment
  storage_condition: StorageCondition;
  fall_hazards_present: boolean;
  lighting_adequate: boolean;

  // O - Other People
  primary_med_manager: MedManagerRole;
  manager_understanding: UnderstandingLevel;
  med_sharing_risk: boolean;

  // M - Medication (Deep-Dive Core)
  has_unprescribed_items: boolean;
  unprescribed_details?: string;
  unprescribed_steroid_herbal_flag?: boolean;
  has_duplicates: boolean;
  expired_or_deteriorated_found: boolean;
  adherence_level: AdherenceLevel;
  adherence_percent?: number; // 0-100
  non_adherence_reasons: string[];
  leftover_drug_value_thb: number;
  special_techniques_checked: SpecialTechniqueCheck[];

  // E - Examination
  bp_systolic?: number;
  bp_diastolic?: number;
  pulse_rate?: number;
  dtx?: number;
  pefr?: number;
  spo2?: number;
  suspected_adr_signs: string[];

  // S - Safety
  has_high_alert_drugs: boolean;
  high_alert_drug_names?: string[];
  has_frids: boolean;
  allergy_card_available: AllergyCardStatus;
  safe_sharps_disposal: boolean;

  // S - Spiritual Health
  health_belief_barriers: string[];

  // S - Services
  healthcare_scheme: HealthcareScheme;
  primary_refill_channel: RefillChannel;
  access_barriers: string[];
  referral_needed: boolean;
  referral_target?: ReferralTarget;
  referral_reason?: string;
  next_visit_date?: string; // YYYY-MM-DD

  // Optional DRP summary flags (can also be derived from drps array)
  drps?: HomeVisitDrpInput[];
}

export interface RiskAssessmentResult {
  level: RiskLevel;
  score: number;
  redFlags: string[];
  riskFactors: string[];
  suggestedFollowUpDays: number;
}

export interface HomeVisitRecord {
  id: string;
  case_code: string;
  visit_date: string;
  visit_number: number;
  visitor_id: string;
  hospital_name: string;
  risk_level: RiskLevel;
  risk_score: number;
  red_flags: string[];
  risk_factors: string[];
  suggested_follow_up_days: number;
  next_visit_date?: string | null;
  adherence_level?: AdherenceLevel | null;
  adherence_percent?: number | null;
  leftover_drug_value_thb: number;
  has_high_alert_drugs: boolean;
  has_frids: boolean;
  referral_needed: boolean;
  referral_target?: string | null;
  assessment_details: InhomesssAssessmentInput;
  drps?: HomeVisitDrp[];
  created_at: string;
  updated_at: string;
}
