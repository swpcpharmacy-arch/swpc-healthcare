import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  Coins,
  Pill,
  ShieldAlert,
  Users,
  Calendar,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_HOME_VISITS } from '@/lib/data/defaultHomeVisitsData';
import { HomeVisitRecord } from '@/lib/inhomesss/types';
import { formatThaiDateBE } from '@/lib/inhomesss/soap-generator';
import { RiskBadge } from '@/components/home-visit/risk/RiskBadge';

export const dynamic = 'force-dynamic';

export default async function HomeVisitAnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const isConfigured = supabaseUrl && !supabaseUrl.includes('your-project');

  if (isConfigured && !user) {
    redirect('/login');
  }

  let visits: HomeVisitRecord[] = DEFAULT_HOME_VISITS;

  if (isConfigured && user) {
    const { data, error } = await supabase
      .from('home_visits')
      .select('*, drps:home_visit_drps(*)')
      .order('visit_date', { ascending: false });

    if (!error && data) {
      visits = data as unknown as HomeVisitRecord[];
    }
  }

  const totalVisits = visits.length;
  const highRiskVisits = visits.filter((v) => v.risk_level === 'high');
  const totalLeftoverSaved = visits.reduce(
    (sum, v) => sum + (Number(v.leftover_drug_value_thb) || 0),
    0
  );

  const allDrps = visits.flatMap((v) => v.drps ?? []);
  const solvedDrps = allDrps.filter((d) => d.pcne_outcome_code === 'O1.1');
  const drpResolutionRate =
    allDrps.length > 0
      ? Math.round((solvedDrps.length / allDrps.length) * 100)
      : 0;

  // Group DRPs by PCNE Problem code
  const drpByProblem: Record<string, number> = {};
  allDrps.forEach((d) => {
    drpByProblem[d.pcne_problem_code] =
      (drpByProblem[d.pcne_problem_code] || 0) + 1;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/40">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <Link
            href="/home-visit"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-600 text-white">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg text-slate-800">
                KPI & ผลลัพธ์งานเยี่ยมบ้านเภสัชกรรม
              </h1>
              <p className="text-xs text-slate-500">
                สรุปสถิติการแก้ไข DRP มูลค่ายาเหลือใช้ และกลุ่มเสี่ยงสูงที่ต้องติดตาม
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>จำนวนการเยี่ยมบ้านทั้งหมด</span>
              <Users className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{totalVisits}</p>
            <p className="text-xs text-slate-400">ครั้ง (Zero-PII Cases)</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>อัตราแก้ไขปัญหา DRP สำเร็จ</span>
              <Pill className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-emerald-700">
              {drpResolutionRate}%
            </p>
            <p className="text-xs text-slate-400">
              แก้ไขสมบูรณ์ (O1.1): {solvedDrps.length}/{allDrps.length} รายการ
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>มูลค่ายาเหลือใช้ที่ค้นพบ/ประหยัด</span>
              <Coins className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-3xl font-bold text-amber-700">
              {totalLeftoverSaved.toLocaleString('th-TH')}
            </p>
            <p className="text-xs text-slate-400">บาท (Cost-Avoidance)</p>
          </div>

          <div className="bg-white rounded-2xl border border-rose-200 bg-rose-50/40 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-rose-700 text-xs font-semibold">
              <span>ผู้ป่วยความเสี่ยงสูง (High Risk)</span>
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-3xl font-bold text-rose-700">
              {highRiskVisits.length}
            </p>
            <p className="text-xs text-rose-600">ต้องติดตามภายใน 7-14 วัน</p>
          </div>
        </div>

        {/* DRP Breakdown + High Risk Follow-up Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <h2 className="font-bold text-base text-slate-800">
              การกระจายตัวของปัญหาการใช้ยา (PCNE Problem)
            </h2>
            {Object.keys(drpByProblem).length === 0 ? (
              <p className="text-xs text-slate-400">ยังไม่มีข้อมูล DRP</p>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(drpByProblem).map(([code, count]) => (
                  <div
                    key={code}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <span className="font-mono font-bold text-slate-800">
                      {code}
                    </span>
                    <span className="font-semibold text-teal-700">
                      {count} รายการ
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <h2 className="font-bold text-base text-slate-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>รายการกลุ่มเสี่ยงสูงที่ต้องติดตามเร่งด่วน</span>
            </h2>
            {highRiskVisits.length === 0 ? (
              <p className="text-xs text-slate-400">ไม่มีเคสความเสี่ยงสูงในขณะนี้</p>
            ) : (
              <div className="space-y-3">
                {highRiskVisits.map((v) => (
                  <Link
                    key={v.id}
                    href={`/home-visit/${v.id}`}
                    className="block p-3.5 rounded-xl bg-rose-50/50 border border-rose-200 hover:bg-rose-50 transition space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-sm text-slate-900">
                        {v.case_code}
                      </span>
                      <RiskBadge level={v.risk_level} score={v.risk_score} size="sm" />
                    </div>
                    <div className="text-xs text-slate-600 flex items-center gap-3">
                      <span>{v.hospital_name}</span>
                      <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        นัดติดตาม: {formatThaiDateBE(v.next_visit_date)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
