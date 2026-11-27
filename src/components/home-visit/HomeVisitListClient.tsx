'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  BarChart3,
  Calendar,
  Building2,
  ArrowRight,
  Pill,
  ShieldCheck,
} from 'lucide-react';
import { HomeVisitRecord, RiskLevel } from '@/lib/inhomesss/types';
import { formatThaiDateBE } from '@/lib/inhomesss/soap-generator';
import { RiskBadge } from './risk/RiskBadge';
import OfflineSyncBanner from './offline/OfflineSyncBanner';

interface HomeVisitListClientProps {
  initialVisits: HomeVisitRecord[];
}

export default function HomeVisitListClient({
  initialVisits,
}: HomeVisitListClientProps) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');

  const filtered = useMemo(() => {
    return initialVisits.filter((v) => {
      const matchesRisk = riskFilter === 'all' || v.risk_level === riskFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        v.case_code.toLowerCase().includes(q) ||
        v.hospital_name.toLowerCase().includes(q);
      return matchesRisk && matchesQuery;
    });
  }, [initialVisits, search, riskFilter]);

  const counts = useMemo(() => {
    return {
      all: initialVisits.length,
      high: initialVisits.filter((v) => v.risk_level === 'high').length,
      medium: initialVisits.filter((v) => v.risk_level === 'medium').length,
      low: initialVisits.filter((v) => v.risk_level === 'low').length,
    };
  }, [initialVisits]);

  return (
    <div className="space-y-5">
      <OfflineSyncBanner />

      {/* Top Action & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาด้วยรหัสเคส (Case Code) หรือหน่วยบริการ..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/home-visit/analytics"
            className="btn-secondary text-xs sm:text-sm px-4 py-2.5 flex items-center gap-1.5"
          >
            <BarChart3 className="w-4 h-4 text-teal-700" />
            <span>KPI & สถิติ</span>
          </Link>
          <Link
            href="/home-visit/new"
            className="btn-primary text-xs sm:text-sm px-4 py-2.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกเยี่ยมบ้านใหม่</span>
          </Link>
        </div>
      </div>

      {/* Risk Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `ทั้งหมด (${counts.all})` },
            { id: 'high', label: `เสี่ยงสูง (${counts.high})` },
            { id: 'medium', label: `ปานกลาง (${counts.medium})` },
            { id: 'low', label: `เสี่ยงต่ำ (${counts.low})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setRiskFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              riskFilter === tab.id
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Visit Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-teal-600 mx-auto opacity-75" />
          <p className="font-bold text-slate-800">ไม่พบข้อมูลการเยี่ยมบ้านที่ตรงกับเงื่อนไข</p>
          <p className="text-xs text-slate-500">
            เริ่มบันทึกการเยี่ยมบ้านใหม่ด้วยระบบ INHOMESSS (Zero-PII)
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((visit) => (
            <Link
              key={visit.id}
              href={`/home-visit/${visit.id}`}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:shadow-md hover:border-teal-300 transition flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-base text-slate-900">
                      {visit.case_code}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      (เยี่ยมครั้งที่ {visit.visit_number})
                    </span>
                  </div>
                  <RiskBadge level={visit.risk_level} score={visit.risk_score} size="sm" />
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    วันที่เยี่ยม: {formatThaiDateBE(visit.visit_date)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {visit.hospital_name}
                  </span>
                </div>

                {visit.red_flags && visit.red_flags.length > 0 && (
                  <p className="text-xs text-rose-700 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 line-clamp-1">
                    Red Flag: {visit.red_flags[0]}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Pill className="w-3.5 h-3.5 text-teal-600" />
                    DRP: {visit.drps?.length ?? 0}
                  </span>
                  {visit.leftover_drug_value_thb > 0 && (
                    <span>
                      ยาเหลือใช้: {visit.leftover_drug_value_thb.toLocaleString('th-TH')} บ.
                    </span>
                  )}
                </div>
                <span className="font-semibold text-teal-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  ดูรายละเอียด <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
