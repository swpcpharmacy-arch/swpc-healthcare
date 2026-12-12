'use client';

import React, { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  FolderGit2,
  Network,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { HospitalWithPharmacist } from '@/app/hospitals/actions';
import {
  deleteEvaluationAction,
  getEvaluationsAction,
} from '@/app/evaluation/actions';
import { getEvidenceDocumentsAction } from '@/app/evidence/actions';
import { EvidenceDocument } from '@/lib/constants/evidence';
import {
  buildNetworkEvaluationMatrix,
  getHospitalEvaluationStatus,
  PART7_PASS_SCORE,
} from '@/lib/part7/scoring-engine';
import {
  EVALUATION_TYPE_META,
  EVALUATOR_ROLE_META,
  EvaluationType,
  Part7EvaluationRecord,
} from '@/lib/part7/types';
import {
  formatThaiDate,
  getCurrentFiscalYearBE,
  getFiscalYearRange,
  getSelectableFiscalYears,
} from '@/lib/utils/fiscalYear';
import {
  exportPart7HistoryToCsv,
  exportPart7NetworkToExcel,
  exportPart7SingleToExcel,
} from '@/lib/export/part7Export';
import EvaluationStatusBadge from './EvaluationStatusBadge';
import EvaluationFormModal from './EvaluationFormModal';
import EvaluationDetailModal from './EvaluationDetailModal';
import Part7EvaluationPrintReport from './Part7EvaluationPrintReport';

interface EvaluationDashboardProps {
  hospitals: HospitalWithPharmacist[];
  userHospital: string;
  userFullName: string;
  isPharmacist: boolean;
  initialFiscalYear: number;
  initialEvaluations: Part7EvaluationRecord[];
  initialEvidence: EvidenceDocument[];
  initialTableMissing: boolean;
}

export default function EvaluationDashboard({
  hospitals,
  userHospital,
  userFullName,
  isPharmacist,
  initialFiscalYear,
  initialEvaluations,
  initialEvidence,
  initialTableMissing,
}: EvaluationDashboardProps) {
  const [selectedYear, setSelectedYear] = useState<number>(initialFiscalYear);
  const [selectedHospital, setSelectedHospital] = useState<string>(
    isPharmacist ? (hospitals[0]?.name || userHospital) : userHospital
  );
  const [evaluations, setEvaluations] =
    useState<Part7EvaluationRecord[]>(initialEvaluations);
  const [evidenceDocs, setEvidenceDocs] =
    useState<EvidenceDocument[]>(initialEvidence);
  const [tableMissing, setTableMissing] = useState<boolean>(initialTableMissing);

  const [activeTab, setActiveTab] = useState<'network' | 'history'>(
    isPharmacist ? 'network' : 'history'
  );
  const [networkFilter, setNetworkFilter] = useState<
    'all' | 'not_evaluated' | 'self_only' | 'externally_evaluated' | 'failed'
  >('all');

  const [isPending, startTransition] = useTransition();
  const [exportingNetwork, setExportingNetwork] = useState(false);

  // Modals & Print state
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialType, setFormInitialType] =
    useState<EvaluationType>('self_assessment');
  const [editingRecord, setEditingRecord] =
    useState<Part7EvaluationRecord | null>(null);
  const [viewingRecord, setViewingRecord] =
    useState<Part7EvaluationRecord | null>(null);
  const [printingRecord, setPrintingRecord] =
    useState<Part7EvaluationRecord | null>(null);

  const currentFY = getCurrentFiscalYearBE();
  const selectableYears = getSelectableFiscalYears(currentFY);
  const fyRange = getFiscalYearRange(selectedYear);

  const hospitalStatus = useMemo(
    () => getHospitalEvaluationStatus(evaluations, selectedHospital, selectedYear),
    [evaluations, selectedHospital, selectedYear]
  );

  const networkMatrix = useMemo(
    () => buildNetworkEvaluationMatrix(hospitals, evaluations, selectedYear),
    [hospitals, evaluations, selectedYear]
  );

  const selectedHospitalMeta = useMemo(
    () => hospitals.find((h) => h.name === selectedHospital) || null,
    [hospitals, selectedHospital]
  );

  const filteredNetworkRows = useMemo(() => {
    return networkMatrix.rows.filter((row) => {
      if (networkFilter === 'not_evaluated') return row.summary.tier === 'not_evaluated';
      if (networkFilter === 'self_only') return row.summary.tier === 'self_only';
      if (networkFilter === 'externally_evaluated')
        return row.summary.tier === 'externally_evaluated';
      if (networkFilter === 'failed') {
        const ref = row.summary.latestExternal || row.summary.latestSelf;
        return ref ? ref.pass_status === 'fail' : false;
      }
      return true;
    });
  }, [networkMatrix.rows, networkFilter]);

  const reloadYearData = (year: number, hosp: string) => {
    startTransition(async () => {
      const [evRes, docRes] = await Promise.all([
        getEvaluationsAction(year),
        getEvidenceDocumentsAction(hosp, year),
      ]);
      setEvaluations(evRes.data || []);
      setTableMissing(Boolean(evRes.tableMissing));
      setEvidenceDocs(docRes.data || []);
    });
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    reloadYearData(year, selectedHospital);
  };

  const handleHospitalChange = (hosp: string) => {
    setSelectedHospital(hosp);
    startTransition(async () => {
      const docRes = await getEvidenceDocumentsAction(hosp, selectedYear);
      setEvidenceDocs(docRes.data || []);
    });
  };

  const openNewEvaluation = (type: EvaluationType, hospName?: string) => {
    if (hospName && hospName !== selectedHospital) {
      handleHospitalChange(hospName);
    }
    setEditingRecord(null);
    setFormInitialType(type);
    setFormOpen(true);
  };

  const openEditEvaluation = (rec: Part7EvaluationRecord) => {
    setEditingRecord(rec);
    setFormInitialType(rec.evaluation_type);
    setFormOpen(true);
  };

  const handleDeleteEvaluation = async (rec: Part7EvaluationRecord) => {
    const ok = window.confirm(
      `ยืนยันลบรอบการประเมินครั้งที่ ${rec.round_number} (${formatThaiDate(rec.evaluation_date)}) ของ ${rec.hospital_name} ใช่หรือไม่?`
    );
    if (!ok) return;
    const res = await deleteEvaluationAction(rec.id);
    if (!res.success) {
      alert(res.error || 'ไม่สามารถลบข้อมูลได้');
      return;
    }
    reloadYearData(selectedYear, selectedHospital);
  };

  const handlePrintRecord = (rec: Part7EvaluationRecord) => {
    setPrintingRecord(rec);
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const handleExportNetworkExcel = async () => {
    setExportingNetwork(true);
    try {
      await exportPart7NetworkToExcel(hospitals, evaluations, selectedYear);
    } finally {
      setExportingNetwork(false);
    }
  };

  const latestSubmitted = hospitalStatus.latestExternal || hospitalStatus.latestSelf;
  const activePrintRecord = printingRecord || latestSubmitted;
  const printedAt = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const canModifyRecord = (rec: Part7EvaluationRecord) =>
    isPharmacist ||
    (rec.hospital_name === userHospital && rec.evaluation_type === 'self_assessment');

  const evidenceVerifiedCount = evidenceDocs.filter(
    (d) => d.status === 'verified'
  ).length;

  return (
    <>
      <div className="screen-only max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-page-enter">
        {/* Top Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-teal-900 to-emerald-900 text-white p-6 sm:p-7 shadow-card">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-medium">
                  <ClipboardCheck className="w-3.5 h-3.5 text-teal-300" />
                  <span>เกณฑ์มาตรฐานหน่วยบริการปฐมภูมิ พ.ศ. 2568–2570 • ส่วนที่ 7</span>
                </span>
                <EvaluationStatusBadge
                  tier={hospitalStatus.tier}
                  fiscalYear={selectedYear}
                  selfCount={hospitalStatus.selfCount}
                  externalCount={hospitalStatus.externalCount}
                  onDarkBg
                />
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold tracking-tight">
                ประเมินตนเอง &amp; นิเทศงานส่วนที่ 7 (82 คะแนน)
              </h1>
              <p className="text-xs sm:text-sm text-teal-100/90">
                {fyRange.label} • เกณฑ์ผ่านมาตรฐาน ≥ {PART7_PASS_SCORE}/82 คะแนน (ร้อยละ 80)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => reloadYearData(selectedYear, selectedHospital)}
                disabled={isPending}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition"
                title="รีเฟรชข้อมูล"
              >
                <RefreshCw className={`w-4 h-4 ${isPending ? 'animate-spin' : ''}`} />
              </button>

              {activePrintRecord && (
                <button
                  type="button"
                  onClick={() => handlePrintRecord(activePrintRecord)}
                  className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>พิมพ์หลักฐาน A4</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openNewEvaluation('self_assessment')}
                className="px-3.5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>ประเมินตนเอง</span>
              </button>

              {isPharmacist && (
                <button
                  type="button"
                  onClick={() => openNewEvaluation('external_evaluation')}
                  className="px-4 py-2.5 rounded-xl bg-white text-teal-900 hover:bg-teal-50 text-xs font-bold flex items-center gap-1.5 shadow-md transition"
                >
                  <UserCheck className="w-4 h-4 text-teal-700" />
                  <span>ประเมินโดยบุคคลภายนอก</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Admin warning if SQL table isn't created yet */}
        {tableMissing && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-sm">
                ยังไม่ได้ติดตั้งตาราง <code className="font-mono">part7_evaluations</code> ใน Supabase
              </p>
              <p>
                กรุณานำสคริปต์{' '}
                <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded font-semibold">
                  supabase_part7_evaluations.sql
                </code>{' '}
                ไปรันใน Supabase SQL Editor (พร้อม <code className="font-mono">NOTIFY pgrst, &apos;reload schema&apos;;</code>)
              </p>
            </div>
          </div>
        )}

        {/* Controls Bar: Fiscal Year, Hospital Switcher, Export */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                <span>ปีงบประมาณ</span>
              </label>
              <select
                value={selectedYear}
                onChange={(e) => handleYearChange(Number(e.target.value))}
                className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-teal-500/30"
              >
                {selectableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    พ.ศ. {yr} {yr === currentFY ? '(ปีงบปัจจุบัน)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-teal-600" />
                <span>หน่วยบริการที่ดูข้อมูล</span>
              </label>
              {isPharmacist ? (
                <select
                  value={selectedHospital}
                  onChange={(e) => handleHospitalChange(e.target.value)}
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-teal-500/30 max-w-xs sm:max-w-sm"
                >
                  {networkMatrix.rows.map((row) => {
                    const dot =
                      row.summary.tier === 'externally_evaluated'
                        ? '🟢'
                        : row.summary.tier === 'self_only'
                          ? '🟠'
                          : '🔴';
                    return (
                      <option key={row.hospitalId} value={row.hospitalName}>
                        {dot} {row.hospitalName}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 font-bold text-xs">
                  {userHospital}
                </div>
              )}
            </div>

            {selectedHospitalMeta?.responsible_pharmacist?.full_name && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  เภสัชกรผู้รับผิดชอบ
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{selectedHospitalMeta.responsible_pharmacist.full_name}</span>
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportNetworkExcel}
              disabled={exportingNetwork}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>
                {exportingNetwork
                  ? 'กำลังส่งออก...'
                  : 'ส่งออก Excel เครือข่าย (.xlsx)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => exportPart7HistoryToCsv(evaluations, selectedYear)}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Download className="w-4 h-4" />
              <span>CSV ประวัติ</span>
            </button>
          </div>
        </section>

        {/* Alert Banner when current hospital has not yet been externally evaluated */}
        {selectedYear === currentFY && hospitalStatus.tier !== 'externally_evaluated' && (
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
              hospitalStatus.tier === 'not_evaluated'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  hospitalStatus.tier === 'not_evaluated' ? 'text-rose-600' : 'text-amber-600'
                }`}
              />
              <div>
                <p className="font-bold text-sm">
                  {hospitalStatus.tier === 'not_evaluated'
                    ? `${selectedHospital} ยังไม่ได้รับการประเมินในปีงบประมาณปัจจุบัน (${selectedYear})`
                    : `${selectedHospital} ประเมินตนเองแล้ว (${hospitalStatus.selfCount} ครั้ง) — รอการประเมินโดยบุคคลภายนอก`}
                </p>
                <p className="opacity-85 mt-0.5">
                  {hospitalStatus.tier === 'not_evaluated'
                    ? 'กรุณาให้เจ้าหน้าที่ รพ.สต. บันทึกประเมินตนเอง 82 ข้อย่อย หรือให้เภสัชกร/ผู้นิเทศก์ลงบันทึกผลการตรวจประเมิน'
                    : 'สามารถพิมพ์แบบสรุปประเมินตนเองเตรียมรับนิเทศ และรอเภสัชกรผู้รับผิดชอบ/ผู้นิเทศก์บันทึกผลประเมินภายนอก'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                openNewEvaluation(
                  hospitalStatus.tier === 'self_only' && isPharmacist
                    ? 'external_evaluation'
                    : 'self_assessment'
                )
              }
              className={`px-4 py-2 rounded-xl text-white font-bold shrink-0 transition ${
                hospitalStatus.tier === 'not_evaluated'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {hospitalStatus.tier === 'self_only' && isPharmacist
                ? '+ บันทึกประเมินภายนอก'
                : '+ เริ่มประเมินปีงบนี้'}
            </button>
          </div>
        )}

        {/* 4 KPI Summary Cards for Selected Hospital */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>จำนวนครั้งที่ประเมิน (ปี {selectedYear})</span>
              <ClipboardCheck className="w-4 h-4 text-teal-600" />
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 mt-2">
              {hospitalStatus.totalCount} ครั้ง
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              ตนเอง {hospitalStatus.selfCount} ครั้ง • ภายนอก {hospitalStatus.externalCount} ครั้ง
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>คะแนนประเมินภายนอกล่าสุด</span>
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            {hospitalStatus.latestExternal ? (
              <>
                <div className="font-mono text-2xl font-bold text-emerald-800 mt-2">
                  {Number(hospitalStatus.latestExternal.total_score)}
                  <span className="text-xs font-normal text-slate-400"> / 82</span>
                </div>
                <div className="text-[11px] mt-1 flex items-center gap-1.5">
                  <span
                    className={`font-bold ${
                      hospitalStatus.latestExternal.pass_status === 'pass'
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {hospitalStatus.latestExternal.pass_status === 'pass'
                      ? '✓ ผ่านเกณฑ์'
                      : '✕ ไม่ผ่านเกณฑ์'}
                  </span>
                  <span className="text-slate-400">
                    ({formatThaiDate(hospitalStatus.latestExternal.evaluation_date)})
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="font-mono text-xl font-bold text-slate-400 mt-2">
                  ยังไม่มีผล
                </div>
                <div className="text-[11px] text-slate-400 mt-1">รอผู้ประเมินภายนอก</div>
              </>
            )}
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>คะแนนประเมินตนเองล่าสุด</span>
              <CheckCircle2 className="w-4 h-4 text-sky-600" />
            </div>
            {hospitalStatus.latestSelf ? (
              <>
                <div className="font-mono text-2xl font-bold text-sky-800 mt-2">
                  {Number(hospitalStatus.latestSelf.total_score)}
                  <span className="text-xs font-normal text-slate-400"> / 82</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {Number(hospitalStatus.latestSelf.score_percent)}% •{' '}
                  {formatThaiDate(hospitalStatus.latestSelf.evaluation_date)}
                </div>
              </>
            ) : (
              <>
                <div className="font-mono text-xl font-bold text-slate-400 mt-2">
                  ยังไม่ประเมิน
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  ให้ รพ.สต. ประเมินก่อนรับนิเทศ
                </div>
              </>
            )}
          </div>

          <Link
            href="/evidence"
            className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 hover:border-teal-500/40 shadow-2xs transition group block"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>หลักฐานประกอบ (/evidence)</span>
              <FolderGit2 className="w-4 h-4 text-teal-600" />
            </div>
            <div className="font-mono text-2xl font-bold text-teal-800 mt-2">
              {evidenceVerifiedCount}
              <span className="text-xs font-normal text-slate-400">
                {' '}
                / {evidenceDocs.length} ลิงก์ผ่าน
              </span>
            </div>
            <div className="text-[11px] text-teal-700 font-semibold mt-1 group-hover:underline">
              เปิดคลังหลักฐาน Google Drive →
            </div>
          </Link>
        </section>

        {/* Tabs Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold">
            {isPharmacist && (
              <button
                type="button"
                onClick={() => setActiveTab('network')}
                className={`px-4 py-2 rounded-xl flex items-center gap-1.5 transition ${
                  activeTab === 'network'
                    ? 'bg-white text-teal-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Network className="w-4 h-4 text-teal-600" />
                <span>ภาพรวมเครือข่าย ({networkMatrix.totalHospitals} แห่ง)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl flex items-center gap-1.5 transition ${
                activeTab === 'history'
                  ? 'bg-white text-teal-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4 text-teal-600" />
              <span>
                ประวัติหน่วยบริการ ({hospitalStatus.history.length} รอบ)
              </span>
            </button>
          </div>

          {activeTab === 'network' && isPharmacist && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              {[
                { id: 'all', label: `ทั้งหมด (${networkMatrix.totalHospitals})` },
                {
                  id: 'not_evaluated',
                  label: `🔴 ยังไม่ประเมิน (${networkMatrix.notEvaluatedCount})`,
                },
                {
                  id: 'self_only',
                  label: `🟠 รอประเมินภายนอก (${networkMatrix.selfOnlyCount})`,
                },
                {
                  id: 'externally_evaluated',
                  label: `🟢 ประเมินภายนอกแล้ว (${networkMatrix.externallyEvaluatedCount})`,
                },
                { id: 'failed', label: `ไม่ผ่าน <66 (${networkMatrix.failedCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setNetworkFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-full border transition ${
                    networkFilter === f.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1: Network Matrix (Pharmacist) */}
        {activeTab === 'network' && isPharmacist && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="p-3.5 text-left">หน่วยบริการ (รพ.สต. / รพ.)</th>
                    <th className="p-3.5 text-left">สถานะปีงบ {selectedYear}</th>
                    <th className="p-3.5 text-center">ประเมินตนเอง</th>
                    <th className="p-3.5 text-center">ประเมินภายนอก</th>
                    <th className="p-3.5 text-left">ล่าสุด (วันที่ / โดยใคร)</th>
                    <th className="p-3.5 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredNetworkRows.map((row) => {
                    const s = row.summary;
                    const latest = s.latestExternal || s.latestSelf;
                    return (
                      <tr key={row.hospitalId} className="hover:bg-slate-50/70">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900">{row.hospitalName}</div>
                          {row.responsiblePharmacistName && (
                            <div className="text-[11px] text-slate-500">
                              ผู้รับผิดชอบ: {row.responsiblePharmacistName}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5">
                          <EvaluationStatusBadge
                            tier={s.tier}
                            fiscalYear={selectedYear}
                            selfCount={s.selfCount}
                            externalCount={s.externalCount}
                            compact
                          />
                        </td>
                        <td className="p-3.5 text-center">
                          {s.latestSelf ? (
                            <div>
                              <span className="font-mono font-bold text-sky-800">
                                {Number(s.latestSelf.total_score)}/82
                              </span>
                              <span className="block text-[10px] text-slate-400">
                                {s.selfCount} ครั้ง
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {s.latestExternal ? (
                            <div>
                              <span
                                className={`font-mono font-bold ${
                                  s.latestExternal.pass_status === 'pass'
                                    ? 'text-emerald-700'
                                    : 'text-rose-700'
                                }`}
                              >
                                {Number(s.latestExternal.total_score)}/82
                              </span>
                              <span className="block text-[10px] text-slate-400">
                                {s.externalCount} ครั้ง •{' '}
                                {s.latestExternal.pass_status === 'pass'
                                  ? 'ผ่าน'
                                  : 'ไม่ผ่าน'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          {latest ? (
                            <div>
                              <div className="font-medium text-slate-800">
                                {formatThaiDate(latest.evaluation_date)}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {latest.evaluator_name} (
                                {EVALUATOR_ROLE_META[latest.evaluator_role]?.shortLabel})
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">ยังไม่มีประวัติ</span>
                          )}
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              handleHospitalChange(row.hospitalName);
                              setActiveTab('history');
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold"
                          >
                            ประวัติ
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openNewEvaluation('external_evaluation', row.hospitalName)
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold"
                          >
                            + ประเมิน
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 2: Selected Hospital Evaluation History */}
        {activeTab === 'history' && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-sm text-slate-900">
                  ประวัติการประเมินของ {selectedHospital} — ปีงบประมาณ {selectedYear}
                </h2>
                <p className="text-xs text-slate-500">
                  แสดงครบทุกรอบ (ประเมินตนเอง + บุคคลภายนอก) พร้อมวันที่ ผู้ประเมิน และผลคะแนนอัตโนมัติ
                </p>
              </div>
              <EvaluationStatusBadge
                tier={hospitalStatus.tier}
                fiscalYear={selectedYear}
                selfCount={hospitalStatus.selfCount}
                externalCount={hospitalStatus.externalCount}
              />
            </div>

            {hospitalStatus.history.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-bold text-sm text-slate-700">
                  ยังไม่มีประวัติการประเมินในปีงบประมาณ {selectedYear}
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  กดปุ่ม &ldquo;ประเมินตนเอง&rdquo; หรือ &ldquo;ประเมินโดยบุคคลภายนอก&rdquo;
                  เพื่อเริ่มให้คะแนนเกณฑ์ส่วนที่ 7 (82 ข้อย่อย)
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {hospitalStatus.history.map((rec) => {
                  const typeMeta = EVALUATION_TYPE_META[rec.evaluation_type];
                  const roleMeta = EVALUATOR_ROLE_META[rec.evaluator_role];
                  const isPass = rec.pass_status === 'pass';

                  return (
                    <div
                      key={rec.id}
                      className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white font-mono text-[11px] font-bold">
                            ครั้งที่ {rec.round_number}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${typeMeta.badgeClass}`}
                          >
                            {typeMeta.shortLabel}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isPass
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {isPass ? '✓ ผ่านเกณฑ์ (≥66)' : '✕ ไม่ผ่านเกณฑ์ (<66)'}
                          </span>
                          {rec.status === 'draft' && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold border border-slate-200">
                              ฉบับร่าง
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-700 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span>
                            <strong>วันที่:</strong> {formatThaiDate(rec.evaluation_date)}
                          </span>
                          <span>
                            <strong>ผู้ประเมิน:</strong> {rec.evaluator_name} (
                            {roleMeta?.shortLabel})
                          </span>
                          {rec.evaluator_organization && (
                            <span className="text-slate-500">
                              สังกัด: {rec.evaluator_organization}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-500">
                          เภสัชกรรม {Number(rec.pharmacy_score)}/64 • คบส.{' '}
                          {Number(rec.consumer_score)}/18 • ผ่าน {rec.pass_count} /
                          บางส่วน {rec.partial_count} / ไม่ผ่าน {rec.fail_count} / ยกเว้น{' '}
                          {rec.exempt_count}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="text-right mr-2">
                          <div className="font-mono text-xl font-bold text-slate-900">
                            {Number(rec.total_score)}
                            <span className="text-xs font-normal text-slate-400"> / 82</span>
                          </div>
                          <div className="text-[11px] font-semibold text-teal-700">
                            {Number(rec.score_percent)}%
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setViewingRecord(rec)}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>ดูผล 82 ข้อ</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePrintRecord(rec)}
                          className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-xs font-semibold text-teal-800 flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>พิมพ์ A4</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => exportPart7SingleToExcel(rec)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-800"
                          title="ส่งออก Excel รายรอบ 82 ข้อ"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        </button>

                        {canModifyRecord(rec) && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditEvaluation(rec)}
                              className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600"
                              title="แก้ไขผลประเมิน"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvaluation(rec)}
                              className="p-1.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600"
                              title="ลบรอบการประเมิน"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Form Modal */}
      <EvaluationFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        hospitalName={selectedHospital}
        fiscalYear={selectedYear}
        initialType={formInitialType}
        isPharmacist={isPharmacist}
        userFullName={userFullName}
        responsiblePharmacistName={selectedHospitalMeta?.responsible_pharmacist?.full_name}
        evidenceDocs={evidenceDocs}
        editingRecord={editingRecord}
        onSaved={(saved) => {
          const targetYear = saved?.fiscal_year ?? selectedYear;
          if (targetYear !== selectedYear) {
            setSelectedYear(targetYear);
          }
          reloadYearData(targetYear, selectedHospital);
        }}
      />

      {/* Detail Modal */}
      <EvaluationDetailModal
        evaluation={viewingRecord}
        comparePeer={
          viewingRecord
            ? viewingRecord.evaluation_type === 'external_evaluation'
              ? hospitalStatus.latestSelf
              : hospitalStatus.latestExternal
            : null
        }
        onClose={() => setViewingRecord(null)}
        onPrint={(rec) => {
          setViewingRecord(null);
          handlePrintRecord(rec);
        }}
      />

      {/* Official A4 Print Report */}
      <Part7EvaluationPrintReport
        evaluation={activePrintRecord}
        fiscalYearHistory={hospitalStatus.history}
        printedAt={printedAt}
      />
    </>
  );
}
