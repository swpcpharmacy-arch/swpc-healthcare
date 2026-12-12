'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { HospitalEvalBadgeTier } from '@/lib/part7/types';

interface EvaluationStatusBadgeProps {
  tier: HospitalEvalBadgeTier;
  fiscalYear: number;
  selfCount?: number;
  externalCount?: number;
  compact?: boolean;
  onDarkBg?: boolean;
}

export default function EvaluationStatusBadge({
  tier,
  fiscalYear,
  selfCount = 0,
  externalCount = 0,
  compact = false,
  onDarkBg = false,
}: EvaluationStatusBadgeProps) {
  if (tier === 'not_evaluated') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-display font-semibold border ${
          compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
        } ${
          onDarkBg
            ? 'bg-rose-500/20 text-rose-200 border-rose-400/50'
            : 'bg-rose-50 text-rose-700 border-rose-200'
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>
          {compact
            ? `ปีงบ ${fiscalYear} ยังไม่ประเมิน`
            : `ปีงบ ${fiscalYear} ยังไม่ได้รับการประเมิน`}
        </span>
      </span>
    );
  }

  if (tier === 'self_only') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-display font-semibold border ${
          compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
        } ${
          onDarkBg
            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
            : 'bg-amber-50 text-amber-800 border-amber-200'
        }`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>
          {compact
            ? `ประเมินตนเองแล้ว (${selfCount}) • รอภายนอก`
            : `ประเมินตนเองแล้ว (${selfCount} ครั้ง) • รอประเมินภายนอก`}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-display font-semibold border ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${
        onDarkBg
          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
      }`}
    >
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>
        {compact
          ? `ประเมินภายนอกแล้ว (${externalCount})`
          : `ประเมินภายนอกแล้ว (${externalCount} ครั้ง)`}
      </span>
    </span>
  );
}
