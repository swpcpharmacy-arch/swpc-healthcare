'use client';

import React, { useState, useEffect } from 'react';
import { X, Copy, Check, FileText, ShieldCheck } from 'lucide-react';
import { logHomeVisitAuditAction } from '@/app/home-visit/actions';

interface SoapPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSoapText: string;
  visitId?: string;
  caseCode: string;
}

export default function SoapPreviewModal({
  isOpen,
  onClose,
  initialSoapText,
  visitId,
  caseCode,
}: SoapPreviewModalProps) {
  const [soapText, setSoapText] = useState(initialSoapText);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSoapText(initialSoapText);
  }, [initialSoapText, isOpen]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(soapText);
      setCopied(true);
      if (visitId) {
        await logHomeVisitAuditAction('EXPORT_SOAP', 'home_visits', visitId, {
          case_code: caseCode,
        });
      }
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy
      const textarea = document.createElement('textarea');
      textarea.value = soapText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="soap-modal-title"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-700 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 id="soap-modal-title" className="font-bold text-base sm:text-lg">
                Thai SOAP Note (HOSxP Ready)
              </h2>
              <p className="text-xs text-teal-100 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Zero-PII Plain Text — ตรวจสอบ/แก้ไขก่อนคัดลอกได้</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/20 transition"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Editable Textarea */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3">
          <textarea
            value={soapText}
            onChange={(e) => setSoapText(e.target.value)}
            rows={14}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-mono text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
          />

          {copied && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>คัดลอกลง Clipboard เรียบร้อย พร้อมวางใน HOSxP</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary text-sm px-4 py-2.5"
          >
            ปิด
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-primary text-sm px-5 py-2.5 flex items-center gap-2"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก SOAP Note'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
