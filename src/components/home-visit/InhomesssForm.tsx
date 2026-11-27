'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Save,
  Plus,
  Trash2,
  Edit2,
  ShieldCheck,
  WifiOff,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  ACCESS_BARRIERS,
  ADHERENCE_LEVELS,
  ALLERGY_CARD_STATUSES,
  createDefaultInhomesssInput,
  DRUG_FOOD_RISKS,
  FEEDING_ROUTES,
  HEALTHCARE_SCHEMES,
  HEALTH_BELIEF_BARRIERS,
  HIGH_ALERT_DRUGS_LIST,
  MEDICATION_HANDLING_ISSUES,
  MED_MANAGER_ROLES,
  NON_ADHERENCE_REASONS,
  REFILL_CHANNELS,
  REFERRAL_TARGETS,
  SPECIAL_TECHNIQUE_CHECKLISTS,
  STORAGE_CONDITIONS,
  SUSPECTED_ADR_SIGNS,
  UNDERSTANDING_LEVELS,
} from '@/lib/inhomesss/constants';
import {
  HomeVisitDrpInput,
  InhomesssAssessmentInput,
  SpecialTechniqueType,
} from '@/lib/inhomesss/types';
import { calculateVisitRisk } from '@/lib/inhomesss/risk-engine';
import { generateThaiSoapNote } from '@/lib/inhomesss/soap-generator';
import { saveOfflineDraft } from '@/lib/inhomesss/offline-storage';
import {
  createHomeVisitAction,
  updateHomeVisitAction,
} from '@/app/home-visit/actions';
import {
  InhomesssDimensionCard,
  MultiChipGroup,
  SingleChipGroup,
} from './InhomesssDimensionCard';
import { LiveRiskSummaryBar } from './risk/RiskBadge';
import DrpModal from './drp/DrpModal';
import SoapPreviewModal from './soap/SoapPreviewModal';

interface InhomesssFormProps {
  visitId?: string;
  initialAssessment?: InhomesssAssessmentInput;
  initialDrps?: HomeVisitDrpInput[];
}

