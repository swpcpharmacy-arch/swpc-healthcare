'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderGit2,
  Save,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PART7_SECTIONS } from '@/lib/data/part7RubricData';
import { EVIDENCE_CRITERIA_GROUPS } from '@/lib/data/evidenceChecklistData';
import {
  EvidenceDocument,
  EVIDENCE_STATUS_CONFIG,
} from '@/lib/constants/evidence';
import {
  calculatePart7Score,
  ITEM_SCORE_VALUES,
  PART7_PASS_SCORE,
  suggestItemScoresFromEvidence,
} from '@/lib/part7/scoring-engine';
import {
  EVALUATION_TYPE_META,
  EVALUATOR_ROLE_META,
  EvaluationType,
  EvaluatorRole,
  ITEM_STATUS_META,
  ItemScoreEntry,
  ItemScoreStatus,
  Part7EvaluationRecord,
} from '@/lib/part7/types';
import { getSelectableFiscalYears, getTodayIsoDate } from '@/lib/utils/fiscalYear';
import { saveEvaluationAction } from '@/app/evaluation/actions';

interface EvaluationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  hospitalName: string;
  fiscalYear: number;
  initialType: EvaluationType;
  isPharmacist: boolean;
  userFullName: string;
  responsiblePharmacistName?: string | null;
  evidenceDocs: EvidenceDocument[];
  editingRecord?: Part7EvaluationRecord | null;
  onSaved: (saved?: Part7EvaluationRecord) => void;
}

const EXTERNAL_ROLES: EvaluatorRole[] = [
  'responsible_pharmacist',
  'primary_care_pharmacist',
  'supervisor',
  'ssj_pharmacist',
  'other_external',
];

