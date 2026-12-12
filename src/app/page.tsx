import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Activity,
  ClipboardList,
  AlertCircle,
  ArrowRight,
  LogIn,
  UserPlus,
  FileSpreadsheet,
  CheckCircle2,
  Printer,
  Building2,
  ChevronRight,
  Pill,
  Home,
  Lock,
  WifiOff,
  FileText,
} from 'lucide-react';
import OperationalPreview from '@/components/landing/OperationalPreview';
import ScrollReveal from '@/components/ui/ScrollReveal';

const INHOMESSS_LETTERS = ['I', 'N', 'H', 'O', 'M', 'E', 'S', 'S', 'S'];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF9] text-slate-900 overflow-x-clip">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-[#F7FAF9]/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-xl p-1 shrink-0"
          >
            <div className="bg-teal-700 text-white p-2 rounded-xl shadow-subtle group-hover:bg-teal-800 transition-colors duration-150 shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight block tracking-tight whitespace-nowrap">
                SWPC<span className="hidden sm:inline"> Healthcare</span>
              </span>
              <span className="hidden sm:block text-[11px] text-slate-500 -mt-0.5 whitespace-nowrap">
                Primary Care Pharmacy &amp; Consumer Protection
              </span>
            </div>
          </Link>

          <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-1 text-sm font-display shrink-0">
            <a
              href="#preview"
              className="px-3 py-2 rounded-lg text-slate-600 hover:text-teal-800 hover:bg-teal-50/70 transition-colors whitespace-nowrap"
            >
              ตัวอย่างระบบ
            </a>
            <a
              href="#modules"
              className="px-3 py-2 rounded-lg text-slate-600 hover:text-teal-800 hover:bg-teal-50/70 transition-colors whitespace-nowrap"
            >
              6 โมดูลหลัก
            </a>
            <a
              href="#standards"
              className="px-3 py-2 rounded-lg text-slate-600 hover:text-teal-800 hover:bg-teal-50/70 transition-colors whitespace-nowrap"
            >
              มาตรฐาน A4
            </a>
            <Link
              href="/criteria"
              className="px-3 py-2 rounded-lg text-slate-600 hover:text-teal-800 hover:bg-teal-50/70 transition-colors whitespace-nowrap"
            >
              เกณฑ์ 82 คะแนน
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-medium text-slate-700 hover:text-teal-800 px-2.5 sm:px-3 py-2 rounded-xl hover:bg-white border border-transparent hover:border-slate-200/80 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
              <span>เข้าสู่ระบบ</span>
            </Link>
            <Link
              href="/register"
              className="btn-primary text-xs sm:text-sm !py-2 !px-3 sm:!px-4 gap-1.5 whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
              <span className="hidden sm:inline">ลงทะเบียนบุคลากร</span>
              <span className="sm:hidden">ลงทะเบียน</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="relative clinical-grid-bg border-b border-slate-200/80 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(15,118,110,0.09),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(2,132,199,0.06),transparent_50%)] pointer-events-none"
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Core Message & Actions */}
              <div className="lg:col-span-7 min-w-0 space-y-6">
                <h1
                  className="t-reveal-up text-[28px] sm:text-5xl font-display font-bold text-slate-900 tracking-[-0.02em] leading-[1.2] sm:leading-[1.15]"
                  style={{ animationDelay: '0ms' }}
                >
                  ระบบสารสนเทศงานเภสัชกรรมปฐมภูมิ{' '}
                  <span className="text-teal-700">และคุ้มครองผู้บริโภค</span>{' '}
                  ที่ออกแบบเพื่อหน้างานจริง
                </h1>

                <p
                  className="t-reveal-up text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl"
                  style={{ animationDelay: '80ms' }}
                >
                  ศูนย์รวมการปฏิบัติงานด้านยาและคุ้มครองผู้บริโภคระดับเครือข่ายสุขภาพ ครอบคลุมการประเมินเกณฑ์ส่วนที่ 7,
                  เฝ้าระวังความคลาดเคลื่อนทางยา (ME), ตัดวงจรผลิตภัณฑ์ไม่ปลอดภัย, ตรวจหลักฐานนิเทศ
                  และเยี่ยมบ้านเภสัชกรรม INHOMESSS แบบ Zero-PII
                </p>

                <div
                  className="t-reveal-up flex flex-wrap items-center gap-3 pt-1"
                  style={{ animationDelay: '150ms' }}
                >
                  <Link href="/login" className="btn-primary text-sm gap-2 px-6 py-3 group">
                    <span>เข้าสู่ระบบสำหรับบุคลากร</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link href="/criteria" className="btn-secondary text-sm gap-2 px-5 py-3">
                    <ClipboardList className="w-4 h-4 text-teal-700" />
                    <span>เปิดดูเกณฑ์ส่วนที่ 7 (82 คะแนน)</span>
                  </Link>
                </div>

                <div
                  className="t-reveal-up pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500"
                  style={{ animationDelay: '220ms' }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-teal-700" />
                    <span>Zero-PII &amp; PDPA Compliant</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Printer className="w-4 h-4 text-teal-700" />
                    <span>พิมพ์รายงาน A4 มาตรฐานราชการ</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <WifiOff className="w-4 h-4 text-teal-700" />
                    <span>รองรับเยี่ยมบ้านแบบ Offline Sync</span>
                  </span>
                </div>
              </div>

              {/* Right Column: Clinical System Architecture Card */}
              <div
                className="lg:col-span-5 min-w-0 t-reveal-up"
                style={{ animationDelay: '160ms' }}
              >
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-7 space-y-5">
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-slate-900">
                        สถาปัตยกรรม 6 โมดูลครบวงจร
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        เชื่อมโยงการทำงานระหว่างหน่วยบริการปฐมภูมิและเภสัชกรเครือข่าย
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      พร้อมใช้งาน
                    </span>
                  </div>

                  {/* Clinical Spec Matrix */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#F7FAF9] border border-slate-200/80 p-3.5">
                      <div className="font-mono text-2xl font-bold text-teal-800 tabular-nums">82</div>
                      <div className="text-xs font-medium text-slate-700 mt-1">คะแนนเกณฑ์ส่วนที่ 7</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">เภสัชกรรม 64 + คบส. 18</div>
                    </div>
                    <div className="rounded-2xl bg-[#F7FAF9] border border-slate-200/80 p-3.5">
                      <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">A–I</div>
                      <div className="text-xs font-medium text-slate-700 mt-1">ระดับเฝ้าระวัง ME</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">มาตรฐาน NCC MERP 4 ขั้น</div>
                    </div>
                    <div className="rounded-2xl bg-[#F7FAF9] border border-slate-200/80 p-3.5">
                      <div className="font-mono text-2xl font-bold text-teal-800 tabular-nums">9 มิติ</div>
                      <div className="text-xs font-medium text-slate-700 mt-1">เยี่ยมบ้าน INHOMESSS</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">PCNE v9.1 + SOAP Note</div>
                    </div>
                    <div className="rounded-2xl bg-[#F7FAF9] border border-slate-200/80 p-3.5">
                      <div className="font-mono text-2xl font-bold text-amber-700 tabular-nums">4 ขั้น</div>
                      <div className="text-xs font-medium text-slate-700 mt-1">วงจรจัดการ คบส.</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">ยาชุด สเตียรอยด์ ร้านชำ</div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-display font-semibold text-white">
                          Hospital Isolation &amp; RLS
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          คัดกรองสิทธิ์ 3 ระดับ แยกข้อมูลรายหน่วยบริการ
                        </div>
                      </div>
                    </div>
                    <Link
                      href="/dashboard"
                      className="text-xs font-display font-medium text-teal-300 hover:text-teal-200 inline-flex items-center gap-1 shrink-0"
                    >
                      <span>แดชบอร์ด</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Operational Showcase */}
        <section id="preview" className="py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto space-y-8">
            <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight">
                  ทดลองดูหน้าจอปฏิบัติงานจริงทั้ง 4 ด้านหลัก
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  คลิกสลับแท็บด้านล่างเพื่อดูโครงสร้างการบันทึกข้อมูล การประเมินความเสี่ยง และผลลัพธ์รายงานของแต่ละโมดูล
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={80}>
              <OperationalPreview />
            </ScrollReveal>
          </div>
        </section>

        {/* 6 Core Modules Asymmetric Bento Grid */}
        <section id="modules" className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-t border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto space-y-10">
            <ScrollReveal className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight">
                6 โมดูลหลัก ออกแบบเพื่อบุคลากรสาธารณสุขหน้างาน
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                ครอบคลุมตั้งแต่งานคลินิกเยี่ยมบ้าน งานความปลอดภัยด้านยา งานคุ้มครองผู้บริโภค ไปจนถึงการตรวจประเมินมาตรฐานส่วนที่ 7
              </p>
            </ScrollReveal>

            {/* 12-Column Asymmetric Bento Layout: 7+5, 5+7, 6+6 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Row 1 Left (7 cols): Featured Home Visit INHOMESSS */}
              <ScrollReveal className="lg:col-span-7">
                <Link
                  href="/home-visit"
                  className="h-full surface-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group bg-gradient-to-br from-white via-white to-teal-50/50"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-subtle">
                        <Home className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-teal-800 bg-teal-100/80 border border-teal-200 px-2.5 py-1 rounded-full">
                        Zero-PII • PDPA
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-display font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                        เยี่ยมบ้านเภสัชกรรม (INHOMESSS)
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        ประเมินผู้ป่วยที่บ้านครบ 9 มิติแบบไม่เก็บข้อมูลระบุตัวตน พร้อมระบบติดตามปัญหาการใช้ยา (DRP) ตามมาตรฐาน PCNE v9.1,
                        คำนวณระดับความเสี่ยงอัตโนมัติ, สร้าง SOAP Note และบันทึกข้อมูลขณะไม่มีอินเทอร์เน็ตได้
                      </p>
                    </div>

                    {/* Visual Signature: 9-Letter INHOMESSS Strip */}
                    <div className="grid grid-cols-9 gap-1.5 pt-1">
                      {INHOMESSS_LETTERS.map((letter, idx) => (
                        <div
                          key={`${letter}-${idx}`}
                          className="h-8 rounded-lg bg-white border border-teal-200/80 text-teal-800 font-mono text-xs font-bold flex items-center justify-center shadow-subtle"
                        >
                          {letter}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-display font-semibold text-teal-700">
                    <span>เข้าสู่ระบบเยี่ยมบ้านและ KPI Analytics</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </ScrollReveal>

              {/* Row 1 Right (5 cols): Medication Errors */}
              <ScrollReveal className="lg:col-span-5" delayMs={60}>
                <Link
                  href="/me"
                  className="h-full surface-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200/80 flex items-center justify-center">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-medium text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                        NCC MERP A–I
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
                        เฝ้าระวังความคลาดเคลื่อนทางยา (ME)
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        บันทึกและวิเคราะห์อุบัติการณ์ระดับ A ถึง I จำแนกครบ 4 ขั้นตอน (สั่งใช้, คัดลอก, จัดจ่าย, บริหารยา)
                        พร้อมสรุปสถิติและพิมพ์แบบฟอร์ม A4 ทันที
                      </p>
                    </div>

                    {/* Visual Signature: Compact Severity Strip */}
                    <div className="flex items-center gap-1 pt-1">
                      {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((lvl) => (
                        <span
                          key={lvl}
                          className={`flex-1 py-1 text-center rounded font-mono text-[10px] font-semibold ${
                            ['E', 'F', 'G', 'H', 'I'].includes(lvl)
                              ? 'bg-rose-100/80 text-rose-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {lvl}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-display font-semibold text-teal-700">
                    <span>เข้าระบบรายงาน ME</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </ScrollReveal>

              {/* Row 2 Left (5 cols): Unsafe Products */}
              <ScrollReveal className="lg:col-span-5">
                <Link
                  href="/unsafe-products"
                  className="h-full surface-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 flex items-center justify-center">
                        <Pill className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-medium text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full">
                        G-RDU / คบส.
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                        เฝ้าระวังผลิตภัณฑ์ไม่ปลอดภัย
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        ติดตามยาชุด สเตียรอยด์ อาหารปลอมปน และเครื่องสำอางอันตราย บีบอัดภาพหน้างานฝั่ง Client อัตโนมัติ
                        เก็บพิกัดร้านชำ และส่งออก ZIP สำรองหลักฐานได้
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">1. รับแจ้ง</span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">2. สุ่มตรวจ</span>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80 font-medium">
                        3. จัดการความเสี่ยง
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                        4. ปลอดภัย
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-display font-semibold text-teal-700">
                    <span>เข้าระบบเฝ้าระวังผลิตภัณฑ์</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </ScrollReveal>

              {/* Row 2 Right (7 cols): Evidence Inspection */}
              <ScrollReveal className="lg:col-span-7" delayMs={60}>
                <Link
                  href="/evidence"
                  className="h-full surface-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200/80 flex items-center justify-center">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-medium text-sky-800 bg-sky-50 px-2.5 py-1 rounded-full">
                        Google Drive Workflow
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 group-hover:text-sky-800 transition-colors">
                        ส่งและตรวจหลักฐานประเมิน (Zero Quota Bloat)
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        เชื่อมโยงโฟลเดอร์ Google Drive แยกรายหน่วยบริการและปีงบประมาณ ครบทั้ง 8 หมวดเกณฑ์ส่วนที่ 7
                        เภสัชกรสามารถสลับตรวจรายหน่วย ให้ข้อเสนอแนะรายข้อ และพิมพ์รายงานสรุปตรวจราชการ A4 ได้ทันที
                      </p>
                    </div>

                    {/* Visual Signature: Review Lifecycle Pipeline */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                      <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-600">
                        <span className="font-mono font-semibold block text-slate-800">Draft</span>
                        ร่างรายการหลักฐาน
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200/80 text-sky-800">
                        <span className="font-mono font-semibold block">Submitted</span>
                        ส่งลิงก์ให้ตรวจ
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200/80 text-amber-800">
                        <span className="font-mono font-semibold block">Revision</span>
                        ข้อเสนอแนะแก้ไข
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-800">
                        <span className="font-mono font-semibold block">Verified</span>
                        ผ่านการตรวจรับรอง
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-display font-semibold text-teal-700">
                    <span>เข้าระบบคลังหลักฐานนิเทศ</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </ScrollReveal>

              {/* Row 3 Left (6 cols): Part 7 Criteria */}
              <ScrollReveal className="lg:col-span-6">
                <Link
                  href="/criteria"
                  className="h-full surface-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center">
                        <ClipboardList className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                        82 คะแนนเต็ม
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                        เกณฑ์มาตรฐานงานเภสัชกรรมส่วนที่ 7
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        คลังองค์ความรู้และแนวทางปฏิบัติมาตรฐาน 8 หมวด แบ่งเป็นด้านการจัดบริการเภสัชกรรม (64 คะแนน)
                        และงานคุ้มครองผู้บริโภคด้านสุขภาพ (18 คะแนน) ที่เภสัชกรอัปเดตได้ตลอดเวลา
                      </p>
                    </div>

                    {/* Score Split Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[11px] font-medium text-slate-600 tabular-nums">
                        <span>บริการเภสัชกรรม (64 คะแนน)</span>
                        <span>งาน คบส. (18 คะแนน)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden flex gap-0.5">
                        <div className="h-full bg-teal-600 rounded-l-full" style={{ width: '78%' }} />
                        <div className="h-full bg-emerald-500 rounded-r-full" style={{ width: '22%' }} />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-display font-semibold text-teal-700">
                    <span>ดูรายละเอียดเกณฑ์ทั้ง 8 หมวด</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </ScrollReveal>

              {/* Row 3 Right (6 cols): Network Governance & RBAC */}
              <ScrollReveal className="lg:col-span-6" delayMs={60}>
                <Link
                  href="/dashboard"
                  className="h-full surface-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 border border-slate-200/80 flex items-center justify-center">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">
                        3-Tier RBAC + RLS
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                        บริหารจัดการสิทธิ์และศูนย์ปฏิบัติการหน้าหลัก
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        ระบบคัดกรองอนุมัติผู้ใช้งาน 3 ระดับ (รออนุมัติ, เจ้าหน้าที่หน่วยบริการ, เภสัชกรผู้ดูแล),
                        กำหนดเภสัชกรผู้รับผิดชอบ, รีเซ็ตรหัสผ่านผ่าน Admin RPC และแดชบอร์ดภาพรวมแบบเรียลไทม์
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-600">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80">
                        อนุมัติผู้ใช้รายบุคคล
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80">
                        Hospital Isolation
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80">
                        Live Operational KPIs
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-display font-semibold text-teal-700">
                    <span>เข้าสู่หน้าหลักปฏิบัติงาน (Dashboard)</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Official A4 Print & Clinical Security Showcase */}
        <section id="standards" className="py-16 sm:py-20 px-4 sm:px-6">
          <ScrollReveal className="max-w-6xl mx-auto bg-slate-900 text-slate-100 rounded-3xl p-7 sm:p-11 border border-slate-800 shadow-elevated overflow-hidden">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white leading-snug">
                  พิมพ์รายงาน A4 มาตรฐานราชการไทย <br className="hidden sm:inline" />
                  พร้อมมาตรการคุ้มครองข้อมูลสุขภาพ
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  ทุกรายงานสำคัญออกแบบด้วย Pure CSS Print Layout ขนาดกระดาษ A4 แนวตั้ง ซ่อนเมนูหน้าจออัตโนมัติเมื่อสั่งพิมพ์
                  พร้อมแยกตารางและบล็อกลายเซ็นไม่ให้ขาดกลางหน้า เพื่อใช้ประกอบการตรวจราชการและการประชุม กวป. ได้ทันที
                </p>

                <ul className="space-y-3 pt-1 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Zero-PII Architecture:</strong> งานเยี่ยมบ้านใช้รหัสเคสจำลอง ไม่เก็บชื่อ-สกุล หรือเลขบัตรประชาชนบนคลาวด์
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Row Level Security (RLS):</strong> ป้องกันการเข้าถึงข้ามหน่วยงานด้วยระดับสิทธิ์ในฐานข้อมูล PostgreSQL
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">รายงาน A4 ครบทุกงาน:</strong> รองรับรายงาน ME, เฝ้าระวังผลิตภัณฑ์อันตราย, สรุปผลตรวจหลักฐาน และ SOAP Note
                    </span>
                  </li>
                </ul>
              </div>

              {/* Miniature A4 Official Document Preview */}
              <div className="lg:col-span-5">
                <div className="bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-elevated border border-slate-200/80 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-teal-700" />
                      <span className="font-display font-bold text-xs text-slate-900">
                        แบบสรุปรายงานมาตรฐาน A4
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      210 × 297 mm
                    </span>
                  </div>

                  {/* Simulated Official Document Lines */}
                  <div className="space-y-2.5">
                    <div className="h-2.5 w-2/3 bg-slate-800/85 rounded-sm mx-auto" />
                    <div className="h-2 w-1/2 bg-slate-300 rounded-sm mx-auto" />
                  </div>

                  <div className="border border-slate-200 rounded-lg overflow-hidden text-[10px]">
                    <div className="grid grid-cols-4 bg-slate-100 font-semibold text-slate-700 px-2.5 py-1.5 border-b border-slate-200">
                      <span className="col-span-2">รายการประเมิน / อุบัติการณ์</span>
                      <span>สถานะ</span>
                      <span className="text-right">คะแนน</span>
                    </div>
                    <div className="divide-y divide-slate-100 px-2.5">
                      <div className="grid grid-cols-4 py-1.5 text-slate-600">
                        <span className="col-span-2">ระบบจัดการยาและคลัง</span>
                        <span className="text-emerald-700 font-medium">ผ่านเกณฑ์</span>
                        <span className="text-right font-mono tabular-nums">16/16</span>
                      </div>
                      <div className="grid grid-cols-4 py-1.5 text-slate-600">
                        <span className="col-span-2">การใช้ยาสมเหตุผล (RDU)</span>
                        <span className="text-emerald-700 font-medium">ผ่านเกณฑ์</span>
                        <span className="text-right font-mono tabular-nums">16/16</span>
                      </div>
                      <div className="grid grid-cols-4 py-1.5 text-slate-600">
                        <span className="col-span-2">งานคุ้มครองผู้บริโภค</span>
                        <span className="text-emerald-700 font-medium">ผ่านเกณฑ์</span>
                        <span className="text-right font-mono tabular-nums">18/18</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-end justify-between text-[10px] text-slate-400">
                    <div>
                      <div className="w-24 border-b border-dashed border-slate-300 mb-1" />
                      <span>ผู้จัดทำรายงาน</span>
                    </div>
                    <div className="text-right">
                      <div className="w-24 border-b border-dashed border-slate-300 mb-1 ml-auto" />
                      <span>เภสัชกรผู้ตรวจสอบ</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Focused Closing Call to Action */}
        <section className="py-12 sm:py-16 px-4 sm:px-6 bg-white border-t border-slate-200/80">
          <ScrollReveal className="max-w-4xl mx-auto text-center space-y-5">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight">
              พร้อมเริ่มใช้งานระบบงานเภสัชกรรมปฐมภูมิแล้วหรือยัง
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
              เข้าสู่ระบบด้วยบัญชีบุคลากรเพื่อจัดการข้อมูลหน้างาน หรือสมัครสมาชิกใหม่เพื่อรอการอนุมัติสิทธิ์จากเภสัชกรผู้ดูแลระบบ
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link href="/login" className="btn-primary text-sm gap-2 px-6 py-3">
                <LogIn className="w-4 h-4" />
                <span>เข้าสู่ระบบ</span>
              </Link>
              <Link href="/register" className="btn-secondary text-sm gap-2 px-6 py-3">
                <UserPlus className="w-4 h-4 text-teal-700" />
                <span>ลงทะเบียนบุคลากรใหม่</span>
              </Link>
            </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 bg-[#F7FAF9] border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-5 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <div className="bg-teal-700 text-white p-1.5 rounded-lg">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <span className="font-display font-bold text-slate-900 block">SWPC Healthcare</span>
              <span className="text-[11px] text-slate-500 block">
                ระบบบริหารจัดการงานเภสัชกรรมปฐมภูมิและคุ้มครองผู้บริโภคด้านสุขภาพ
              </span>
            </div>
          </div>

          <p className="text-center md:text-left">
            © 2026 SWPC Healthcare. สงวนลิขสิทธิ์.
          </p>

          <div className="flex items-center gap-4 font-display">
            <Link href="/criteria" className="text-slate-600 hover:text-teal-800 transition-colors">
              เกณฑ์ส่วนที่ 7
            </Link>
            <Link href="/login" className="text-slate-600 hover:text-teal-800 transition-colors">
              เข้าสู่ระบบ
            </Link>
            <Link href="/register" className="text-slate-600 hover:text-teal-800 transition-colors">
              ลงทะเบียน
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
