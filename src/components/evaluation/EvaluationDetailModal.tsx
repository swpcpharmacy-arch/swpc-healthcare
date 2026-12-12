'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Printer,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { PART7_SECTIONS } from '@/lib/data/part7RubricData';
import {
  EVALUATION_TYPE_META,
  EVALUATOR_ROLE_META,
  ITEM_STATUS_META,
  Part7EvaluationRecord,
} from '@/lib/part7/types';
import { formatThaiDate } from '@/lib/utils/fiscalYear';
import { exportPart7SingleToExcel } from '@/lib/export/part7Export';

interface EvaluationDetailModalProps {
  evaluation: Part7EvaluationRecord | null;
  comparePeer?: Part7EvaluationRecord | null; // Latest self or external to compare side-by-side
  onClose: () => void;
  onPrint: (evaluation: Part7EvaluationRecord) => void;
}

export default function EvaluationDetailModal({
  evaluation,
  comparePeer,
  onClose,
  onPrint,
}: EvaluationDetailModalProps) {
  const [exporting, setExporting] = useState(false);

  if (!evaluation) return null;

  const isPass = evaluation.pass_status === 'pass';
  const typeMeta = EVALUATION_TYPE_META[evaluation.evaluation_type];
  const roleMeta = EVALUATOR_ROLE_META[evaluation.evaluator_role];

  const handleExportSingle = async () => {
    setExporting(true);
    try {
      await exportPart7SingleToExcel(evaluation);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
                ปีงบประมาณ {evaluation.fiscal_year} • ครั้งที่ {evaluation.round_number}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  isPass ? 'bg-emerald-500/25 text-emerald-200' : 'bg-rose-500/25 text-rose-200'
                }`}
              >
                {isPass ? 'ผ่านเกณฑ์ (≥66)' : 'ไม่ผ่านเกณฑ์ (<66)'}
              </span>
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg mt-1">
              {evaluation.hospital_name}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {typeMeta?.label} • วันที่ {formatThaiDate(evaluation.evaluation_date)} • ผู้ประเมิน:{' '}
              {evaluation.evaluator_name} ({roleMeta?.shortLabel})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 text-white transition"
            aria-label="ปิดรายละเอียด"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/60">
          {/* Score Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
              <div className="text-slate-500">คะแนนรวมส่วนที่ 7</div>
              <div className="font-mono text-2xl font-bold text-slate-900 mt-1">
                {Number(evaluation.total_score)}{' '}
                <span className="text-xs font-normal text-slate-400">/ 82</span>
              </div>
              <div className="text-[11px] text-teal-700 font-semibold">
                {Number(evaluation.score_percent)}%
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
              <div className="text-slate-500">1. บริการเภสัชกรรม</div>
              <div className="font-mono text-2xl font-bold text-teal-800 mt-1">
                {Number(evaluation.pharmacy_score)}{' '}
                <span className="text-xs font-normal text-slate-400">/ 64</span>
              </div>
              <div className="text-[11px] text-slate-500">4 หมวดหลัก</div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
              <div className="text-slate-500">2. งาน คบส. ชุมชน</div>
              <div className="font-mono text-2xl font-bold text-sky-800 mt-1">
                {Number(evaluation.consumer_score)}{' '}
                <span className="text-xs font-normal text-slate-400">/ 18</span>
              </div>
              <div className="text-[11px] text-slate-500">6 ประเด็นหลัก</div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
              <div className="text-slate-500">สรุปรายข้อ (82 ข้อ)</div>
              <div className="mt-1.5 space-y-0.5 text-[11px] font-medium">
                <div className="text-emerald-700">
                  ✓ ผ่าน: {evaluation.pass_count} | ◎ ยกเว้น: {evaluation.exempt_count}
                </div>
                <div className="text-amber-700">
                  ◐ บางส่วน: {evaluation.partial_count} |{' '}
                  <span className="text-rose-700">✕ ไม่ผ่าน: {evaluation.fail_count}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 10-Section Summary & Optional Self vs External Comparison */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ArrowLeftRight className="w-4 h-4 text-teal-600" />
                <span>
                  สรุปคะแนนรายหมวด (10 หมวด)
                  {comparePeer &&
                    ` เทียบกับ${EVALUATION_TYPE_META[comparePeer.evaluation_type]?.shortLabel} (ครั้งที่ ${comparePeer.round_number})`}
                </span>
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="p-2.5 text-center w-12">ข้อ</th>
                    <th className="p-2.5 text-left">หัวข้อเกณฑ์</th>
                    <th className="p-2.5 text-center w-24">คะแนนเต็ม</th>
                    <th className="p-2.5 text-center w-24">รอบนี้</th>
                    {comparePeer && (
                      <th className="p-2.5 text-center w-28">
                        {EVALUATION_TYPE_META[comparePeer.evaluation_type]?.shortLabel}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(evaluation.section_scores || []).map((sec) => {
                    const peerSec = comparePeer?.section_scores?.find(
                      (p) => p.sectionId === sec.sectionId
                    );
                    return (
                      <tr key={sec.sectionId} className="hover:bg-slate-50">
                        <td className="p-2.5 text-center font-mono font-bold text-slate-600">
                          {sec.code}
                        </td>
                        <td className="p-2.5 font-medium text-slate-900">{sec.title}</td>
                        <td className="p-2.5 text-center text-slate-500">{sec.max}</td>
                        <td className="p-2.5 text-center font-bold text-teal-800">
                          {sec.earned} ({sec.percent}%)
                        </td>
                        {comparePeer && (
                          <td className="p-2.5 text-center text-slate-700">
                            {peerSec ? `${peerSec.earned} (${peerSec.percent}%)` : '-'}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Overall Notes / Improvement Plan */}
          {(evaluation.overall_notes || evaluation.improvement_plan) && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              {evaluation.overall_notes && (
                <div>
                  <span className="font-bold text-slate-800">ข้อเสนอแนะ: </span>
                  <span className="text-slate-700">{evaluation.overall_notes}</span>
                </div>
              )}
              {evaluation.improvement_plan && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                  <span className="font-bold">แผนพัฒนาปรับปรุง: </span>
                  <span>{evaluation.improvement_plan}</span>
                </div>
              )}
            </div>
          )}

          {/* 82-Item Detail List */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-800">
              รายละเอียดครบทั้ง 82 ข้อย่อย
            </div>
            <div className="divide-y divide-slate-100">
              {PART7_SECTIONS.map((sec) => (
                <div key={sec.id}>
                  <div className="px-4 py-2 bg-slate-100/80 text-xs font-bold text-slate-800">
                    {sec.code}. {sec.title} ({sec.maxScore} คะแนน)
                  </div>
                  <div className="divide-y divide-slate-100">
                    {sec.items.map((item) => {
                      const entry = evaluation.item_scores?.[item.code];
                      const meta = entry ? ITEM_STATUS_META[entry.status] : null;
                      return (
                        <div
                          key={item.code}
                          className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div>
                              <span className="font-mono font-bold text-slate-600 mr-2">
                                {item.code}
                              </span>
                              <span className="text-slate-900">{item.title}</span>
                            </div>
                            {entry?.note && (
                              <p className="text-[11px] text-slate-500 italic">
                                หมายเหตุ: {entry.note}
                              </p>
                            )}
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-bold shrink-0 border ${
                              meta
                                ? meta.activeClass
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {meta ? meta.printSymbol : 'ยังไม่ตอบ'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {isPass ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>
              เกณฑ์ตัดสินคู่มือ 2568–2570: ผ่าน ≥ 66/82 คะแนน (ร้อยละ 80)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportSingle}
              disabled={exporting}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{exporting ? 'กำลังส่งออก...' : 'ส่งออก Excel (82 ข้อ)'}</span>
            </button>

            <button
              type="button"
              onClick={() => onPrint(evaluation)}
              className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์หลักฐาน A4</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
