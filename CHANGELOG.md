# บันทึกการเปลี่ยนแปลง (Changelog) - SWPC Healthcare

เอกสารบันทึกประวัติการเปลี่ยนแปลงทั้งหมดของโครงการ **SWPC Healthcare** โดยอ้างอิงรูปแบบตามข้อกำหนดของ [Keep a Changelog](https://keepachangelog.com/th/1.0.0/) และยึดตามหลักการกำหนดเลขเวอร์ชัน [Semantic Versioning (SemVer)](https://semver.org/lang/th/).

---

## [Unreleased]

### Changed
- **Dashboard Module Card Visual Redesign (`DashboardWorkspace.tsx`, `ModuleCardVisual.tsx`)**: ปรับการ์ดโมดูลทั้ง 7 โมดูลบนหน้า `/dashboard` เป็นรูปแบบ Split-Card (ส่วนหัวสีไล่เฉดแบบมีมิติพร้อมภาพประกอบเฉพาะโมดูลที่มีเงาและเลเยอร์ แยกชัดเจนกับส่วนข้อความพื้นขาวสะอาดตา) ครบ 7 โทนสี (Teal, Rose, Amber, Sky, Violet, Emerald, Indigo)

### Fixed
- **Part 7 Exempt Button Contrast (`tailwind.config.ts`)**: เพิ่ม `./src/lib/**/*.{js,ts,jsx,tsx,mdx}` ใน `content` ของ Tailwind CSS เพื่อให้คลาส `bg-indigo-600` และ `border-indigo-600` ใน `src/lib/part7/types.ts` (ปุ่ม `ยกเว้น (1*)`) ถูกคอมไพล์ใน Production build และมองเห็นตัวอักษรชัดเจน

### Planned (v1.3.0 - Community Alerts & Field Operation)
- **Emergency Notifications**:
  - ระบบแจ้งเตือนอุบัติการณ์รุนแรง (ME ระดับ E–I และการตรวจพบสเตียรอยด์ปนเปื้อนในยาชุด/สมุนไพร)
  - ช่องทางหลัก: **LINE Messaging API** ส่งแจ้งเตือนตรงสู่กลุ่มงานเภสัชกรรมเครือข่าย
  - **Webhook Fallback Architecture**: ระบบสลับส่งแจ้งเตือนสำรองผ่าน **Discord Webhook / Telegram Webhook** เมื่อ LINE มีปัญหาหรือติดเพดานโควตาฟรี 200 ข้อความ/เดือน
- **Mobile PWA**: ปรับปรุงหน้าจอสำหรับสมาร์ตโฟนเพื่อความสะดวกของเจ้าหน้าที่ รพ.สต. และ อสม. ในการเก็บข้อมูลภาคสนาม

---

## [1.2.0] - 2026-12-12

### Added
- **Part 7 Auto-Scoring & Multi-Round Evaluation Module (`/evaluation`)**:
  - แบบประเมินเกณฑ์มาตรฐานหน่วยบริการปฐมภูมิ พ.ศ. 2568–2570 ส่วนที่ 7 ครบ **82 ข้อย่อย** (ด้านการจัดบริการเภสัชกรรมและ RDU 64 ข้อ + งาน คบส. 18 ข้อ)
  - รองรับการให้คะแนนรายข้อ 4 สถานะ (`ผ่าน = 1`, `ผ่านบางส่วน = 0.5`, `ไม่ผ่าน = 0`, `ยกเว้นตามเงื่อนไข = 1`) พร้อมคำนวณคะแนนรวมและตัดสินผลอัตโนมัติ (เกณฑ์ผ่าน ≥ 66/82 คะแนน หรือ ≥ 80%)
  - รองรับการประเมิน **2 รูปแบบ** (**ประเมินตนเอง** โดยเจ้าหน้าที่ รพ.สต. และ **ประเมินโดยบุคคลภายนอก** ได้แก่ เภสัชกรประจำ รพ.สต., เภสัชกร คบส., ผู้นิเทศก์, เภสัชกร สสจ.) และบันทึกได้หลายรอบต่อปีงบประมาณไทย (1 ต.ค. – 30 ก.ย.)
  - **Badge แจ้งเตือนสถานะปีงบประมาณปัจจุบัน 3 ระดับ** (`ยังไม่ประเมินเลย` → `ประเมินตนเองแล้ว/รอภายนอก` → `ประเมินภายนอกแล้ว`) บน `/dashboard`, `/evaluation`, และ `/evidence`
  - **ใบรายงานผลประเมินมาตรฐานกระดาษ A4 (`Part7EvaluationPrintReport`)** แสดงคะแนนสรุป 10 หมวด, รายละเอียด 82 ข้อ, ประวัติการประเมินรายปีงบประมาณ, แผนพัฒนาปรับปรุง, และส่วนลงนาม 2 ฝ่าย
  - สคริปต์ฐานข้อมูลแบบ Additive: `supabase_part7_evaluations.sql` พร้อม RLS และ Composite Indexes
- **Excel (`.xlsx`) & CSV (`UTF-8 BOM`) Data Export Engine**:
  - **`/me`**: ส่งออก Excel 3 ชีต (`สรุปสถิติ ME`, `แยกตามหน่วยบริการ`, `รายการอุบัติการณ์`) และ CSV แยกระดับความรุนแรง A–I (เน้น E–I) และขั้นตอน PE/TE/DE/AE
  - **`/unsafe-products`**: ส่งออก Excel 2 ชีต (`สรุปเฝ้าระวัง คบส.`, `ทะเบียนผลิตภัณฑ์และร้านชำ`) และ CSV ครอบคลุมผล Test Kit และพิกัดร้านค้า
  - **`/evaluation`**: ส่งออก Excel สรุปคะแนนเครือข่าย 19 รพ.สต., Excel รายละเอียด 82 ข้อรายรอบ, และ CSV ประวัติการประเมิน
- **Dynamic Thai Fiscal Year Helper (`src/lib/utils/fiscalYear.ts`)**: คำนวณปีงบประมาณไทยอัตโนมัติ (1 ต.ค. – 30 ก.ย.) ใน `/evaluation` และ `/evidence`

---

## [1.1.0] - 2026-12-12

### Added
- **Pharmacy Home Visit Module (`/home-visit`, `/home-visit/analytics`)**:
  - ระบบเยี่ยมบ้านเภสัชกรรม INHOMESSS 9 มิติแบบ Zero-PII (PDPA Compliant) พร้อมสคริปต์ฐานข้อมูล `supabase_home_visit_schema.sql`
  - ระบบติดตามปัญหาด้านยา (DRP) ตามมาตรฐาน PCNE v9.1, Auto Risk Engine, SOAP Note Generator, Offline Sync และหน้า KPI Analytics
- **Supabase Keep-Alive & Testing**:
  - เพิ่ม Endpoint `/api/cron/keep-alive`, ตาราง `keep_alive_heartbeat` (`supabase_keep_alive_heartbeat.sql`), และ GitHub Actions workflow `.github/workflows/supabase-keep-alive.yml`
  - เพิ่มชุด Unit Tests ด้วย `vitest` ครอบคลุม Risk Engine, SOAP Generator และ Keep-Alive Route
- **Solo-Dev Git & SemVer Workflow (`AGENTS.md`)**:
  - กำหนดมาตรฐานการแตก Branch เฉพาะงานใหญ่ (Solo GitHub Flow) และกฎการ Bump Version แบบ SemVer เพื่อลดความซับซ้อนสำหรับผู้พัฒนาคนเดียว

### Changed
- **Platform Upgrade**: อัปเกรดเป็น Next.js 16.4+ พร้อม Navigation Progress Bar และ Tailored Skeleton Loading
- **Frontend Redesign (`/` & `/dashboard`)**:
  - อัปเกรดระบบฟอนต์ผ่าน `next/font/google` (`IBM Plex Sans Thai` + `Sarabun` + `JetBrains Mono`) และ Motion Tokens 60fps (`globals.css` + `ScrollReveal`)
  - ปรับโฉมหน้า Landing Page (`/`) เป็นโครงสร้าง Editorial Split Hero + Asymmetric 6-Module Bento Grid + 4-Tab Interactive `OperationalPreview` พร้อม Sliding Tab Indicator (รวมโมดูลเยี่ยมบ้าน INHOMESSS)
  - ยกระดับหน้า Home (`/dashboard`) เป็น Operational Command Center พร้อม `AppNavbar` (Quick Module Switcher), Compact Greeting + Quick Actions, Live 4-KPI Strip จากฐานข้อมูลจริง และ Workspace Grid 6 การ์ด (3×2) พร้อม Skeleton ที่ตรงกัน

### Fixed
- ปรับปรุงระบบ Supabase Keep-Alive ให้ทำ daily write+read heartbeat และกำหนดสิทธิ์ `service_role` บนตาราง `keep_alive_heartbeat` (`fix(cron)`)

---

## [1.0.0] - 2026-11-14

### Added
- **ระบบยืนยันตัวตนและการจัดการผู้ใช้งาน (Auth & Admin Management)**:
  - รองรับการลงทะเบียนและเข้าสู่ระบบผ่าน Supabase Auth
  - รองรับระบบสถานะผู้ใช้งาน 3 ระดับ (`pending`, `staff`, `pharmacist`)
  - ตาราง `hospitals` และระบบจัดการรายชื่อ รพ.สต./สอน./ศสม. ทั้ง 19 แห่งในเครือข่าย อ.สวรรคโลก
  - ฟังก์ชัน Stored Procedures (RPC) สำหรับผู้ดูแลระบบ: รีเซ็ตรหัสผ่าน, อนุมัติ/ระงับผู้ใช้งาน, กำหนดเภสัชกรผู้รับผิดชอบประจำ รพ.สต.
- **ระบบเกณฑ์มาตรฐานส่วนที่ 7 (Part 7 Evaluation Criteria)**:
  - ตาราง `evaluation_criteria` บรรจุเกณฑ์มาตรฐาน 8 หมวด รวม 82 คะแนน
  - ระบบคลังความรู้ (Knowledge Base) สำหรับอธิบายรายละเอียดและแนวทางปฏิบัติของแต่ละเกณฑ์
- **ระบบเฝ้าระวังความคลาดเคลื่อนทางยา (Medication Errors)**:
  - เส้นทาง `/me`: แบบฟอร์มรายงานอุบัติการณ์ตามระดับความรุนแรง A ถึง I (มาตรฐาน NCC MERP)
  - จำแนกขั้นตอนความผิดพลาด: สั่งยา (Prescribing), ถอดคำสั่ง (Transcribing), จัดยา/จ่ายยา (Dispensing), และบริหารยา (Administering)
  - หน้ารายงานรายละเอียดอุบัติการณ์พร้อมโมดอลพิมพ์รายงานมาตรฐานกระดาษ A4 (`MEPrintReport`)
- **ระบบเฝ้าระวังผลิตภัณฑ์สุขภาพไม่ปลอดภัยในชุมชน (Unsafe Products Surveillance)**:
  - รองรับการเฝ้าระวัง ยาชุด, ยาสเตียรอยด์, อาหารปลอมปน, และเครื่องสำอางอันตราย (`/unsafe-products`)
  - วงจรการจัดการความเสี่ยง 4 ขั้นตอน: `pending` → `investigating` → `action_taken` → `resolved`
  - ระบบบีบอัดรูปภาพหน้างานฝั่ง Client อัตโนมัติก่อนส่งขึ้น Supabase Storage (`unsafe-product-images`)
  - ระบบบันทึกส่งต่อพิกัดร้านค้า/ร้านชำ, ลิงก์สำรองหลักฐานขึ้น Google Drive พร้อมรายงานพิมพ์ A4 (`UnsafeProductsPrintReport`)
- **ระบบบริหารจัดการและตรวจหลักฐานการประเมิน (Evidence Management)**:
  - ระบบบันทึกลิงก์ Google Drive Folder แยกตามหมวดเกณฑ์ส่วนที่ 7 และปีงบประมาณ (`/evidence`)
  - สถาปัตยกรรมแยกข้อมูลราย รพ.สต. (Hospital Isolation) พร้อม Hospital Switcher สำหรับเภสัชกร
  - วงจรการตรวจหลักฐาน: `draft` → `submitted` → `verified` / `needs_revision` พร้อมระบบ Comment ให้คำแนะนำ
  - หน้ารายงานสรุปผลการประเมินและคะแนนสำหรับพิมพ์เอกสารราชการ A4 ผ่านคอมโพเนนต์พิมพ์ (`EvidencePrintReport`)
- **เอกสารมาตรฐาน 4 เสาหลักของโครงการ**:
  - `README.md`: คู่มือภาพรวม การติดตั้ง Quick Start และขั้นตอนการรัน SQL
  - `CHANGELOG.md`: บันทึกประวัติการพัฒนาโครงการ
  - `DEVLOG.md`: บันทึกข้อควรระวังเชิงเทคนิค (Gotchas) และแนวทางการแก้ไขเชิงลึก
  - `HANDOFF.md`: เอกสารส่งต่องานสำหรับ AI และผู้พัฒนา พร้อม Prompt Template
- **Package Manager Standardization**:
  - เปลี่ยนมาใช้ `npm` 100% พร้อมสร้าง `package-lock.json` และยกเลิก `pnpm-lock.yaml`

### Changed
- ปรับเลขเวอร์ชันโครงการใน `package.json` เป็น `1.0.0`
- ปรับโครงสร้าง CSS การพิมพ์ทั่วทั้งระบบ โดยใช้คลาส `.screen-only` ครอบ UI หน้าจอ และใช้ `@media print` จัดหน้ารายงาน A4 ไม่ให้องค์ประกอบหน้าจอปะปนในเอกสารพิมพ์

### Security
- ติดตั้ง Row Level Security (RLS) บนทุกตารางหลักใน Supabase
- แก้ปัญหา Infinite Recursion ของ RLS บนตาราง `profiles` ด้วยฟังก์ชัน `is_admin_or_pharmacist()` ที่ทำงานด้วยสิทธิ์ `SECURITY DEFINER`