export default function EvaluationFormModal({
  isOpen,
  onClose,
  hospitalName,
  fiscalYear,
  initialType,
  isPharmacist,
  userFullName,
  responsiblePharmacistName,
  evidenceDocs,
  editingRecord,
  onSaved,
}: EvaluationFormModalProps) {
  const [evalType, setEvalType] = useState<EvaluationType>(initialType);
  const [selectedFY, setSelectedFY] = useState<number>(fiscalYear);
  const [evalDate, setEvalDate] = useState<string>(getTodayIsoDate());
  const [evaluatorRole, setEvaluatorRole] = useState<EvaluatorRole>('pcu_staff');
  const [evaluatorName, setEvaluatorName] = useState<string>(userFullName);
  const [evaluatorOrg, setEvaluatorOrg] = useState<string>('');
  const [itemScores, setItemScores] = useState<Record<string, ItemScoreEntry>>({});
  const [overallNotes, setOverallNotes] = useState<string>('');
  const [improvementPlan, setImprovementPlan] = useState<string>('');

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    p1: true,
    p2: true,
  });
  const [expandedEvidence, setExpandedEvidence] = useState<Record<string, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'pharmacy' | 'consumer' | 'unanswered' | 'issues'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setCategoryFilter('all');
    setSearchQuery('');

    if (editingRecord) {
      setEvalType(editingRecord.evaluation_type);
      setSelectedFY(editingRecord.fiscal_year);
      setEvalDate(editingRecord.evaluation_date);
      setEvaluatorRole(editingRecord.evaluator_role);
      setEvaluatorName(editingRecord.evaluator_name);
      setEvaluatorOrg(editingRecord.evaluator_organization || '');
      setItemScores(editingRecord.item_scores || {});
      setOverallNotes(editingRecord.overall_notes || '');
      setImprovementPlan(editingRecord.improvement_plan || '');
      setExpandedSections({ p1: true, p2: true });
    } else {
      const effectiveType = isPharmacist ? initialType : 'self_assessment';
      setEvalType(effectiveType);
      setSelectedFY(fiscalYear);
      setEvalDate(getTodayIsoDate());
      if (effectiveType === 'self_assessment') {
        setEvaluatorRole('pcu_staff');
        setEvaluatorName(userFullName);
        setEvaluatorOrg(hospitalName);
      } else {
        const defaultRole: EvaluatorRole = responsiblePharmacistName
          ? 'responsible_pharmacist'
          : 'primary_care_pharmacist';
        setEvaluatorRole(defaultRole);
        setEvaluatorName(
          defaultRole === 'responsible_pharmacist' && responsiblePharmacistName
            ? responsiblePharmacistName
            : userFullName
        );
        setEvaluatorOrg(EVALUATOR_ROLE_META[defaultRole].defaultOrg);
      }
      setItemScores({});
      setOverallNotes('');
      setImprovementPlan('');
      setExpandedSections({ p1: true, p2: true, c1: true });
    }
  }, [
    isOpen,
    editingRecord,
    initialType,
    isPharmacist,
    fiscalYear,
    userFullName,
    hospitalName,
    responsiblePharmacistName,
  ]);

  const evidenceMap = useMemo(() => {
    const map: Record<string, EvidenceDocument> = {};
    evidenceDocs.forEach((d) => {
      map[d.checklist_item_key] = d;
    });
    return map;
  }, [evidenceDocs]);

  const liveScore = useMemo(() => calculatePart7Score(itemScores), [itemScores]);

  if (!isOpen) return null;

  const handleTypeSwitch = (nextType: EvaluationType) => {
    if (!isPharmacist && nextType === 'external_evaluation') return;
    setEvalType(nextType);
    if (nextType === 'self_assessment') {
      setEvaluatorRole('pcu_staff');
      setEvaluatorName(userFullName);
      setEvaluatorOrg(hospitalName);
    } else {
      const role: EvaluatorRole = responsiblePharmacistName
        ? 'responsible_pharmacist'
        : 'primary_care_pharmacist';
      setEvaluatorRole(role);
      setEvaluatorName(
        role === 'responsible_pharmacist' && responsiblePharmacistName
          ? responsiblePharmacistName
          : userFullName
      );
      setEvaluatorOrg(EVALUATOR_ROLE_META[role].defaultOrg);
    }
  };

  const handleRoleChange = (role: EvaluatorRole) => {
    setEvaluatorRole(role);
    setEvaluatorOrg(EVALUATOR_ROLE_META[role].defaultOrg || hospitalName);
    if (role === 'responsible_pharmacist' && responsiblePharmacistName) {
      setEvaluatorName(responsiblePharmacistName);
    } else if (role === 'primary_care_pharmacist' || role === 'pcu_staff') {
      setEvaluatorName(userFullName);
    }
  };

  const setItemStatus = (code: string, status: ItemScoreStatus, defaultNote?: string) => {
    setItemScores((prev) => ({
      ...prev,
      [code]: {
        status,
        score: ITEM_SCORE_VALUES[status],
        note: prev[code]?.note ?? (status === 'exempt' ? defaultNote : undefined),
      },
    }));
  };

  const setItemNote = (code: string, note: string) => {
    setItemScores((prev) => {
      const current = prev[code];
      if (!current) {
        return {
          ...prev,
          [code]: { status: 'pass', score: 1, note },
        };
      }
      return {
        ...prev,
        [code]: { ...current, note },
      };
    });
  };

  const markSectionAllPass = (sectionId: string) => {
    const sec = PART7_SECTIONS.find((s) => s.id === sectionId);
    if (!sec) return;
    setItemScores((prev) => {
      const next = { ...prev };
      for (const item of sec.items) {
        next[item.code] = {
          status: 'pass',
          score: 1,
          note: prev[item.code]?.note,
        };
      }
      return next;
    });
  };

  const handleSuggestFromEvidence = () => {
    const suggested = suggestItemScoresFromEvidence(evidenceDocs);
    const count = Object.keys(suggested).length;
    if (count === 0) {
      setErrorMsg(
        'ยังไม่มีรายการหลักฐานใน /evidence ที่มีสถานะ "ตรวจผ่านแล้ว (verified)" สำหรับปีงบประมาณนี้'
      );
      return;
    }
    setErrorMsg(null);
    setItemScores((prev) => ({ ...suggested, ...prev }));
  };

  const handleSubmit = async (submitStatus: 'draft' | 'submitted') => {
    setErrorMsg(null);
    if (!evaluatorName.trim()) {
      setErrorMsg('กรุณาระบุชื่อ-สกุลผู้ประเมิน');
      return;
    }

    if (submitStatus === 'submitted' && liveScore.unansweredCount > 0) {
      const proceed = window.confirm(
        `ยังมีหัวข้อที่ไม่ได้ให้คะแนนจำนวน ${liveScore.unansweredCount} ข้อ (ระบบจะนับเป็น 0 คะแนน) ต้องการบันทึกส่งผลประเมินเลยหรือไม่?`
      );
      if (!proceed) return;
    }

    setSaving(true);
    try {
      const res = await saveEvaluationAction({
        id: editingRecord?.id,
        hospital_name: hospitalName,
        fiscal_year: selectedFY,
        evaluation_type: evalType,
        evaluation_date: evalDate,
        evaluator_name: evaluatorName.trim(),
        evaluator_role: evaluatorRole,
        evaluator_organization: evaluatorOrg.trim() || undefined,
        item_scores: itemScores,
        overall_notes: overallNotes,
        improvement_plan: improvementPlan,
        status: submitStatus,
      });

      if (!res.success) {
        setErrorMsg(res.error || 'ไม่สามารถบันทึกผลประเมินได้');
        return;
      }

      onSaved(res.record);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const filteredSections = PART7_SECTIONS.map((sec) => {
    if (categoryFilter === 'pharmacy' && sec.category !== 'pharmacy') return null;
    if (categoryFilter === 'consumer' && sec.category !== 'consumer') return null;

    const matchedItems = sec.items.filter((item) => {
      const entry = itemScores[item.code];
      if (categoryFilter === 'unanswered' && entry?.status) return false;
      if (
        categoryFilter === 'issues' &&
        (!entry || (entry.status !== 'fail' && entry.status !== 'partial'))
      ) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          item.code.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.evidenceHint.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (matchedItems.length === 0) return null;
    return { ...sec, items: matchedItems };
  }).filter(Boolean) as typeof PART7_SECTIONS;

  const isPass = liveScore.passStatus === 'pass';
  const selectableYears = getSelectableFiscalYears();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-teal-700 to-emerald-700 text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg">
              {editingRecord
                ? `แก้ไขผลประเมินส่วนที่ 7 (ครั้งที่ ${editingRecord.round_number})`
                : 'บันทึกแบบประเมินเกณฑ์มาตรฐานส่วนที่ 7 (82 ข้อย่อย)'}
            </h2>
            <p className="text-xs text-teal-100 mt-0.5">
              หน่วยบริการ: <strong>{hospitalName}</strong> • คู่มือมาตรฐานหน่วยบริการปฐมภูมิ 2568–2570
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 text-white transition"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sticky Live Score Banner */}
        <div className="px-6 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-slate-400">คะแนนรวม: </span>
              <span className="font-mono text-lg font-bold text-white">
                {liveScore.totalScore}
              </span>
              <span className="text-slate-400"> / 82 ({liveScore.scorePercent}%)</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div>
              <span className="text-slate-400">เภสัชกรรม: </span>
              <span className="font-mono font-bold text-teal-300">
                {liveScore.pharmacyScore}
              </span>
              <span className="text-slate-400">/64</span>
            </div>
            <div>
              <span className="text-slate-400">คบส.: </span>
              <span className="font-mono font-bold text-sky-300">
                {liveScore.consumerScore}
              </span>
              <span className="text-slate-400">/18</span>
            </div>
            <div>
              <span className="text-slate-400">ประเมินแล้ว: </span>
              <span className="font-mono font-semibold">
                {82 - liveScore.unansweredCount}/82 ข้อ
              </span>
            </div>
          </div>

          <div
            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
              isPass
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                : 'bg-rose-500/20 text-rose-200 border-rose-400/50'
            }`}
          >
            {isPass ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ผ่านเกณฑ์ (≥ {PART7_PASS_SCORE} คะแนน)</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>ยังไม่ถึงเกณฑ์ ({liveScore.totalScore}/{PART7_PASS_SCORE})</span>
              </>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/70">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Metadata Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-800">
                1. ข้อมูลรอบการประเมินและผู้ประเมิน
              </span>
              {/* Evaluation Type Toggle */}
              <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => handleTypeSwitch('self_assessment')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                    evalType === 'self_assessment'
                      ? 'bg-sky-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ประเมินตนเอง (รพ.สต.)
                </button>
                <button
                  type="button"
                  disabled={!isPharmacist}
                  onClick={() => handleTypeSwitch('external_evaluation')}
                  title={
                    isPharmacist
                      ? 'ประเมินโดยบุคคลภายนอก'
                      : 'เฉพาะเภสัชกร/ผู้ดูแลระบบเท่านั้นที่บันทึกผลประเมินภายนอกได้'
                  }
                  className={`px-3 py-1.5 rounded-lg font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed ${
                    evalType === 'external_evaluation'
                      ? 'bg-teal-700 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ประเมินโดยบุคคลภายนอก
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">ปีงบประมาณ</label>
                <select
                  value={selectedFY}
                  onChange={(e) => setSelectedFY(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-teal-500/30"
                >
                  {selectableYears.map((y) => (
                    <option key={y} value={y}>
                      พ.ศ. {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">วันที่ประเมิน</label>
                <input
                  type="date"
                  value={evalDate}
                  onChange={(e) => setEvalDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">บทบาทผู้ประเมิน</label>
                {evalType === 'self_assessment' ? (
                  <div className="px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-900 font-semibold">
                    {EVALUATOR_ROLE_META.pcu_staff.shortLabel}
                  </div>
                ) : (
                  <select
                    value={evaluatorRole}
                    onChange={(e) => handleRoleChange(e.target.value as EvaluatorRole)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-teal-500/30"
                  >
                    {EXTERNAL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {EVALUATOR_ROLE_META[r].label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  ชื่อ-สกุลผู้ประเมิน <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={evaluatorName}
                  onChange={(e) => setEvaluatorName(e.target.value)}
                  placeholder="ระบุชื่อ-นามสกุลผู้ประเมิน"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-600 mb-1">
                สังกัด / หน่วยงานผู้ประเมิน (เช่น รพ.สวรรคโลก, สสอ., สสจ.สุโขทัย)
              </label>
              <input
                type="text"
                value={evaluatorOrg}
                onChange={(e) => setEvaluatorOrg(e.target.value)}
                placeholder="ระบุหน่วยงานต้นสังกัดของผู้ประเมิน"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-teal-500/30"
              />
            </div>
          </div>

          {/* Rubric Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {[
                { id: 'all', label: 'ทั้งหมด (82 ข้อ)' },
                { id: 'pharmacy', label: 'เภสัชกรรม (64)' },
                { id: 'consumer', label: 'คบส. (18)' },
                { id: 'unanswered', label: `ยังไม่ตอบ (${liveScore.unansweredCount})` },
                {
                  id: 'issues',
                  label: `ไม่ผ่าน/บางส่วน (${liveScore.failCount + liveScore.partialCount})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                    categoryFilter === tab.id
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSuggestFromEvidence}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition"
                title="อ้างอิงรายการหลักฐานที่ผ่านการรับรองใน /evidence มาช่วยเติมคะแนนตั้งต้น"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>ดึงคะแนนแนะนำจาก /evidence</span>
              </button>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหารหัส/ข้อประเมิน..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 w-44 outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>
            </div>
          </div>

          {/* 10 Section Accordions */}
          <div className="space-y-3">
            {filteredSections.map((section) => {
              const isExpanded = expandedSections[section.id] ?? true;
              const secSummary = liveScore.sectionScores.find(
                (s) => s.sectionId === section.id
              );
              const evGroup = EVIDENCE_CRITERIA_GROUPS.find(
                (g) => g.id === section.evidenceGroupId
              );
              const showEv = expandedEvidence[section.id] ?? false;
              const groupEvidenceDocs = (evGroup?.items || [])
                .map((it) => ({ def: it, doc: evidenceMap[it.key] }))
                .filter((x) => x.doc?.document_link);

              return (
                <div
                  key={section.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden"
                >
                  {/* Section Header */}
                  <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 border-b border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSections((prev) => ({
                          ...prev,
                          [section.id]: !isExpanded,
                        }))
                      }
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                    >
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                          section.category === 'pharmacy'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        ข้อ {section.code}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-sm text-slate-900 truncate">
                          {section.title}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          ได้ {secSummary?.earned ?? 0} / {section.maxScore} คะแนน (
                          {secSummary?.answeredCount ?? 0}/{section.items.length} ข้อ)
                        </p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedEvidence((prev) => ({
                            ...prev,
                            [section.id]: !showEv,
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 flex items-center gap-1"
                      >
                        <FolderGit2 className="w-3.5 h-3.5 text-teal-600" />
                        <span>หลักฐาน ({groupEvidenceDocs.length}/{evGroup?.items.length || 0})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => markSectionAllPass(section.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-semibold text-emerald-800"
                      >
                        ผ่านทั้งหมวด
                      </button>
                    </div>
                  </div>

                  {/* Linked Google Drive Evidence Drawer */}
                  {showEv && evGroup && (
                    <div className="px-4 py-3 bg-teal-50/50 border-b border-teal-100 space-y-2 text-xs">
                      <div className="font-bold text-teal-900 flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5" />
                        <span>ลิงก์หลักฐานจาก /evidence — {evGroup.title}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {evGroup.items.map((evItem) => {
                          const doc = evidenceMap[evItem.key];
                          const statusMeta = doc
                            ? EVIDENCE_STATUS_CONFIG[doc.status]
                            : null;
                          return (
                            <div
                              key={evItem.key}
                              className="p-2 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-800 truncate text-[11px]">
                                  {evItem.title}
                                </p>
                                {statusMeta ? (
                                  <span
                                    className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${statusMeta.bg} ${statusMeta.text}`}
                                  >
                                    {statusMeta.label}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-slate-400">
                                    ยังไม่แนบลิงก์
                                  </span>
                                )}
                              </div>
                              {doc?.document_link && (
                                <a
                                  href={doc.document_link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-semibold inline-flex items-center gap-1 shrink-0"
                                >
                                  <span>เปิด Drive</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Section Items */}
                  {isExpanded && (
                    <div className="divide-y divide-slate-100">
                      {section.sectionNote && (
                        <div className="px-4 py-2 bg-amber-50/70 text-[11px] text-amber-900">
                          <strong>หมายเหตุหมวด:</strong> {section.sectionNote}
                        </div>
                      )}

                      {section.items.map((item) => {
                        const entry = itemScores[item.code];
                        const status = entry?.status;
                        const needsNote =
                          status === 'exempt' || status === 'fail' || status === 'partial';

                        return (
                          <div key={item.code} className="p-3.5 sm:p-4 space-y-2">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                              <div className="space-y-1 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                    {item.code}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {item.subtopicTitle}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-[13px] font-semibold text-slate-900 leading-snug">
                                  {item.title}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  หลักฐาน: {item.evidenceHint}
                                </p>
                                {item.footnote && (
                                  <p className="text-[11px] text-amber-700 font-medium">
                                    * {item.footnote}
                                  </p>
                                )}
                              </div>

                              {/* 4-state score selector */}
                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                {(['pass', 'partial', 'fail'] as ItemScoreStatus[]).map(
                                  (st) => {
                                    const meta = ITEM_STATUS_META[st];
                                    const isActive = status === st;
                                    return (
                                      <button
                                        key={st}
                                        type="button"
                                        onClick={() => setItemStatus(item.code, st)}
                                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                                          isActive
                                            ? meta.activeClass
                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                        }`}
                                      >
                                        {meta.shortLabel}
                                      </button>
                                    );
                                  }
                                )}
                                {item.allowExempt && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setItemStatus(item.code, 'exempt', item.exemptionNote)
                                    }
                                    title={item.exemptionNote || 'ยกเว้นได้คะแนนเต็มตามเงื่อนไขคู่มือ'}
                                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                                      status === 'exempt'
                                        ? ITEM_STATUS_META.exempt.activeClass
                                        : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                                    }`}
                                  >
                                    {ITEM_STATUS_META.exempt.shortLabel}
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Optional / Contextual Note */}
                            {(needsNote || entry?.note) && (
                              <input
                                type="text"
                                value={entry?.note || ''}
                                onChange={(e) => setItemNote(item.code, e.target.value)}
                                placeholder={
                                  status === 'exempt'
                                    ? item.exemptionNote || 'ระบุเหตุผลการยกเว้นตามคู่มือ...'
                                    : 'บันทึกข้อสังเกต / สิ่งที่ต้องแก้ไขเพิ่มเติม...'
                                }
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-800 outline-none focus:bg-white focus:border-teal-500"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Overall Notes & Improvement Plan */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold text-slate-800">
              2. สรุปข้อเสนอแนะและแผนพัฒนาปรับปรุง
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  ประเด็นชื่นชม / ข้อเสนอแนะเพิ่มเติม
                </label>
                <textarea
                  rows={3}
                  value={overallNotes}
                  onChange={(e) => setOverallNotes(e.target.value)}
                  placeholder="สรุปจุดแข็ง ข้อเสนอแนะจากผู้นิเทศก์ หรือข้อสังเกตจากการตรวจเยี่ยม..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  แผนพัฒนาปรับปรุงส่วนขาด{' '}
                  {!isPass && (
                    <span className="text-rose-600 font-bold">
                      (แนะนำให้ระบุเนื่องจากคะแนน &lt; 66)
                    </span>
                  )}
                </label>
                <textarea
                  rows={3}
                  value={improvementPlan}
                  onChange={(e) => setImprovementPlan(e.target.value)}
                  placeholder="ระบุรายการที่ยังไม่ผ่านเกณฑ์ ผู้รับผิดชอบ และกำหนดเวลาปรับปรุง..."
                  className={`w-full px-3 py-2 rounded-xl border outline-none focus:ring-2 ${
                    !isPass
                      ? 'border-amber-300 bg-amber-50/40 focus:ring-amber-500/30'
                      : 'border-slate-300 focus:ring-teal-500/30'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            ยกเลิก
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit('draft')}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 disabled:opacity-50"
            >
              บันทึกร่าง
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit('submitted')}
              className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึกผลประเมินอย่างเป็นทางการ'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
