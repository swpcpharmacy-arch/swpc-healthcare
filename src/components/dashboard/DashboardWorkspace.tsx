'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  ClipboardCheck,
  AlertCircle,
  Pill,
  FolderGit2,
  Home,
  BarChart3,
  ArrowRight,
  Plus,
  ShieldAlert,
  User,
  Building2,
  ChevronDown,
  ChevronUp,
  BellRing,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import EvaluationStatusBadge from '@/components/evaluation/EvaluationStatusBadge';
import ModuleCardVisual, { ModuleVisualKey } from '@/components/dashboard/ModuleCardVisual';
import { HospitalEvalBadgeTier } from '@/lib/part7/types';

export interface DashboardStats {
  meTotal: number;
  meSevereCount: number;
  unsafeTotal: number;
  unsafeActiveCount: number;
  evidenceTotal: number;
  evidenceVerifiedCount: number;
  homeVisitTotal: number;
  homeVisitHighRiskCount: number;
  leftoverSavedThb: number;
  pendingUsersCount: number;
  currentFiscalYear: number;
  evalTier: HospitalEvalBadgeTier;
  evalSelfCount: number;
  evalExternalCount: number;
  evalLatestScore: number | null;
  evalLatestPassStatus: 'pass' | 'fail' | null;
  evalNetworkNotEvaluated: number;
  evalNetworkSelfOnly: number;
  evalNetworkExternalCount: number;
  evalNetworkTotalHospitals: number;
}

interface DashboardWorkspaceProps {
  fullName: string;
  email: string;
  hospitalName: string;
  role: string;
  isConfigured: boolean;
  stats: DashboardStats;
}