export default function InhomesssForm({
  visitId,
  initialAssessment,
  initialDrps = [],
}: InhomesssFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<InhomesssAssessmentInput>(
    () => initialAssessment ?? createDefaultInhomesssInput()
  );
  const [drps, setDrps] = useState<HomeVisitDrpInput[]>(initialDrps);

  // Accordion open state: default M (Medication) and E (Examination) open for rapid field work
  const [openDims, setOpenDims] = useState<Record<string, boolean>>({
    I: false,
    N: false,
    H: false,
    O: false,
    M: true,
    E: true,
    S1: false,
    S2: false,
    S3: false,
  });

  const [drpModalOpen, setDrpModalOpen] = useState(false);
  const [editingDrpIndex, setEditingDrpIndex] = useState<number | null>(null);
  const [soapModalOpen, setSoapModalOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const toggleDim = (key: string) => {
    setOpenDims((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateField = <K extends keyof InhomesssAssessmentInput>(
    key: K,
    val: InhomesssAssessmentInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  // Live Risk Engine calculation
  const risk = useMemo(
    () => calculateVisitRisk({ ...form, drps }),
    [form, drps]
  );

  // Live Thai SOAP Note generation
  const soapNoteText = useMemo(
    () => generateThaiSoapNote(form, risk, drps),
    [form, risk, drps]
  );

  const handleToggleSpecialTechnique = (type: SpecialTechniqueType) => {
    const exists = form.special_techniques_checked.some(
      (t) => t.technique_type === type
    );
    if (exists) {
      updateField(
        'special_techniques_checked',
        form.special_techniques_checked.filter((t) => t.technique_type !== type)
      );
    } else {
      updateField('special_techniques_checked', [
        ...form.special_techniques_checked,
        { technique_type: type, passed: true, notes: '' },
      ]);
    }
  };

  const handleUpdateTechnique = (
    type: SpecialTechniqueType,
    patch: { passed?: boolean; notes?: string }
  ) => {
    updateField(
      'special_techniques_checked',
      form.special_techniques_checked.map((t) =>
        t.technique_type === type ? { ...t, ...patch } : t
      )
    );
  };

  const handleSaveDrp = (drp: HomeVisitDrpInput) => {
    if (editingDrpIndex !== null) {
      setDrps((prev) =>
        prev.map((item, idx) => (idx === editingDrpIndex ? drp : item))
      );
      setEditingDrpIndex(null);
    } else {
      setDrps((prev) => [...prev, drp]);
    }
  };

  const handleSaveOfflineDraft = () => {
    saveOfflineDraft({
      draftId: visitId || `draft-${Date.now()}`,
      savedAt: new Date().toISOString(),
      assessment: form,
      drps,
    });
    setFeedback({
      type: 'success',
      text: 'บันทึกร่างออฟไลน์ไว้ในเครื่องแล้ว (ระบบจะล้างข้อมูลอัตโนมัติเมื่อซิงค์ขึ้นเซิร์ฟเวอร์)',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      handleSaveOfflineDraft();
      setSubmitting(false);
      return;
    }

    const res = visitId
      ? await updateHomeVisitAction(visitId, form, drps)
      : await createHomeVisitAction(form, drps);

    setSubmitting(false);

    if (res.success) {
      setFeedback({
        type: 'success',
        text: res.message || 'บันทึกข้อมูลเรียบร้อยแล้ว',
      });
      setTimeout(() => {
        router.push(res.visitId ? `/home-visit/${res.visitId}` : '/home-visit');
        router.refresh();
      }, 700);
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-28">
      {/* Zero-PII Guardrail Banner */}
      <div className="rounded-2xl bg-teal-50/90 border border-teal-200 p-3.5 flex items-start gap-2.5 text-xs text-teal-900">
        <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Zero-PII PDPA Guardrail:</strong>{' '}
          ห้ามกรอกชื่อ-นามสกุล เลขบัตรประชาชน 13 หลัก เบอร์โทร หรือที่อยู่ผู้ป่วย ให้ระบุเฉพาะรหัสเคส (Case Code) ที่ผูกกับ HOSxP เท่านั้น
        </div>
      </div>

      {/* Case Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            รหัสเคส (Case Code) *
          </label>
          <input
            type="text"
            required
            value={form.case_code}
            onChange={(e) => updateField('case_code', e.target.value)}
            placeholder="เช่น HHC-2569-0001"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            วันที่เยี่ยมบ้าน *
          </label>
          <input
            type="date"
            required
            value={form.visit_date}
            onChange={(e) => updateField('visit_date', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            ครั้งที่เยี่ยม (Visit No.)
          </label>
          <input
            type="number"
            min={1}
            value={form.visit_number}
            onChange={(e) =>
              updateField('visit_number', Math.max(1, Number(e.target.value) || 1))
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Real-time Risk Stratification Summary */}
      <LiveRiskSummaryBar risk={risk} />

      {/* 1. I - Immobility */}
      <InhomesssDimensionCard
        letter="I"
        title="Immobility — การเคลื่อนไหว & อุปสรรคการใช้ยา"
        subtitle="Barthel ADL และความสามารถในการหยิบ/แกะ/กลืนยา"
        isOpen={openDims.I}
        onToggle={() => toggleDim('I')}
        badgeText={
          form.medication_handling_issues.length > 0
            ? `${form.medication_handling_issues.length} ปัญหา`
            : undefined
        }
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            คะแนน Barthel ADL (0-20 คะแนน, ไม่บังคับ)
          </label>
          <input
            type="number"
            min={0}
            max={20}
            value={form.adl_score ?? ''}
            onChange={(e) =>
              updateField(
                'adl_score',
                e.target.value === '' ? undefined : Number(e.target.value)
              )
            }
            placeholder="เช่น 15"
            className="w-full sm:w-48 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            อุปสรรคในการบริหารยาด้วยตนเอง
          </label>
          <MultiChipGroup
            options={MEDICATION_HANDLING_ISSUES}
            selected={form.medication_handling_issues}
            onChange={(val) => updateField('medication_handling_issues', val)}
          />
        </div>
      </InhomesssDimensionCard>

      {/* 2. N - Nutrition */}
      <InhomesssDimensionCard
        letter="N"
        title="Nutrition — โภชนาการ & อันตรกิริยายา-อาหาร"
        subtitle="วิถีการให้อาหาร และความเสี่ยงระหว่างอาหารกับยา"
        isOpen={openDims.N}
        onToggle={() => toggleDim('N')}
        badgeText={
          form.feeding_route !== 'oral' || form.drug_food_risks.length > 0
            ? 'มีความเสี่ยง'
            : undefined
        }
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            ช่องทางการรับประทานอาหารและยา
          </label>
          <SingleChipGroup
            options={FEEDING_ROUTES}
            value={form.feeding_route}
            onChange={(val) => updateField('feeding_route', val)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            ความเสี่ยงอันตรกิริยาอาหาร-ยา / การบดยา
          </label>
          <MultiChipGroup
            options={DRUG_FOOD_RISKS}
            selected={form.drug_food_risks}
            onChange={(val) => updateField('drug_food_risks', val)}
          />
        </div>
      </InhomesssDimensionCard>

      {/* 3. H - Home Environment */}
      <InhomesssDimensionCard
        letter="H"
        title="Home Environment — สภาพแวดล้อม & การเก็บรักษายา"
        subtitle="อุณหภูมิ ความชื้น แสงสว่าง และสิ่งกีดขวางเสี่ยงหกล้ม"
        isOpen={openDims.H}
        onToggle={() => toggleDim('H')}
        badgeText={
          form.storage_condition !== 'appropriate' || form.fall_hazards_present
            ? 'ควรปรับปรุง'
            : undefined
        }
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            สภาพการเก็บรักษายาที่บ้าน
          </label>
          <SingleChipGroup
            options={STORAGE_CONDITIONS}
            value={form.storage_condition}
            onChange={(val) => updateField('storage_condition', val)}
          />
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={form.fall_hazards_present}
              onChange={(e) =>
                updateField('fall_hazards_present', e.target.checked)
              }
              className="w-4 h-4 accent-teal-600 rounded"
            />
            <span>พบสิ่งกีดขวาง/พื้นลื่นเสี่ยงหกล้ม</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={form.lighting_adequate}
              onChange={(e) =>
                updateField('lighting_adequate', e.target.checked)
              }
              className="w-4 h-4 accent-teal-600 rounded"
            />
            <span>แสงสว่างบริเวณที่จัดยาเพียงพอ</span>
          </label>
        </div>
      </InhomesssDimensionCard>

      {/* 4. O - Other People */}
      <InhomesssDimensionCard
        letter="O"
        title="Other People — ผู้ดูแล & การแบ่งปันยาในบ้าน"
        subtitle="ผู้รับผิดชอบจัดยาหลัก ระดับความเข้าใจ และความเสี่ยงใช้ยาร่วมกัน"
        isOpen={openDims.O}
        onToggle={() => toggleDim('O')}
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            ผู้จัดการยาหลัก
          </label>
          <SingleChipGroup
            options={MED_MANAGER_ROLES}
            value={form.primary_med_manager}
            onChange={(val) => updateField('primary_med_manager', val)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            ระดับความเข้าใจของผู้จัดการยา
          </label>
          <SingleChipGroup
            options={UNDERSTANDING_LEVELS}
            value={form.manager_understanding}
            onChange={(val) => updateField('manager_understanding', val)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 w-fit">
          <input
            type="checkbox"
            checked={form.med_sharing_risk}
            onChange={(e) => updateField('med_sharing_risk', e.target.checked)}
            className="w-4 h-4 accent-teal-600 rounded"
          />
          <span>พบพฤติกรรมการแบ่งปันยาให้ผู้อื่นในบ้าน</span>
        </label>
      </InhomesssDimensionCard>

      {/* 5. M - Medication (Deep-Dive Core) */}
      <InhomesssDimensionCard
        letter="M"
        title="Medication — Brown Bag, Adherence & DRP (Core)"
        subtitle="ตรวจถุงยา นับเม็ดยา มูลค่ายาเหลือใช้ เทคนิคพิเศษ และ PCNE DRP"
        isOpen={openDims.M}
        onToggle={() => toggleDim('M')}
        highlight
        badgeText={drps.length > 0 ? `${drps.length} DRP` : undefined}
      >
        {/* Brown Bag Review */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            1. ตรวจถุงยา (Brown Bag Reconciliation)
          </p>
          <div className="flex flex-wrap gap-2.5">
            <label className="flex items-center gap-2 text-sm cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                checked={form.has_unprescribed_items}
                onChange={(e) =>
                  updateField('has_unprescribed_items', e.target.checked)
                }
                className="w-4 h-4 accent-teal-600"
              />
              <span>มียานอกแผน (สมุนไพร/OTC/ยาชุด)</span>
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                checked={form.has_duplicates}
                onChange={(e) =>
                  updateField('has_duplicates', e.target.checked)
                }
                className="w-4 h-4 accent-teal-600"
              />
              <span>พบยาซ้ำซ้อน</span>
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                checked={form.expired_or_deteriorated_found}
                onChange={(e) =>
                  updateField('expired_or_deteriorated_found', e.target.checked)
                }
                className="w-4 h-4 accent-teal-600"
              />
              <span>พบยาหมดอายุ/เสื่อมสภาพ</span>
            </label>
          </div>

          {form.has_unprescribed_items && (
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <input
                type="text"
                value={form.unprescribed_details || ''}
                onChange={(e) =>
                  updateField('unprescribed_details', e.target.value)
                }
                placeholder="ระบุรายการยานอกแผนที่พบ เช่น ยาลูกกลอน ยาแก้ปวดร้านชำ..."
                className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.unprescribed_steroid_herbal_flag)}
                  onChange={(e) =>
                    updateField(
                      'unprescribed_steroid_herbal_flag',
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 accent-rose-600"
                />
                <span>สงสัยปนเปื้อนสเตียรอยด์ / ยาชุดอันตราย</span>
              </label>
            </div>
          )}
        </div>

        {/* Adherence & Leftover Cost */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            2. ความร่วมมือการใช้ยา & มูลค่ายาเหลือใช้
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                % ความร่วมมือ (Pill Count)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.adherence_percent ?? ''}
                onChange={(e) => {
                  const pct =
                    e.target.value === '' ? undefined : Number(e.target.value);
                  updateField('adherence_percent', pct);
                  if (pct !== undefined) {
                    if (pct >= 90) updateField('adherence_level', 'good');
                    else if (pct >= 80)
                      updateField('adherence_level', 'moderate');
                    else updateField('adherence_level', 'poor');
                  }
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                มูลค่ายาเหลือใช้ (บาท)
              </label>
              <input
                type="number"
                min={0}
                step="10"
                value={form.leftover_drug_value_thb}
                onChange={(e) =>
                  updateField(
                    'leftover_drug_value_thb',
                    Number(e.target.value) || 0
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <SingleChipGroup
            options={ADHERENCE_LEVELS}
            value={form.adherence_level}
            onChange={(val) => updateField('adherence_level', val)}
          />

          {form.adherence_level !== 'good' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                สาเหตุความไม่ร่วมมือในการใช้ยา
              </label>
              <MultiChipGroup
                options={NON_ADHERENCE_REASONS}
                selected={form.non_adherence_reasons}
                onChange={(val) => updateField('non_adherence_reasons', val)}
              />
            </div>
          )}
        </div>

        {/* Conditional Special Techniques */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            3. ประเมินเทคนิคการใช้ยาเฉพาะ (เลือกเฉพาะรายการที่ผู้ป่วยใช้)
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              Object.keys(SPECIAL_TECHNIQUE_CHECKLISTS) as SpecialTechniqueType[]
            ).map((type) => {
              const active = form.special_techniques_checked.some(
                (t) => t.technique_type === type
              );
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleToggleSpecialTechnique(type)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-cyan-700 text-white border-cyan-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {SPECIAL_TECHNIQUE_CHECKLISTS[type].title}
                </button>
              );
            })}
          </div>

          {form.special_techniques_checked.map((tech) => {
            const meta = SPECIAL_TECHNIQUE_CHECKLISTS[tech.technique_type];
            return (
              <div
                key={tech.technique_type}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-xs sm:text-sm text-slate-800">
                    {meta.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateTechnique(tech.technique_type, {
                          passed: true,
                        })
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                        tech.passed
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      ผ่าน
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateTechnique(tech.technique_type, {
                          passed: false,
                        })
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                        !tech.passed
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      ไม่ผ่าน
                    </button>
                  </div>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-600 space-y-0.5">
                  {meta.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
                <input
                  type="text"
                  value={tech.notes || ''}
                  onChange={(e) =>
                    handleUpdateTechnique(tech.technique_type, {
                      notes: e.target.value,
                    })
                  }
                  placeholder="บันทึกจุดที่ต้องแก้ไขเพิ่มเติม (ถ้ามี)..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            );
          })}
        </div>

        {/* DRP Tracking (PCNE v9.1) */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              4. ปัญหาการใช้ยา (DRP - PCNE v9.1)
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingDrpIndex(null);
                setDrpModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่ม DRP</span>
            </button>
          </div>

          {drps.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">
              ยังไม่มีรายการ DRP ที่บันทึก (กด &ldquo;+ เพิ่ม DRP&rdquo; หากพบปัญหาการใช้ยา)
            </p>
          ) : (
            <div className="space-y-2">
              {drps.map((drp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-slate-800">{drp.drug_name}</div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-mono font-semibold">
                        {drp.pcne_problem_code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-mono font-semibold">
                        {drp.pcne_cause_code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-mono font-semibold">
                        {drp.pcne_intervention_code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-semibold">
                        {drp.pcne_outcome_code}
                      </span>
                    </div>
                    {drp.intervention_notes && (
                      <p className="text-slate-600">{drp.intervention_notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDrpIndex(idx);
                        setDrpModalOpen(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-teal-700 rounded-lg hover:bg-white"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDrps((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </InhomesssDimensionCard>

      {/* 6. E - Examination */}
      <InhomesssDimensionCard
        letter="E"
        title="Examination — สัญญาณชีพ & อาการสงสัย ADR"
        subtitle="BP, PR, DTX, SpO2, PEFR และสัญญาณเตือนอาการไม่พึงประสงค์"
        isOpen={openDims.E}
        onToggle={() => toggleDim('E')}
        badgeText={
          form.suspected_adr_signs.length > 0
            ? `${form.suspected_adr_signs.length} อาการ ADR`
            : undefined
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              SBP (mmHg)
            </label>
            <input
              type="number"
              value={form.bp_systolic ?? ''}
              onChange={(e) =>
                updateField(
                  'bp_systolic',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              placeholder="130"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              DBP (mmHg)
            </label>
            <input
              type="number"
              value={form.bp_diastolic ?? ''}
              onChange={(e) =>
                updateField(
                  'bp_diastolic',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              placeholder="80"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              PR (/min)
            </label>
            <input
              type="number"
              value={form.pulse_rate ?? ''}
              onChange={(e) =>
                updateField(
                  'pulse_rate',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              placeholder="76"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              DTX (mg/dL)
            </label>
            <input
              type="number"
              value={form.dtx ?? ''}
              onChange={(e) =>
                updateField(
                  'dtx',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              placeholder="125"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              SpO2 (%)
            </label>
            <input
              type="number"
              min={50}
              max={100}
              value={form.spo2 ?? ''}
              onChange={(e) =>
                updateField(
                  'spo2',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              placeholder="98"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            อาการที่สงสัยผลข้างเคียงจากยา (Suspected ADR Signs)
          </label>
          <MultiChipGroup
            options={SUSPECTED_ADR_SIGNS}
            selected={form.suspected_adr_signs}
            onChange={(val) => updateField('suspected_adr_signs', val)}
          />
        </div>
      </InhomesssDimensionCard>

      {/* 7. S - Safety */}
      <InhomesssDimensionCard
        letter="S"
        title="Safety — ยาความเสี่ยงสูง (HAD), FRIDs & ความปลอดภัย"
        subtitle="High-Alert Drugs, ยาเสี่ยงหกล้ม, บัตรแพ้ยา และการทิ้งเข็มฉีดยา"
        isOpen={openDims.S1}
        onToggle={() => toggleDim('S1')}
        badgeText={form.has_high_alert_drugs ? 'มี HAD' : undefined}
      >
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-rose-700 cursor-pointer bg-rose-50 px-3.5 py-2.5 rounded-xl border border-rose-200">
            <input
              type="checkbox"
              checked={form.has_high_alert_drugs}
              onChange={(e) =>
                updateField('has_high_alert_drugs', e.target.checked)
              }
              className="w-4 h-4 accent-rose-600"
            />
            <span>ผู้ป่วยใช้ยาความเสี่ยงสูง (HAD)</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-amber-800 cursor-pointer bg-amber-50 px-3.5 py-2.5 rounded-xl border border-amber-200">
            <input
              type="checkbox"
              checked={form.has_frids}
              onChange={(e) => updateField('has_frids', e.target.checked)}
              className="w-4 h-4 accent-amber-600"
            />
            <span>ใช้ยาเพิ่มความเสี่ยงหกล้ม (FRIDs)</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={form.safe_sharps_disposal}
              onChange={(e) =>
                updateField('safe_sharps_disposal', e.target.checked)
              }
              className="w-4 h-4 accent-teal-600"
            />
            <span>มีภาชนะทิ้งเข็มฉีดยา/ของมีคมปลอดภัย</span>
          </label>
        </div>

        {form.has_high_alert_drugs && (
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              ระบุยา HAD ที่ใช้
            </label>
            <MultiChipGroup
              options={HIGH_ALERT_DRUGS_LIST.map((name) => ({
                id: name,
                label: name,
              }))}
              selected={form.high_alert_drug_names || []}
              onChange={(val) => updateField('high_alert_drug_names', val)}
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            การพกบัตรแพ้ยา
          </label>
          <SingleChipGroup
            options={ALLERGY_CARD_STATUSES}
            value={form.allergy_card_available}
            onChange={(val) => updateField('allergy_card_available', val)}
          />
        </div>
      </InhomesssDimensionCard>

      {/* 8. S - Spiritual Health */}
      <InhomesssDimensionCard
        letter="S"
        title="Spiritual Health — ความเชื่อและทัศนคติต่อการรักษา"
        subtitle="ความกังวลเรื่องไตวาย ความเชื่อสมุนไพร และความเหนื่อยล้าจากการกินยา"
        isOpen={openDims.S2}
        onToggle={() => toggleDim('S2')}
      >
        <MultiChipGroup
          options={HEALTH_BELIEF_BARRIERS}
          selected={form.health_belief_barriers}
          onChange={(val) => updateField('health_belief_barriers', val)}
        />
      </InhomesssDimensionCard>

      {/* 9. S - Services */}
      <InhomesssDimensionCard
        letter="S"
        title="Services — สิทธิ์การรักษา ช่องทางรับยา & การส่งต่อ"
        subtitle="สิทธิ์สุขภาพ ช่องทางรับยาต่อเนื่อง อุปสรรคเดินทาง และการส่งต่อ"
        isOpen={openDims.S3}
        onToggle={() => toggleDim('S3')}
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            สิทธิ์การรักษา
          </label>
          <SingleChipGroup
            options={HEALTHCARE_SCHEMES}
            value={form.healthcare_scheme}
            onChange={(val) => updateField('healthcare_scheme', val)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            ช่องทางรับยาหลัก
          </label>
          <SingleChipGroup
            options={REFILL_CHANNELS}
            value={form.primary_refill_channel}
            onChange={(val) => updateField('primary_refill_channel', val)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            อุปสรรคในการเข้าถึงยา/บริการ
          </label>
          <MultiChipGroup
            options={ACCESS_BARRIERS}
            selected={form.access_barriers}
            onChange={(val) => updateField('access_barriers', val)}
          />
        </div>
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.referral_needed}
              onChange={(e) => {
                updateField('referral_needed', e.target.checked);
                if (!e.target.checked) updateField('referral_target', 'none');
                else if (form.referral_target === 'none')
                  updateField('referral_target', 'doctor');
              }}
              className="w-4 h-4 accent-teal-600"
            />
            <span>ต้องการส่งต่อ / ประสานทีมสหวิชาชีพ</span>
          </label>

          {form.referral_needed && (
            <div className="space-y-2.5 pl-1">
              <SingleChipGroup
                options={REFERRAL_TARGETS.filter((r) => r.id !== 'none')}
                value={form.referral_target || 'doctor'}
                onChange={(val) => updateField('referral_target', val)}
              />
              <input
                type="text"
                value={form.referral_reason || ''}
                onChange={(e) => updateField('referral_reason', e.target.value)}
                placeholder="ระบุเหตุผลหรือประเด็นที่ต้องการส่งต่อ..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          )}
        </div>
      </InhomesssDimensionCard>

      {feedback && (
        <div
          className={`rounded-2xl p-4 flex items-center gap-2.5 text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Sticky Mobile-First Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleSaveOfflineDraft}
            className="btn-secondary text-xs sm:text-sm px-3 sm:px-4 py-2.5 flex items-center gap-1.5"
            title="บันทึกร่างออฟไลน์ไว้ในเครื่อง"
          >
            <WifiOff className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">บันทึกร่างออฟไลน์</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end">
            <button
              type="button"
              onClick={() => setSoapModalOpen(true)}
              className="btn-secondary text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 flex items-center gap-1.5 border-teal-200 text-teal-800 bg-teal-50 hover:bg-teal-100"
            >
              <FileText className="w-4 h-4" />
              <span>สรุป SOAP Note</span>
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-xs sm:text-sm px-4 sm:px-6 py-2.5 flex items-center gap-1.5 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? 'กำลังบันทึก...' : 'บันทึกผลเยี่ยมบ้าน'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <DrpModal
        isOpen={drpModalOpen}
        onClose={() => {
          setDrpModalOpen(false);
          setEditingDrpIndex(null);
        }}
        onSave={handleSaveDrp}
        initialDrp={editingDrpIndex !== null ? drps[editingDrpIndex] : null}
      />

      <SoapPreviewModal
        isOpen={soapModalOpen}
        onClose={() => setSoapModalOpen(false)}
        initialSoapText={soapNoteText}
        visitId={visitId}
        caseCode={form.case_code}
      />
    </form>
  );
}
