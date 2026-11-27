'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Edit2,
  FileText,
  Trash2,
  Calendar,
  Building2,
  Pill,
  Activity,
  ShieldAlert,
} from 'lucide-react';
import { HomeVisitRecord } from '@/lib/inhomesss/types';
import { calculateVisitRisk } from '@/lib/inhomesss/risk-engine';
import { formatThaiDateBE, generateThaiSoapNote } from '@/lib/inhomesss/soap-generator';
import { deleteHomeVisitAction } from '@/app/home-visit/actions';
import { LiveRiskSummaryBar } from './risk/RiskBadge';
import SoapPreviewModal from './soap/SoapPreviewModal';

interface HomeVisitDetailClientProps {
  visit: HomeVisitRecord;
}

export default function HomeVisitDetailClient({
  visit,
}: HomeVisitDetailClientProps) {
  const router = useRouter();
  const [soapOpen, setSoapOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const drps = visit.drps ?? [];
  const risk = useMemo(
    () => calculateVisitRisk({ ...visit.assessment_details, drps }),
    [visit.assessment_details, drps]
  );
  const soapText = useMemo(
    () => generateThaiSoapNote(visit.assessment_details, risk, drps),
    [visit.assessment_details, risk, drps]
  );

  const handleDelete = async () => {
    if (!confirm(`ยืนยันการลบข้อมูลเคส ${visit.case_code} ใช่หรือไม่?`)) return;
    setDeleting(true);
    const res = await deleteHomeVisitAction(visit.id);
    setDeleting(false);
    if (res.success) {
      router.push('/home-visit');
      router.refresh();
    } else {
      alert(res.error || 'ไม่สามารถลบข้อมูลได้');
    }
  };

  const d = visit.assessment_details;

  return (
    <div className="space-y-5">
      {/* Header Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-mono font-bold text-xl sm:text-2xl text-slate-900">
                {visit.case_code}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                เยี่ยมครั้งที่ {visit.visit_number}
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-1.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                วันที่เยี่ยม: {formatThaiDateBE(visit.visit_date)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                {visit.hospital_name}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSoapOpen(true)}
              className="btn-primary text-xs sm:text-sm px-4 py-2 flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>คัดลอก SOAP Note</span>
            </button>
            <Link
              href={`/home-visit/${visit.id}/edit`}
              className="btn-secondary text-xs sm:text-sm px-3.5 py-2 flex items-center gap-1.5"
            >
              <Edit2 className="w-4 h-4" />
              <span>แก้ไข</span>
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
              title="ลบรายการ"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <LiveRiskSummaryBar risk={risk} />
      </div>

      {/* Vitals & Medication Core Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-600" />
            <span>สัญญาณชีพ & การตรวจติดตาม (E)</span>
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">BP (mmHg)</span>
              <span className="font-bold text-slate-800 text-sm">
                {d.bp_systolic ?? '-'}/{d.bp_diastolic ?? '-'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">DTX (mg/dL)</span>
              <span className="font-bold text-slate-800 text-sm">
                {d.dtx ?? '-'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">SpO2 (%)</span>
              <span className="font-bold text-slate-800 text-sm">
                {d.spo2 ?? '-'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">Adherence</span>
              <span className="font-bold text-slate-800 text-sm">
                {d.adherence_percent ?? '-'}% ({d.adherence_level})
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>ความปลอดภัย & มูลค่ายาเหลือใช้ (M / S)</span>
          </h3>
          <div className="space-y-2 text-xs text-slate-700">
            <p>
              <strong>มูลค่ายาเหลือใช้:</strong>{' '}
              {visit.leftover_drug_value_thb.toLocaleString('th-TH')} บาท
            </p>
            <p>
              <strong>High-Alert Drugs (HAD):</strong>{' '}
              {visit.has_high_alert_drugs
                ? (d.high_alert_drug_names || []).join(', ') || 'มี'
                : 'ไม่มี'}
            </p>
            <p>
              <strong>ยาเสี่ยงหกล้ม (FRIDs):</strong>{' '}
              {visit.has_frids ? 'มี' : 'ไม่มี'}
            </p>
            <p>
              <strong>นัดติดตามเยี่ยมครั้งถัดไป:</strong>{' '}
              {formatThaiDateBE(visit.next_visit_date)}
            </p>
          </div>
        </div>
      </div>

      {/* DRPs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
          <Pill className="w-4 h-4 text-teal-600" />
          <span>รายการปัญหาการใช้ยา (DRP - PCNE v9.1) ({drps.length})</span>
        </h3>

        {drps.length === 0 ? (
          <p className="text-xs text-slate-500">ไม่พบรายการ DRP ในการเยี่ยมครั้งนี้</p>
        ) : (
          <div className="space-y-2.5">
            {drps.map((drp, i) => (
              <div
                key={drp.id || i}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5"
              >
                <div className="font-bold text-slate-900 text-sm">
                  {i + 1}. {drp.drug_name}
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono">
                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-semibold">
                    P: {drp.pcne_problem_code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                    C: {drp.pcne_cause_code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
                    I: {drp.pcne_intervention_code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                    O: {drp.pcne_outcome_code}
                  </span>
                </div>
                {drp.intervention_notes && (
                  <p className="text-slate-600">{drp.intervention_notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <SoapPreviewModal
        isOpen={soapOpen}
        onClose={() => setSoapOpen(false)}
        initialSoapText={soapText}
        visitId={visit.id}
        caseCode={visit.case_code}
      />
    </div>
  );
}
