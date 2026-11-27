'use client';

import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { RiskAssessmentResult } from '@/lib/inhomesss/types';
import { RISK_LEVEL_META } from '@/lib/inhomesss/constants';

interface RiskBadgeProps {
  level: RiskAssessmentResult['level'];
  score?: number;
  size?: 'sm' | 'md';
}

export function RiskBadge({ level, score, size = 'md' }: RiskBadgeProps) {
  const meta = RISK_LEVEL_META[level];
  const Icon =
    level === 'high'
      ? ShieldAlert
      : level === 'medium'
      ? AlertTriangle
      : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold border rounded-full ${meta.badgeClass} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-xs sm:text-sm'
      }`}
    >
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{meta.labelTh}</span>
      {score !== undefined && (
        <span className="opacity-80 font-mono text-[11px]">({score} คะแนน)</span>
      )}
    </span>
  );
}

interface LiveRiskSummaryBarProps {
  risk: RiskAssessmentResult;
}

export function LiveRiskSummaryBar({ risk }: LiveRiskSummaryBarProps) {
  const bgMap = {
    high: 'bg-rose-50 border-rose-200 text-rose-900',
    medium: 'bg-amber-50 border-amber-200 text-amber-900',
    low: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  };

  return (
    <div className={`rounded-2xl border p-4 space-y-2 transition-colors ${bgMap[risk.level]}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RiskBadge level={risk.level} score={risk.score} />
        <div className="flex items-center gap-1.5 text-xs font-medium opacity-90">
          <Clock className="w-3.5 h-3.5" />
          <span>แนะนำติดตามใน {risk.suggestedFollowUpDays} วัน</span>
        </div>
      </div>

      {risk.redFlags.length > 0 && (
        <div className="bg-white/80 rounded-xl p-3 border border-rose-200/80 space-y-1">
          <p className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>ตรวจพบ Red Flags เร่งด่วน ({risk.redFlags.length} รายการ):</span>
          </p>
          <ul className="list-disc list-inside text-xs text-rose-800 space-y-0.5">
            {risk.redFlags.map((flag, i) => (
              <li key={i}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      {risk.riskFactors.length > 0 && (
        <div className="text-xs opacity-85">
          <span className="font-semibold">ปัจจัยเสี่ยงสะสม: </span>
          <span>{risk.riskFactors.join(' • ')}</span>
        </div>
      )}
    </div>
  );
}
