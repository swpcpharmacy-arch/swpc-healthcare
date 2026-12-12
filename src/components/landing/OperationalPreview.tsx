'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  MapPin,
  FileText,
  ChevronRight,
  Home,
  AlertCircle,
  Pill,
  ClipboardList,
  ShieldCheck,
  WifiOff,
  ArrowUpRight,
  FileCheck2,
} from 'lucide-react';

type TabId = 'me' | 'unsafe' | 'criteria' | 'homeVisit';

interface TabConfig {
  id: TabId;
  label: string;
  shortLabel: string;
  accentClass: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: TabConfig[] = [
  {
    id: 'me',
    label: 'เฝ้าระวังยา (ME)',
    shortLabel: 'ME',
    accentClass: 'bg-rose-500/20 border-rose-400/40',
    href: '/me',
    icon: AlertCircle,
  },
  {
    id: 'unsafe',
    label: 'คุ้มครองผู้บริโภค (คบส.)',
    shortLabel: 'คบส.',
    accentClass: 'bg-amber-500/20 border-amber-400/40',
    href: '/unsafe-products',
    icon: Pill,
  },
  {
    id: 'criteria',
    label: 'เกณฑ์ส่วนที่ 7',
    shortLabel: 'เกณฑ์ 7',
    accentClass: 'bg-emerald-500/20 border-emerald-400/40',
    href: '/criteria',
    icon: ClipboardList,
  },
  {
    id: 'homeVisit',
    label: 'เยี่ยมบ้าน (INHOMESSS)',
    shortLabel: 'เยี่ยมบ้าน',
    accentClass: 'bg-teal-500/20 border-teal-400/40',
    href: '/home-visit',
    icon: Home,
  },
];

const SEVERITY_LEVELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] as const;

const INHOMESSS_DIMS = [
  { letter: 'I', label: 'Immobility', active: true },
  { letter: 'N', label: 'Nutrition', active: false },
  { letter: 'H', label: 'Home Env.', active: true },
  { letter: 'O', label: 'Other People', active: false },
  { letter: 'M', label: 'Medication', active: true },
  { letter: 'E', label: 'Examination', active: false },
  { letter: 'S', label: 'Safety', active: true },
  { letter: 'S', label: 'Spiritual', active: false },
  { letter: 'S', label: 'Services', active: false },
];

