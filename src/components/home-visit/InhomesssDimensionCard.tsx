'use client';

import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface InhomesssDimensionCardProps {
  letter: string;
  title: string;
  subtitle: string;
  isOpen: boolean;
  onToggle: () => void;
  badgeText?: string;
  highlight?: boolean;
  children: React.ReactNode;
}

export function InhomesssDimensionCard({
  letter,
  title,
  subtitle,
  isOpen,
  onToggle,
  badgeText,
  highlight = false,
  children,
}: InhomesssDimensionCardProps) {
  return (
    <section
      className={`rounded-2xl border transition-all overflow-hidden bg-white shadow-sm ${
        highlight
          ? 'border-teal-300 ring-1 ring-teal-500/20'
          : 'border-slate-200/90'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl font-bold text-base flex items-center justify-center shrink-0 ${
              highlight
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-teal-50 text-teal-700 border border-teal-200'
            }`}
          >
            {letter}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-sm sm:text-base text-slate-800 truncate">
                {title}
              </h3>
              {badgeText && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                  {badgeText}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          </div>
        </div>
        <div className="p-1.5 rounded-lg text-slate-400 shrink-0">
          {isOpen ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </button>

      {isOpen && (
        <div className="px-4 pb-5 pt-2 sm:px-5 border-t border-slate-100 space-y-4">
          {children}
        </div>
      )}
    </section>
  );
}

interface ChipGroupProps {
  options: readonly { id: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}

export function MultiChipGroup({ options, selected, onChange }: ChipGroupProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((item) => item !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => toggle(opt.id)}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border transition active:scale-[0.98] text-left ${
              active
                ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface SingleChipGroupProps<T extends string> {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}

export function SingleChipGroup<T extends string>({
  options,
  value,
  onChange,
}: SingleChipGroupProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border transition active:scale-[0.98] text-left ${
              active
                ? 'bg-cyan-700 text-white border-cyan-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