export default function DashboardWorkspace({
  fullName,
  email,
  hospitalName,
  role,
  isConfigured,
  stats,
}: DashboardWorkspaceProps) {
  const [accountExpanded, setAccountExpanded] = useState(false);
  const isPharmacist = role === 'pharmacist';

  const workspaceCards: Array<{
    href: string;
    visual: ModuleVisualKey;
    title: string;
    description: string;
    cta: string;
    icon: React.ComponentType<{ className?: string }>;
    visualBg: string;
    cardBorderHover: string;
    iconBg: string;
    titleHover: string;
    ctaColor: string;
    badge: string;
    badgeTone: string;
    subNote: string;
  }> = [
    {
      href: '/home-visit',
      visual: 'home-visit',
      title: 'เยี่ยมบ้านเภสัชกรรม (INHOMESSS)',
      description:
        'ประเมิน 9 มิติแบบ Zero-PII, ติดตาม DRP มาตรฐาน PCNE v9.1, ประเมินความเสี่ยง และสร้าง SOAP Note พร้อมใช้',
      cta: 'เปิดระบบเยี่ยมบ้าน',
      icon: Home,
      visualBg: 'bg-gradient-to-br from-teal-400 via-teal-500 to-emerald-600',
      cardBorderHover: 'hover:border-teal-400/80',
      iconBg: 'bg-teal-50 text-teal-700 border-teal-200/80',
      titleHover: 'group-hover:text-teal-700',
      ctaColor: 'text-teal-600',
      badge: `${stats.homeVisitTotal} เคส`,
      badgeTone:
        stats.homeVisitHighRiskCount > 0
          ? 'bg-rose-50 text-rose-700 border-rose-200/80'
          : 'bg-teal-50 text-teal-800 border-teal-200/80',
      subNote:
        stats.homeVisitHighRiskCount > 0
          ? `เสี่ยงสูง ${stats.homeVisitHighRiskCount} เคส`
          : 'รองรับ Offline Sync',
    },
    {
      href: '/me',
      visual: 'me',
      title: 'ระบบรายงานความคลาดเคลื่อนทางยา (ME)',
      description:
        'บันทึกอุบัติการณ์ระดับ A–I จำแนก 4 ขั้นตอน ดูสถิติแบบเรียลไทม์ และพิมพ์แบบรายงาน A4 มาตรฐาน',
      cta: 'จัดการรายงาน ME',
      icon: AlertCircle,
      visualBg: 'bg-gradient-to-br from-rose-400 via-rose-500 to-red-600',
      cardBorderHover: 'hover:border-rose-400/80',
      iconBg: 'bg-rose-50 text-rose-700 border-rose-200/80',
      titleHover: 'group-hover:text-rose-700',
      ctaColor: 'text-rose-600',
      badge: `${stats.meTotal} รายการ`,
      badgeTone:
        stats.meSevereCount > 0
          ? 'bg-rose-50 text-rose-700 border-rose-200/80'
          : 'bg-slate-100 text-slate-700 border-slate-200/80',
      subNote:
        stats.meSevereCount > 0
          ? `ระดับ E–I จำนวน ${stats.meSevereCount} เคส`
          : 'มาตรฐาน NCC MERP',
    },
    {
      href: '/unsafe-products',
      visual: 'unsafe-products',
      title: 'เฝ้าระวังผลิตภัณฑ์ไม่ปลอดภัย (คบส.)',
      description:
        'แจ้งยาชุด สเตียรอยด์ และผลิตภัณฑ์เสี่ยง บีบอัดภาพอัตโนมัติ ติดตาม 4 ขั้นตอน และสำรองหลักฐาน',
      cta: 'เข้าสู่ระบบเฝ้าระวัง',
      icon: Pill,
      visualBg: 'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500',
      cardBorderHover: 'hover:border-amber-400/80',
      iconBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
      titleHover: 'group-hover:text-amber-700',
      ctaColor: 'text-amber-600',
      badge: `${stats.unsafeActiveCount} กำลังติดตาม`,
      badgeTone:
        stats.unsafeActiveCount > 0
          ? 'bg-amber-50 text-amber-800 border-amber-200/80'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      subNote: `ทั้งหมด ${stats.unsafeTotal} รายการ`,
    },
    {
      href: '/evidence',
      visual: 'evidence',
      title: 'คลังเอกสารหลักฐานนิเทศงาน',
      description:
        'Checklist ตรวจหลักฐานส่วนที่ 7 เชื่อมโยง Google Drive แยกรายหน่วยบริการ และพิมพ์สรุป A4',
      cta: 'จัดการหลักฐานนิเทศ',
      icon: FolderGit2,
      visualBg: 'bg-gradient-to-br from-sky-400 via-sky-500 to-blue-600',
      cardBorderHover: 'hover:border-sky-400/80',
      iconBg: 'bg-sky-50 text-sky-700 border-sky-200/80',
      titleHover: 'group-hover:text-sky-700',
      ctaColor: 'text-sky-600',
      badge: `${stats.evidenceVerifiedCount} ผ่านแล้ว`,
      badgeTone: 'bg-sky-50 text-sky-800 border-sky-200/80',
      subNote: `บันทึกแล้ว ${stats.evidenceTotal} รายการ`,
    },
    {
      href: '/evaluation',
      visual: 'evaluation',
      title: `ประเมินเกณฑ์ส่วนที่ 7 (ปีงบ ${stats.currentFiscalYear})`,
      description:
        'แบบประเมิน 82 ข้อย่อย (64+18) ทั้งประเมินตนเองและบุคคลภายนอก คำนวณคะแนนอัตโนมัติ พร้อมพิมพ์หลักฐาน A4',
      cta: 'เข้าสู่ระบบประเมิน 82 ข้อ',
      icon: ClipboardCheck,
      visualBg: 'bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600',
      cardBorderHover: 'hover:border-violet-400/80',
      iconBg: 'bg-violet-50 text-violet-700 border-violet-200/80',
      titleHover: 'group-hover:text-violet-700',
      ctaColor: 'text-violet-600',
      badge: isPharmacist
        ? `${stats.evalNetworkExternalCount}/${stats.evalNetworkTotalHospitals} แห่งประเมินแล้ว`
        : stats.evalLatestScore !== null
          ? `${stats.evalLatestScore}/82 คะแนน`
          : `ปีงบ ${stats.currentFiscalYear} ยังไม่ประเมิน`,
      badgeTone: isPharmacist
        ? stats.evalNetworkNotEvaluated > 0
          ? 'bg-rose-50 text-rose-700 border-rose-200/80'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
        : stats.evalTier === 'not_evaluated'
          ? 'bg-rose-50 text-rose-700 border-rose-200/80'
          : stats.evalTier === 'self_only'
            ? 'bg-amber-50 text-amber-800 border-amber-200/80'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      subNote: isPharmacist
        ? `รอประเมิน ${stats.evalNetworkNotEvaluated} • รอภายนอก ${stats.evalNetworkSelfOnly}`
        : stats.evalTier === 'not_evaluated'
          ? 'กรุณาบันทึกประเมินปีงบปัจจุบัน'
          : stats.evalLatestPassStatus === 'pass'
            ? 'ผ่านเกณฑ์มาตรฐาน (≥66/82)'
            : 'ต้องจัดทำแผนพัฒนา (<66/82)',
    },
    {
      href: '/criteria',
      visual: 'criteria',
      title: 'เกณฑ์การประเมินส่วนที่ 7 (คู่มือ)',
      description:
        'คลังองค์ความรู้บริการเภสัชกรรม (64 คะแนน) และงานคุ้มครองผู้บริโภค (18 คะแนน) รวม 82 คะแนน',
      cta: 'เปิดคู่มือเกณฑ์ประเมิน',
      icon: ClipboardList,
      visualBg: 'bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600',
      cardBorderHover: 'hover:border-emerald-400/80',
      iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      titleHover: 'group-hover:text-emerald-700',
      ctaColor: 'text-emerald-600',
      badge: '82 คะแนนเต็ม',
      badgeTone: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
      subNote: '8 หมวดมาตรฐาน',
    },
    {
      href: '/home-visit/analytics',
      visual: 'analytics',
      title: 'KPI & ผลลัพธ์งานเยี่ยมบ้าน',
      description:
        'ติดตามอัตราการแก้ไข DRP มูลค่ายาเหลือใช้ที่ช่วยประหยัด และรายชื่อเคสกลุ่มเสี่ยงสูงที่ต้องติดตามต่อ',
      cta: 'ดูแดชบอร์ด KPI',
      icon: BarChart3,
      visualBg: 'bg-gradient-to-br from-indigo-500 via-indigo-600 to-blue-700',
      cardBorderHover: 'hover:border-indigo-400/80',
      iconBg: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      titleHover: 'group-hover:text-indigo-700',
      ctaColor: 'text-indigo-600',
      badge: `฿${stats.leftoverSavedThb.toLocaleString('th-TH')}`,
      badgeTone: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
      subNote: 'มูลค่ายาที่ช่วยประหยัด',
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Compact Executive Command Bar */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 sm:p-7 border border-slate-800 shadow-card">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(14,165,233,0.12),transparent_50%)] pointer-events-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold tracking-tight text-white">
                สวัสดี, {fullName}
              </h1>
              {isPharmacist && stats.pendingUsersCount > 0 && (
                <a
                  href="#admin-panel"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-display font-medium transition-colors"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>รออนุมัติผู้ใช้ {stats.pendingUsersCount} คน</span>
                </a>
              )}
              <Link href="/evaluation" className="inline-flex">
                {isPharmacist && stats.evalNetworkTotalHospitals > 0 ? (
                  stats.evalNetworkNotEvaluated > 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 text-xs font-display font-medium transition-colors">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>
                        ปีงบ {stats.currentFiscalYear} ยังไม่ประเมิน {stats.evalNetworkNotEvaluated}/
                        {stats.evalNetworkTotalHospitals} แห่ง
                      </span>
                    </span>
                  ) : (
                    <EvaluationStatusBadge
                      tier={
                        stats.evalNetworkSelfOnly > 0 ? 'self_only' : 'externally_evaluated'
                      }
                      fiscalYear={stats.currentFiscalYear}
                      selfCount={stats.evalNetworkSelfOnly}
                      externalCount={stats.evalNetworkExternalCount}
                      onDarkBg
                    />
                  )
                ) : (
                  <EvaluationStatusBadge
                    tier={stats.evalTier}
                    fiscalYear={stats.currentFiscalYear}
                    selfCount={stats.evalSelfCount}
                    externalCount={stats.evalExternalCount}
                    onDarkBg
                  />
                )}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-400" />
                <span>{hospitalName}</span>
              </span>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <span className="text-teal-200/90">
                {isPharmacist
                  ? 'เภสัชกรผู้ดูแลเครือข่าย (สิทธิ์จัดการระบบและตรวจประเมิน)'
                  : 'เจ้าหน้าที่หน่วยบริการ (สิทธิ์รายงาน บันทึกเยี่ยมบ้าน และแนบหลักฐาน)'}
              </span>
            </div>
          </div>

          {/* Direct Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/home-visit/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-display font-semibold shadow-subtle active:scale-[0.985] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <Plus className="w-4 h-4" />
              <span>บันทึกเยี่ยมบ้านใหม่</span>
            </Link>
            <Link
              href="/me"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-xs sm:text-sm font-display font-medium active:scale-[0.985] transition-all"
            >
              <AlertCircle className="w-3.5 h-3.5 text-rose-300" />
              <span>รายงาน ME</span>
            </Link>
            <Link
              href="/unsafe-products"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-xs sm:text-sm font-display font-medium active:scale-[0.985] transition-all"
            >
              <Pill className="w-3.5 h-3.5 text-amber-300" />
              <span>แจ้ง คบส.</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Preview Mode Notice if Supabase keys are not configured */}
      {!isConfigured && (
        <div className="p-4 bg-amber-50 border border-amber-200/90 rounded-2xl flex items-start gap-3 text-amber-900 text-sm shadow-subtle">
          <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-display font-semibold">
              ขณะนี้ระบบกำลังแสดงผลในโหมดตัวอย่าง (Preview Mode)
            </p>
            <p className="text-xs text-amber-800/90 mt-0.5 leading-relaxed">
              เมื่อตั้งค่า <code className="font-mono bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code>{' '}
              และ <code className="font-mono bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> ใน{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">.env.local</code> ตัวเลข KPI จะเชื่อมต่อข้อมูลจริงโดยอัตโนมัติ
            </p>
          </div>
        </div>
      )}

      {/* Live Operational KPI Strip (4 Bento Cards) */}
      <section aria-label="ภาพรวมสถานะงาน" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <Link
          href="/me"
          className="surface-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between text-xs font-display font-medium text-slate-500">
            <span>รายงานอุบัติการณ์ ME</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {stats.meTotal.toLocaleString('th-TH')}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
              {stats.meSevereCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-rose-700 font-medium">
                  <AlertTriangle className="w-3 h-3" />
                  ระดับ E–I: {stats.meSevereCount} เคส
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  ไม่พบอุบัติการณ์ระดับ E–I
                </span>
              )}
            </div>
          </div>
        </Link>

        <Link
          href="/unsafe-products"
          className="surface-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between text-xs font-display font-medium text-slate-500">
            <span>คบส. กำลังดำเนินการ</span>
            <Pill className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {stats.unsafeActiveCount.toLocaleString('th-TH')}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
              จากรายงานเฝ้าระวังทั้งหมด {stats.unsafeTotal.toLocaleString('th-TH')} รายการ
            </div>
          </div>
        </Link>

        <Link
          href="/evidence"
          className="surface-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between text-xs font-display font-medium text-slate-500">
            <span>หลักฐานที่ตรวจผ่านแล้ว</span>
            <FolderGit2 className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-teal-800 tabular-nums">
              {stats.evidenceVerifiedCount.toLocaleString('th-TH')}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
              ส่งลิงก์ในระบบแล้ว {stats.evidenceTotal.toLocaleString('th-TH')} รายการ
            </div>
          </div>
        </Link>

        <Link
          href="/home-visit"
          className="surface-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between text-xs font-display font-medium text-slate-500">
            <span>เยี่ยมบ้าน INHOMESSS</span>
            <Home className="w-4 h-4 text-teal-700" />
          </div>
          <div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {stats.homeVisitTotal.toLocaleString('th-TH')}
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-[11px] tabular-nums">
              {stats.homeVisitHighRiskCount > 0 ? (
                <span className="text-rose-700 font-medium">
                  กลุ่มเสี่ยงสูง {stats.homeVisitHighRiskCount} เคส
                </span>
              ) : (
                <span className="text-teal-700 font-medium">Zero-PII Cases</span>
              )}
              {stats.leftoverSavedThb > 0 && (
                <span className="text-slate-400">
                  • ฿{stats.leftoverSavedThb.toLocaleString('th-TH')}
                </span>
              )}
            </div>
          </div>
        </Link>
      </section>

      {/* Balanced 6-Tile Workspace Grid (3x2 on Desktop, 2x3 on Tablet) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 tracking-tight">
              พื้นที่ปฏิบัติงานหลัก
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              เลือกโมดูลที่ต้องการบันทึกข้อมูล ตรวจสอบหลักฐาน หรือออกรายงานมาตรฐาน A4
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {workspaceCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className={`bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-elevated hover:-translate-y-1 active:translate-y-0 active:scale-[0.99] overflow-hidden flex flex-col group cursor-pointer transition-[transform,box-shadow,border-color] duration-200 ease-out ${card.cardBorderHover}`}
              >
                {/* Dimensional Colored Illustration Header */}
                <div className={`relative h-40 sm:h-44 overflow-hidden ${card.visualBg}`}>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.22),transparent_60%)] pointer-events-none"
                  />
                  <div className="relative w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                    <ModuleCardVisual variant={card.visual} />
                  </div>
                </div>

                {/* Clean White Content Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 bg-white">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${card.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border tabular-nums ${card.badgeTone}`}
                      >
                        {card.badge}
                      </span>
                    </div>

                    <div>
                      <h3
                        className={`font-display font-bold text-base sm:text-lg text-slate-900 transition-colors leading-snug ${card.titleHover}`}
                      >
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed mt-1.5">
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[11px] text-slate-400 font-medium truncate">
                      {card.subNote}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-display font-semibold shrink-0 ${card.ctaColor}`}
                    >
                      <span>{card.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-150" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Compact Collapsible Account Info Strip */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setAccountExpanded((prev) => !prev)}
          aria-expanded={accountExpanded}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70 flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-slate-900">
                ข้อมูลบัญชีผู้ใช้งาน
              </div>
              <div className="text-xs text-slate-500 truncate">
                {email} • {hospitalName}
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-display font-medium text-slate-500 shrink-0">
            <span>{accountExpanded ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}</span>
            {accountExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {accountExpanded && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs t-panel-enter">
            <div className="p-3.5 bg-[#F7FAF9] rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block mb-1">ชื่อ - สกุล</span>
              <span className="font-display font-semibold text-slate-900 text-sm">{fullName}</span>
            </div>
            <div className="p-3.5 bg-[#F7FAF9] rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block mb-1">อีเมล</span>
              <span className="font-mono font-medium text-slate-900 text-xs break-all">{email}</span>
            </div>
            <div className="p-3.5 bg-[#F7FAF9] rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block mb-1">หน่วยบริการที่สังกัด</span>
              <span className="font-display font-semibold text-slate-900 text-sm">{hospitalName}</span>
            </div>
            <div className="p-3.5 bg-[#F7FAF9] rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block mb-1">บทบาท (Role)</span>
              <span className="font-display font-semibold text-slate-900 text-sm">
                {isPharmacist ? 'เภสัชกร / คบส. อำเภอ' : 'เจ้าหน้าที่ รพ.สต.'}
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