export default function OperationalPreview() {
  const [activeTab, setActiveTab] = useState<TabId>('me');
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    me: null,
    unsafe: null,
    criteria: null,
    homeVisit: null,
  });
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeBtn = tabButtonRefs.current[activeTab];
    const container = tabListRef.current;
    if (!activeBtn || !container) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator]);

  const currentTabConfig = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="w-full bg-slate-950 text-slate-100 rounded-3xl border border-slate-800/90 shadow-elevated overflow-hidden">
      {/* Top Window Bar */}
      <div className="bg-slate-900/90 px-4 sm:px-6 py-3.5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center justify-between lg:justify-start gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500/80" />
            <span className="ml-2 text-xs font-medium text-slate-300 tracking-wide">
              SWPC Clinical Workspace
            </span>
          </div>
          <span className="font-mono text-[11px] text-teal-300/90 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-md">
            Live Preview
          </span>
        </div>

        {/* Sliding Tab Controls */}
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="ตัวอย่างการทำงานของโมดูล"
          className="relative grid grid-cols-4 sm:flex items-center gap-1 bg-slate-950/90 p-1 rounded-xl border border-slate-800 no-scrollbar overflow-x-auto max-w-full"
        >
          {/* Sliding Active Pill */}
          <div
            aria-hidden="true"
            className={`absolute top-1 bottom-1 rounded-lg border pointer-events-none transition-[transform,width,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${currentTabConfig.accentClass}`}
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
              opacity: indicator.ready ? 1 : 0,
            }}
          />

          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-display font-medium rounded-lg whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Preview Screen */}
      <div className="p-5 sm:p-7 min-h-[370px] flex flex-col justify-between bg-[radial-gradient(ellipse_at_top_right,rgba(15,118,110,0.12),transparent_55%)]">
        <div key={activeTab} className="t-panel-enter">
          {activeTab === 'me' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    NCC MERP A–I
                  </span>
                  <span className="text-xs text-slate-300">
                    จำแนกความคลาดเคลื่อนทางยาตามมาตรฐานสากล 4 ขั้นตอน
                  </span>
                </div>
                <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  พร้อมพิมพ์รายงาน A4
                </span>
              </div>

              <div className="bg-slate-900/75 rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                        C
                      </span>
                      <h4 className="text-sm sm:text-base font-display font-semibold text-white">
                        เกิดความคลาดเคลื่อนถึงผู้ป่วย แต่ไม่เกิดอันตราย (Error, No Harm)
                      </h4>
                    </div>
                    <p className="text-xs text-slate-300/90 leading-relaxed">
                      ขั้นตอน Dispensing: พบการจัดยาความดันโลหิตผิดความแรง (Amlodipine 5mg แทน 10mg) และทบทวนปรับระบบฉลากแจ้งเตือน LASA
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 shrink-0 self-start">
                    ข้อมูลจำลอง • หน่วยบริการปฐมภูมิ
                  </span>
                </div>

                {/* Severity Spectrum */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>ระดับความรุนแรง (Severity Index)</span>
                    <span className="font-mono text-amber-300">Level C Selected</span>
                  </div>
                  <div className="grid grid-cols-9 gap-1">
                    {SEVERITY_LEVELS.map((lvl) => {
                      const isSelected = lvl === 'C';
                      const isSevere = ['E', 'F', 'G', 'H', 'I'].includes(lvl);
                      return (
                        <div
                          key={lvl}
                          className={`py-1.5 rounded-md text-center font-mono text-xs font-semibold border transition-colors ${
                            isSelected
                              ? 'bg-amber-500/25 text-amber-200 border-amber-400/60'
                              : isSevere
                              ? 'bg-rose-950/40 text-rose-300/70 border-rose-900/50'
                              : 'bg-slate-950/70 text-slate-400 border-slate-800'
                          }`}
                        >
                          {lvl}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4 Process Steps */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">1. สั่งใช้ยา</div>
                    <div className="text-xs font-semibold text-slate-200 mt-0.5">ถูกต้อง</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">2. คัดลอกคำสั่ง</div>
                    <div className="text-xs font-semibold text-slate-200 mt-0.5">ถูกต้อง</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-center">
                    <div className="text-[10px] text-amber-200">3. จัด / จ่ายยา</div>
                    <div className="text-xs font-semibold text-amber-300 mt-0.5">จุดเกิดเหตุ</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">4. บริหารยา</div>
                    <div className="text-xs font-semibold text-emerald-400 mt-0.5">ดักจับแก้ไขแล้ว</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'unsafe' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    G-RDU Community
                  </span>
                  <span className="text-xs text-slate-300">
                    ตัดวงจรยาชุด สเตียรอยด์ และผลิตภัณฑ์สุขภาพอันตรายในชุมชน
                  </span>
                </div>
                <span className="text-xs text-teal-300 flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  รองรับพิกัด GPS + บีบอัดภาพหน้างาน
                </span>
              </div>

              <div className="bg-slate-900/75 rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        ยาชุดสมุนไพรลูกกลอน
                      </span>
                      <span className="text-xs text-amber-300 font-medium">
                        Test Kit พบผลบวกสเตียรอยด์ (Dexamethasone)
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-display font-semibold text-white">
                      เคสเฝ้าระวังร้านค้าชุมชน (ตัวอย่างจำลอง)
                    </h4>
                    <p className="text-xs text-slate-300/90 leading-relaxed">
                      บันทึกภาพถ่ายหน้างานพร้อมบีบอัดผ่าน HTML Canvas อัตโนมัติ ลดขนาดไฟล์กว่า 80% ก่อนจัดเก็บและส่งต่อเภสัชกรตรวจสอบ
                    </p>
                  </div>
                  <span className="text-[11px] text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30 shrink-0 self-start font-medium">
                    สถานะ: จัดการความเสี่ยง
                  </span>
                </div>

                {/* 4-Stage Risk Cycle */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[
                    { step: '1. รับแจ้งเหตุ', active: false, done: true },
                    { step: '2. สุ่มตรวจพื้นที่', active: false, done: true },
                    { step: '3. จัดการความเสี่ยง', active: true, done: false },
                    { step: '4. ชุมชนปลอดภัย', active: false, done: false },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className={`py-2.5 px-3 rounded-xl border text-center text-xs font-medium ${
                        item.active
                          ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                          : item.done
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-950/70 text-slate-400 border-slate-800'
                      }`}
                    >
                      {item.step}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'criteria' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Part 7 Standard
                  </span>
                  <span className="text-xs text-slate-300">
                    8 หมวดประเมิน รวม 82 คะแนน พร้อมคลังหลักฐาน Google Drive
                  </span>
                </div>
                <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
                  <FileText className="w-3.5 h-3.5" />
                  ตรวจทานรายข้อแบบ Zero Quota Bloat
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'หมวด 1: ระบบจัดการยาและคลังเวชภัณฑ์',
                    desc: 'ควบคุมอุณหภูมิตู้เย็น, ระบบ FEFO, ยาช่วยชีวิตฉุกเฉิน',
                    score: '16 / 16',
                    pct: '100%',
                  },
                  {
                    title: 'หมวด 2: การคัดเลือกและส่งมอบยาปลอดภัย',
                    desc: 'ป้องกันความคลาดเคลื่อนทางยา, ฉลากช่วย, LASA',
                    score: '16 / 16',
                    pct: '100%',
                  },
                  {
                    title: 'หมวด 3: การใช้ยาอย่างสมเหตุผล (RDU)',
                    desc: 'เกณฑ์การใช้ยาปฏิชีวนะในหวัด ท้องร่วง และ NCD',
                    score: '14 / 16',
                    pct: '88%',
                  },
                  {
                    title: 'หมวด 4: งานคุ้มครองผู้บริโภคด้านสุขภาพ',
                    desc: 'เฝ้าระวังร้านชำ อาหารปลอดภัย และพัฒนาศักยภาพ อสม.',
                    score: '18 / 18',
                    pct: '100%',
                  },
                ].map((cat) => (
                  <div
                    key={cat.title}
                    className="bg-slate-900/75 p-4 rounded-2xl border border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-display font-semibold text-slate-100">
                          {cat.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{cat.desc}</div>
                      </div>
                      <span className="text-xs font-mono font-bold text-teal-300 tabular-nums shrink-0">
                        {cat.score}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-400"
                        style={{ width: cat.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'homeVisit' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-teal-500/15 text-teal-300 border border-teal-500/30 whitespace-nowrap shrink-0">
                    INHOMESSS • Zero-PII
                  </span>
                  <span className="text-xs text-slate-300">
                    เยี่ยมบ้านเภสัชกรรม 9 มิติ มาตรฐาน PDPA + PCNE v9.1 DRP
                  </span>
                </div>
                <span className="text-xs text-teal-300 flex items-center gap-1.5 font-medium">
                  <WifiOff className="w-3.5 h-3.5" />
                  รองรับบันทึกแบบ Offline Sync
                </span>
              </div>

              <div className="bg-slate-900/75 rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-teal-300 bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 rounded-md">
                        HHC-2569-0042
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        High Risk (Score 78)
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        ไม่เก็บชื่อ-สกุล / เลขบัตร 13 หลัก
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-display font-semibold text-white">
                      พบปัญหาการใช้ยาซ้ำซ้อนและยาความเสี่ยงสูง (HAD) — นัดติดตามใน 14 วัน
                    </h4>
                    <p className="text-xs text-slate-300/90">
                      DRP (PCNE v9.1): P1.2 / C7.1 ปรับตารางจัดยาและสื่อสารผู้ดูแล • สร้าง SOAP Note สำเร็จรูปอัตโนมัติ
                    </p>
                  </div>
                  <div className="shrink-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-right">
                    <div className="text-[10px] text-slate-400">มูลค่ายาเหลือใช้ที่ช่วยประหยัด</div>
                    <div className="font-mono text-base font-bold text-emerald-400 tabular-nums">
                      ฿1,480
                    </div>
                  </div>
                </div>

                {/* 9-Dimension INHOMESSS Strip */}
                <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                  {INHOMESSS_DIMS.map((dim, idx) => (
                    <div
                      key={`${dim.letter}-${idx}`}
                      className={`p-2 rounded-lg border text-center ${
                        dim.active
                          ? 'bg-teal-500/15 border-teal-400/40 text-teal-200'
                          : 'bg-slate-950/70 border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold">{dim.letter}</div>
                      <div className="text-[9px] truncate mt-0.5">{dim.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Operational Footer Bar */}
        <div className="pt-5 mt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <FileCheck2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>ระบบจริงเชื่อมต่อฐานข้อมูล PostgreSQL พร้อม Row Level Security (RLS)</span>
          </div>
          <Link
            href={currentTabConfig.href}
            className="inline-flex items-center gap-1 text-teal-300 hover:text-teal-200 font-display font-medium transition-colors group"
          >
            <span>เปิดใช้งานโมดูลนี้</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
