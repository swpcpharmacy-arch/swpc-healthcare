'use client';

import React, { useState, useEffect } from 'react';
import { X, Pill, Save } from 'lucide-react';
import {
  PCNE_CAUSES,
  PCNE_INTERVENTIONS,
  PCNE_OUTCOMES,
  PCNE_PROBLEMS,
} from '@/lib/inhomesss/constants';
import { HomeVisitDrpInput } from '@/lib/inhomesss/types';

interface DrpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (drp: HomeVisitDrpInput) => void;
  initialDrp?: HomeVisitDrpInput | null;
}

export default function DrpModal({
  isOpen,
  onClose,
  onSave,
  initialDrp,
}: DrpModalProps) {
  const [drugName, setDrugName] = useState('');
  const [problemCode, setProblemCode] = useState<string>(PCNE_PROBLEMS[0].code);
  const [causeCode, setCauseCode] = useState<string>(PCNE_CAUSES[6].code);
  const [interventionCode, setInterventionCode] = useState<string>(
    PCNE_INTERVENTIONS[2].code
  );
  const [outcomeCode, setOutcomeCode] = useState<string>(PCNE_OUTCOMES[0].code);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialDrp) {
      setDrugName(initialDrp.drug_name);
      setProblemCode(initialDrp.pcne_problem_code);
      setCauseCode(initialDrp.pcne_cause_code);
      setInterventionCode(initialDrp.pcne_intervention_code);
      setOutcomeCode(initialDrp.pcne_outcome_code);
      setNotes(initialDrp.intervention_notes || '');
    } else {
      setDrugName('');
      setProblemCode(PCNE_PROBLEMS[0].code);
      setCauseCode(PCNE_CAUSES[6].code);
      setInterventionCode(PCNE_INTERVENTIONS[2].code);
      setOutcomeCode(PCNE_OUTCOMES[3].code);
      setNotes('');
    }
    setError('');
  }, [initialDrp, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drugName.trim()) {
      setError('กรุณาระบุชื่อยาที่พบปัญหา');
      return;
    }
    onSave({
      id: initialDrp?.id,
      drug_name: drugName.trim(),
      pcne_problem_code: problemCode,
      pcne_cause_code: causeCode,
      pcne_intervention_code: interventionCode,
      pcne_outcome_code: outcomeCode,
      intervention_notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        <div className="bg-gradient-to-r from-cyan-700 to-teal-700 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">
                {initialDrp ? 'แก้ไขรายการ DRP' : 'เพิ่มปัญหาการใช้ยา (DRP - PCNE v9.1)'}
              </h2>
              <p className="text-xs text-cyan-100">
                จำแนกปัญหา สาเหตุ การแก้ไข และผลลัพธ์ตามมาตรฐาน PCNE
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ชื่อยา / รายการยาที่พบปัญหา *
            </label>
            <input
              type="text"
              value={drugName}
              onChange={(e) => setDrugName(e.target.value)}
              placeholder="เช่น Warfarin 3 mg, Metformin 500 mg, ยาพ่น Budesonide"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Problem (P) — ลักษณะปัญหา
            </label>
            <select
              value={problemCode}
              onChange={(e) => setProblemCode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {PCNE_PROBLEMS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Cause (C) — สาเหตุของปัญหา
            </label>
            <select
              value={causeCode}
              onChange={(e) => setCauseCode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {PCNE_CAUSES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Intervention (I) — การดำเนินการแก้ไข
            </label>
            <select
              value={interventionCode}
              onChange={(e) => setInterventionCode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {PCNE_INTERVENTIONS.map((i) => (
                <option key={i.code} value={i.code}>
                  {i.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Outcome (O) — ผลลัพธ์การแก้ไข
            </label>
            <select
              value={outcomeCode}
              onChange={(e) => setOutcomeCode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {PCNE_OUTCOMES.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              รายละเอียดเพิ่มเติม / บันทึกการบริบาลทางเภสัชกรรม
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="ระบุรายละเอียดปัญหาและคำแนะนำที่ได้ให้แก่ผู้ป่วย/ผู้ดูแล (ห้ามระบุชื่อ-สกุลหรือ HN)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-sm px-4 py-2"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="btn-primary text-sm px-5 py-2 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>บันทึกรายการ DRP</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
