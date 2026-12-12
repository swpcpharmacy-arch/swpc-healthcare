'use client';

import React from 'react';
import { PART7_SECTIONS } from '@/lib/data/part7RubricData';
import {
  EVALUATION_TYPE_META,
  EVALUATOR_ROLE_META,
  ITEM_STATUS_META,
  Part7EvaluationRecord,
} from '@/lib/part7/types';
import { formatThaiDate } from '@/lib/utils/fiscalYear';

interface Part7EvaluationPrintReportProps {
  evaluation: Part7EvaluationRecord | null;
  fiscalYearHistory: Part7EvaluationRecord[];
  printedAt: string;
}

export default function Part7EvaluationPrintReport({
  evaluation,
  fiscalYearHistory,
  printedAt,
}: Part7EvaluationPrintReportProps) {
  if (!evaluation) return null;

  const evalTypeLabel =
    EVALUATION_TYPE_META[evaluation.evaluation_type]?.label || evaluation.evaluation_type;
  const roleLabel =
    EVALUATOR_ROLE_META[evaluation.evaluator_role]?.label || evaluation.evaluator_role;
  const isPass = evaluation.pass_status === 'pass';

  return (
    <div className="print-only print-report-container hidden font-sans text-black bg-white p-4 leading-snug">
      {/* Official Header */}
      <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
        <h1 className="text-lg font-bold tracking-tight">
          แบบสรุปผลการประเมินเกณฑ์คุณภาพและมาตรฐานหน่วยบริการปฐมภูมิ (พ.ศ. 2568 – 2570)
        </h1>
        <h2 className="text-sm font-semibold mt-0.5 text-slate-800">
          ส่วนที่ 7 ด้านการจัดบริการเภสัชกรรมและงานคุ้มครองผู้บริโภคด้านสุขภาพ (คบส.) (คะแนนเต็ม 82 คะแนน)
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          เครือข่ายบริการสุขภาพอำเภอสวรรคโลก จังหวัดสุโขทัย
        </p>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-3 pt-2.5 border-t border-slate-300 text-xs text-left">
          <div>
            <strong>หน่วยบริการ:</strong> {evaluation.hospital_name}
          </div>
          <div>
            <strong>ปีงบประมาณ:</strong> พ.ศ. {evaluation.fiscal_year} (ครั้งที่ {evaluation.round_number})
          </div>
          <div>
            <strong>รูปแบบการประเมิน:</strong> {evalTypeLabel}
          </div>
          <div>
            <strong>วันที่ประเมิน:</strong> {formatThaiDate(evaluation.evaluation_date)}
          </div>
          <div>
            <strong>ผู้ประเมิน:</strong> {evaluation.evaluator_name} ({roleLabel})
          </div>
          <div>
            <strong>สังกัด / หน่วยงานผู้ประเมิน:</strong> {evaluation.evaluator_organization || '-'}
          </div>
        </div>
      </div>

      {/* Auto-Score Summary Box */}
      <div className="grid grid-cols-4 gap-2 mb-4 break-inside-avoid text-xs">
        <div className="border border-slate-400 p-2 rounded bg-slate-50">
          <div className="text-slate-600">1. บริการเภสัชกรรม &amp; RDU</div>
          <div className="text-base font-bold mt-0.5">
            {Number(evaluation.pharmacy_score)} <span className="text-xs font-normal">/ 64 คะแนน</span>
          </div>
        </div>
        <div className="border border-slate-400 p-2 rounded bg-slate-50">
          <div className="text-slate-600">2. งาน คบส. ในชุมชน</div>
          <div className="text-base font-bold mt-0.5">
            {Number(evaluation.consumer_score)} <span className="text-xs font-normal">/ 18 คะแนน</span>
          </div>
        </div>
        <div className="border border-slate-400 p-2 rounded bg-slate-50">
          <div className="text-slate-600">คะแนนรวมทั้งสิ้น</div>
          <div className="text-base font-bold mt-0.5">
            {Number(evaluation.total_score)} <span className="text-xs font-normal">/ 82 ({Number(evaluation.score_percent)}%)</span>
          </div>
        </div>
        <div
          className={`border p-2 rounded ${
            isPass
              ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
              : 'border-rose-700 bg-rose-50 text-rose-950'
          }`}
        >
          <div className="font-semibold">ผลการตัดสิน (เกณฑ์ ≥ 66)</div>
          <div className="text-sm font-bold mt-0.5">
            {isPass ? '✓ ผ่านเกณฑ์มาตรฐาน' : '✕ ไม่ผ่านเกณฑ์ (จัดทำแผนพัฒนา)'}
          </div>
        </div>
      </div>

      {/* Section Summary Table (10 Sections) */}
      <div className="mb-4 break-inside-avoid">
        <h3 className="text-xs font-bold mb-1.5 text-slate-900">
          สรุปคะแนนรายหัวข้อ (10 หมวดเกณฑ์ประเมิน)
        </h3>
        <table className="w-full text-[11px] border-collapse border border-slate-400">
          <thead>
            <tr className="bg-slate-200 text-slate-900">
              <th className="border border-slate-400 p-1 w-12 text-center">ข้อ</th>
              <th className="border border-slate-400 p-1 text-left">หัวข้อประเมิน</th>
              <th className="border border-slate-400 p-1 w-24 text-center">คะแนนที่ได้</th>
              <th className="border border-slate-400 p-1 w-20 text-center">คะแนนเต็ม</th>
              <th className="border border-slate-400 p-1 w-20 text-center">ร้อยละ</th>
            </tr>
          </thead>
          <tbody>
            {(evaluation.section_scores || []).map((sec) => (
              <tr key={sec.sectionId}>
                <td className="border border-slate-400 p-1 text-center font-semibold">{sec.code}</td>
                <td className="border border-slate-400 p-1">{sec.title}</td>
                <td className="border border-slate-400 p-1 text-center font-bold">{sec.earned}</td>
                <td className="border border-slate-400 p-1 text-center">{sec.max}</td>
                <td className="border border-slate-400 p-1 text-center">{sec.percent}%</td>
              </tr>
            ))}
            <tr className="bg-slate-100 font-bold">
              <td colSpan={2} className="border border-slate-400 p-1 text-right">
                รวมคะแนนส่วนที่ 7 ทั้งหมด
              </td>
              <td className="border border-slate-400 p-1 text-center">{Number(evaluation.total_score)}</td>
              <td className="border border-slate-400 p-1 text-center">82</td>
              <td className="border border-slate-400 p-1 text-center">{Number(evaluation.score_percent)}%</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Complete 82-Item Table */}
      <div className="mb-4">
        <h3 className="text-xs font-bold mb-1.5 text-slate-900">
          รายละเอียดผลการประเมินรายข้อย่อย (ครบ 82 ข้อ ตามคู่มือมาตรฐานฯ 2568–2570)
        </h3>
        <table className="w-full text-[10px] border-collapse border border-slate-400">
          <thead>
            <tr className="bg-slate-200 text-slate-900">
              <th className="border border-slate-400 p-1 w-14 text-center">รหัส</th>
              <th className="border border-slate-400 p-1 text-left">รายการประเมิน</th>
              <th className="border border-slate-400 p-1 w-20 text-center">ผลประเมิน</th>
              <th className="border border-slate-400 p-1 w-14 text-center">คะแนน</th>
              <th className="border border-slate-400 p-1 w-36 text-left">หมายเหตุ</th>
            </tr>
          </thead>
          <tbody>
            {PART7_SECTIONS.map((section) => (
              <React.Fragment key={section.id}>
                <tr className="bg-slate-100 font-bold">
                  <td colSpan={5} className="border border-slate-400 p-1 text-slate-900">
                    {section.code}. {section.title} ({section.maxScore} คะแนน)
                  </td>
                </tr>
                {section.items.map((item) => {
                  const entry = evaluation.item_scores?.[item.code];
                  const statusMeta = entry ? ITEM_STATUS_META[entry.status] : null;
                  return (
                    <tr key={item.code}>
                      <td className="border border-slate-400 p-1 text-center font-mono">
                        {item.code}
                      </td>
                      <td className="border border-slate-400 p-1">{item.title}</td>
                      <td className="border border-slate-400 p-1 text-center font-semibold">
                        {statusMeta ? statusMeta.printSymbol : '-'}
                      </td>
                      <td className="border border-slate-400 p-1 text-center font-bold">
                        {entry ? entry.score : 0}
                      </td>
                      <td className="border border-slate-400 p-1 text-slate-700">
                        {entry?.note || '-'}
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Fiscal Year Evaluation History Trail */}
      {fiscalYearHistory.length > 0 && (
        <div className="mb-4 break-inside-avoid">
          <h3 className="text-xs font-bold mb-1.5 text-slate-900">
            ประวัติการประเมินของหน่วยบริการในปีงบประมาณ {evaluation.fiscal_year} (ทั้งหมด {fiscalYearHistory.length} ครั้ง)
          </h3>
          <table className="w-full text-[10px] border-collapse border border-slate-400">
            <thead>
              <tr className="bg-slate-200">
                <th className="border border-slate-400 p-1 w-12 text-center">ครั้งที่</th>
                <th className="border border-slate-400 p-1 w-24 text-center">วันที่ประเมิน</th>
                <th className="border border-slate-400 p-1 w-28 text-center">รูปแบบ</th>
                <th className="border border-slate-400 p-1 text-left">ผู้ประเมิน / ตำแหน่ง</th>
                <th className="border border-slate-400 p-1 w-20 text-center">คะแนน (/82)</th>
                <th className="border border-slate-400 p-1 w-20 text-center">ผล</th>
              </tr>
            </thead>
            <tbody>
              {fiscalYearHistory.map((h) => (
                <tr key={h.id}>
                  <td className="border border-slate-400 p-1 text-center">{h.round_number}</td>
                  <td className="border border-slate-400 p-1 text-center">
                    {formatThaiDate(h.evaluation_date)}
                  </td>
                  <td className="border border-slate-400 p-1 text-center">
                    {EVALUATION_TYPE_META[h.evaluation_type]?.shortLabel}
                  </td>
                  <td className="border border-slate-400 p-1">
                    {h.evaluator_name} ({EVALUATOR_ROLE_META[h.evaluator_role]?.shortLabel})
                  </td>
                  <td className="border border-slate-400 p-1 text-center font-bold">
                    {Number(h.total_score)} ({Number(h.score_percent)}%)
                  </td>
                  <td className="border border-slate-400 p-1 text-center">
                    {h.pass_status === 'pass' ? 'ผ่าน' : 'ไม่ผ่าน'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Overall Notes & Improvement Plan */}
      {(evaluation.overall_notes || evaluation.improvement_plan) && (
        <div className="mb-5 p-2.5 border border-slate-400 rounded text-[11px] space-y-1.5 break-inside-avoid">
          {evaluation.overall_notes && (
            <div>
              <strong>ข้อเสนอแนะ / จุดชื่นชมและโอกาสพัฒนา:</strong> {evaluation.overall_notes}
            </div>
          )}
          {evaluation.improvement_plan && (
            <div>
              <strong>แผนพัฒนาปรับปรุงส่วนขาด:</strong> {evaluation.improvement_plan}
            </div>
          )}
        </div>
      )}

      {/* Dual Signature Section */}
      <div className="mt-6 pt-4 border-t border-slate-400 break-inside-avoid">
        <div className="grid grid-cols-2 gap-8 text-xs text-center">
          <div className="space-y-10">
            <p className="font-semibold">
              ลงชื่อ................................................................. ผู้รับการประเมิน
            </p>
            <div>
              <p>(.................................................................)</p>
              <p className="text-slate-600 mt-1">ผู้รับผิดชอบงานเภสัชกรรม / คบส. ({evaluation.hospital_name})</p>
              <p className="text-slate-500 mt-0.5">วันที่ ........ / .................... / พ.ศ. {evaluation.fiscal_year}</p>
            </div>
          </div>

          <div className="space-y-10">
            <p className="font-semibold">
              ลงชื่อ................................................................. ผู้ประเมิน / ผู้นิเทศก์
            </p>
            <div>
              <p>({evaluation.evaluator_name})</p>
              <p className="text-slate-600 mt-1">{roleLabel}</p>
              <p className="text-slate-500 mt-0.5">
                พิมพ์รายงานเมื่อ {printedAt}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
