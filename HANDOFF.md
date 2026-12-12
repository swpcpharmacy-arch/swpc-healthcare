# เอกสารส่งต่องานสำหรับ AI และนักพัฒนา (HANDOFF) - SWPC Healthcare

> **คำแนะนำสำหรับ AI หรือผู้พัฒนาที่มารับช่วงต่อ:**
> กรุณาอ่านเอกสารฉบับนี้ก่อนเริ่มทำงานต่อ เพื่อเข้าใจภาพรวมสถาปัตยกรรม กฎเหล็ก และสถานะล่าสุดของโครงการโดยไม่ต้องเริ่มต้นสำรวจโค้ดใหม่ทั้งหมด

---

## 1. บริบทโครงการและสถานะล่าสุด (Current Project State)

- **ชื่อโครงการ**: SWPC Healthcare (ระบบบริหารจัดการงานเภสัชกรรมปฐมภูมิและงานคุ้มครองผู้บริโภคด้านสุขภาพ เครือข่าย อ.สวรรคโลก จ.สุโขทัย)
- **เวอร์ชันปัจจุบัน**: `v1.1.0` (Production)
- **Package Manager**: **`npm` 100%** (ห้ามใช้ `pnpm` หรือ `yarn`)
- **สภาพแวดล้อม**: Node.js v20.x / v22.x, Next.js 16.4+, React 19, Tailwind CSS 3.4, Supabase (PostgreSQL 15+, Auth, Storage, RLS), Vitest (Unit Tests)

### สรุปสถานะ 7 โมดูลหลักที่เปิดใช้งานแล้ว
| เส้นทาง (Route) | สถานะความพร้อม | ฟังก์ชันหลักที่ทำงานได้แล้ว |
| :--- | :---: | :--- |
| `/`, `/login`, `/register`, `/dashboard` | ✅ สมบูรณ์ 100% | หน้า Landing โฉมใหม่ (6 โมดูล + Interactive 4-Tab Preview), หน้า Home Command Center พร้อม Live KPI Strip + Badge แจ้งเตือนปีงบปัจจุบัน + AppNavbar, ล็อกอิน/สมัครสมาชิก, อนุมัติผู้ใช้ 3 ระดับ, จัดการเครือข่ายหน่วยบริการ, รีเซ็ตรหัสผ่าน |
| `/criteria` | ✅ สมบูรณ์ 100% | แสดงและแก้ไขเกณฑ์มาตรฐานส่วนที่ 7 (10 หมวด 82 คะแนน) พร้อมระบบคลังความรู้ |
| `/evaluation` | 🚧 อยู่ระหว่างทดสอบ (`feat/phase2-data-engine`) | แบบประเมินส่วนที่ 7 ครบ 82 ข้อย่อยตามคู่มือ 2568–2570 (ประเมินตนเอง + บุคคลภายนอกหลายรอบ/ปีงบประมาณ), คำนวณคะแนนอัตโนมัติ (เกณฑ์ผ่าน ≥ 66/82), Badge 3 ระดับ, พิมพ์หลักฐาน A4 และส่งออก Excel/CSV |
| `/me` | ✅ สมบูรณ์ 100% | บันทึกรายงานความคลาดเคลื่อนทางยา (ระดับ A–I), จำแนก 4 ขั้นตอน, ส่งออก Excel 3 ชีต / CSV และพิมพ์ A4 (`MEPrintReport`) |
| `/unsafe-products` | ✅ สมบูรณ์ 100% | เฝ้าระวังยาชุด/สเตียรอยด์, บีบอัดภาพหน้างานฝั่ง Client, อัปโหลด Storage, จัดการ 4 สถานะความเสี่ยง, สำรอง Google Drive, ส่งออก Excel 2 ชีต / CSV และรายงานพิมพ์ A4 (`UnsafeProductsPrintReport`) |
| `/evidence` | ✅ สมบูรณ์ 100% | เชื่อมโยง Google Drive Link ราย รพ.สต. และปีงบประมาณ, ระบบตรวจและ Comment, แสดง Badge สถานะประเมินปีงบปัจจุบัน, หน้าพิมพ์สรุปผลงานตรวจราชการ A4 (`EvidencePrintReport`) |
| `/home-visit`, `/home-visit/analytics` | ✅ สมบูรณ์ 100% | เยี่ยมบ้านเภสัชกรรม INHOMESSS 9 มิติแบบ Zero-PII (PDPA), ติดตาม DRP มาตรฐาน PCNE v9.1, Risk Engine, SOAP Generator, Offline Sync และหน้า KPI Analytics |

- **โครงสร้างพื้นฐานเสริมที่เปิดใช้งานแล้ว**: ระบบ Supabase Keep-Alive Cron (`/api/cron/keep-alive` + `keep_alive_heartbeat`), ระบบฟอนต์ `next/font/google` (`IBM Plex Sans Thai` + `Sarabun` + `JetBrains Mono`) และ Motion Tokens 60fps ใน `globals.css`

---

## 2. กฎเหล็กเชิงสถาปัตยกรรม (Architectural Guardrails - DO NOT BREAK)

1. **ห้ามเปลี่ยนชื่อหรือย้ายตำแหน่งไฟล์ SQL นี้:**
   `supabase_hospitals_and_admin_rpc.sql` ใน Root ถูกอ้างอิงชื่อไฟล์ตรงในโค้ดแจ้งเตือนที่:
   - `src/app/auth/actions.ts`
   - `src/app/hospitals/actions.ts`
   - `src/components/admin/UserApprovalManager.tsx`
2. **การเขียน RLS บนตาราง `profiles`:**
   ห้ามเขียน Subquery วนหา Role ในตาราง `profiles` โดยตรง ให้ใช้ฟังก์ชัน `public.is_admin_or_pharmacist()` ซึ่งมีสิทธิ์ `SECURITY DEFINER` เพื่อป้องกัน Infinite Recursion
3. **การรีโหลด Schema หลังรัน SQL:**
   ทุกครั้งที่มีการแก้ Schema ใน Supabase ให้รันคำสั่ง `NOTIFY pgrst, 'reload schema';` ทันที
4. **โครงสร้างการพิมพ์เอกสารราชการ (Print Views):**
   ส่วนของหน้าจอทั้งหมดต้องครอบด้วย `<div className="screen-only">` เสมอ และส่วนพิมพ์ต้องแยกคลาสสำหรับ `@media print` ชัดเจน
5. **นโยบายการจัดเก็บไฟล์ (Zero Quota Bloat):**
   - งานตรวจหลักฐาน (`/evidence`): ใช้การเก็บ URL Google Drive Folder ห้ามอัปโหลด PDF/Word ขนาดใหญ่ขึ้น Supabase Storage
   - ภาพถ่ายหน้างาน (`/unsafe-products`): ต้องบีบอัดผ่าน HTML Canvas ฝั่ง Client ก่อนส่งขึ้น Bucket `unsafe-product-images` เสมอ

---

## 3. มาตรฐาน Git Branching & Versioning (Solo Dev Workflow)

- **Branching (Solo GitHub Flow)**: ใช้ `main` เป็น branch ถาวรเดียว (Vercel auto-deploy Production) งานเล็กทำบน `main` ได้เลย — **แตก branch (`feat/`, `refactor/`, `fix/`) เฉพาะงานใหญ่ที่เข้ากฎ 3 ข้อ** (แตะเกิน ~5 ไฟล์/ทำหลายวัน, โมดูลใหม่/Redesign ใหญ่, หรือเสี่ยงต่อ Production เช่น Auth/RLS/DB Schema/Next.js upgrade)
- **ความปลอดภัยฐานข้อมูล**: มี Supabase ฐานข้อมูลเดียว ดังนั้น SQL บน branch ต้องเป็นแบบ Additive/Backward-compatible เท่านั้น
- **Versioning (SemVer)**: ใช้ `package.json` + Git tag `vX.Y.Z` เป็น Single Source of Truth; ไม่ bump ทุก commit (สะสมงานย่อยไว้ใน `CHANGELOG.md` ใต้ `## [Unreleased]`)
- **เอกสารกฎฉบับเต็ม**: อ่านและปฏิบัติตาม [`AGENTS.md`](file:///c:/SWPC/AGENTS.md)

---

## 4. งานที่ต้องทำในระยะถัดไป (Next Tasks & Roadmap)

### ระยะที่ 2: Data Engine (เป้าหมาย: v1.2.0 — พัฒนาแล้วบน `feat/phase2-data-engine`)
1. **ระบบส่งออก Excel / CSV สำหรับ Medication Errors (ME)**:
   - ส่งออก Excel 3 ชีต (`สรุปสถิติ ME`, `แยกตามหน่วยบริการ`, `รายการอุบัติการณ์`) และ CSV (UTF-8 BOM)
   - สรุปแยกตามหน่วยงาน (19 รพ.สต. + รพ.สวรรคโลก), ระดับความรุนแรง A–I (เน้น E–I) และขั้นตอน PE/TE/DE/AE
2. **ระบบส่งออกทะเบียนผลิตภัณฑ์ไม่ปลอดภัยและประวัติร้านชำ (`/unsafe-products`)**:
   - ส่งออก Excel 2 ชีต (`สรุปเฝ้าระวัง คบส.`, `ทะเบียนผลิตภัณฑ์และร้านชำ`) และ CSV ครอบคลุมผลการตรวจ Test Kit และพิกัดร้านค้า
3. **ระบบประเมินและคำนวณคะแนนเกณฑ์ส่วนที่ 7 อัตโนมัติ (`/evaluation`)**:
   - แบบประเมิน 82 ข้อย่อยตามคู่มือ 2568–2570 (64 + 18 = 82 คะแนน), เกณฑ์ผ่าน ≥ 66/82 (80%)
   - รองรับทั้งประเมินตนเอง (จนท. รพ.สต.) และประเมินโดยบุคคลภายนอก (เภสัชกรประจำ รพ.สต., เภสัช คบส., ผู้นิเทศก์, เภสัชกร สสจ.) หลายรอบต่อปีงบประมาณ
   - เชื่อมโยงดูลิงก์หลักฐานจาก `/evidence`, Badge แจ้งเตือน 3 ระดับ, รายงานพิมพ์ A4 (`Part7EvaluationPrintReport`), และส่งออก Excel/CSV
   - **SQL Migration**: ต้องรัน `supabase_part7_evaluations.sql` ใน Supabase SQL Editor ก่อนทดสอบ/Merge

### ระยะที่ 3: Community Alerts & Field Operations (เป้าหมาย: v1.3.0)
1. **ระบบแจ้งเตือนอุบัติการณ์ฉุกเฉิน (Emergency Alert Dispatcher)**:
   - แจ้งเตือนเมื่อเกิด ME รุนแรง (ระดับ E–I) หรือพบสารสเตียรอยด์ในยาชุด
   - **ช่องทางหลัก (Primary)**: LINE Messaging API ส่งข้อความแจ้งเตือนพร้อมลิงก์เคส
   - **สถาปัตยกรรมสำรอง (Fallback / Alternative Webhook)**:
     - *เหตุผล*: บัญชีฟรีของ LINE มีข้อจำกัดโควตา Push Message อยู่ที่ 200 ข้อความ/เดือน
     - *การออกแบบ*: ออกแบบ Service Layer สำหรับส่งแจ้งเตือนแบบ Hybrid:
       ```typescript
       // สถาปัตยกรรมแจ้งเตือนสำรอง
       async function dispatchAlert(payload: AlertPayload) {
         try {
           if (hasLineQuotaRemaining()) {
             await sendLineNotification(payload);
             return;
           }
         } catch (error) {
           console.warn('LINE API failed or quota exceeded, switching to fallback webhook', error);
         }
         // Fallback ไปยัง Discord Webhook หรือ Telegram Bot Webhook โดยอัตโนมัติ
         await sendFallbackWebhook(payload); // Discord/Telegram
       }
       ```
2. **Mobile PWA Optimization**:
   - ปรับแต่งการแสดงผลแบบ Mobile-first สำหรับเจ้าหน้าที่และ อสม. กรอกข้อมูลขณะลงพื้นที่

---

## 5. แม่แบบคำสั่งส่งต่องานสำหรับ AI (Prompt Template for Next AI)

หากต้องเปิดแชทใหม่หรือสลับโมเดล AI ให้คัดลอกข้อความด้านล่างนี้ไปวางในคำสั่งแรกได้ทันที:

```markdown
คุณกำลังทำงานในโครงการ "SWPC Healthcare" (ระบบสารสนเทศงานเภสัชกรรมปฐมภูมิและคุ้มครองผู้บริโภคด้านสุขภาพ อ.สวรรคโลก จ.สุโขทัย)
- เวอร์ชันปัจจุบัน: v1.1.0 (ครบ 6 โมดูลหลัก: /(auth) & /dashboard, /criteria, /me, /unsafe-products, /evidence, /home-visit)
- เทคโนโลยี: Next.js 16.4+, React 19, Tailwind CSS 3.4, Supabase (PostgreSQL 15+, Auth, RLS, Storage), Vitest
- มาตรฐาน Package Manager: npm 100% (ห้ามใช้ pnpm/yarn)
- ไฟล์อ้างอิงสำคัญ:
  1. เอกสารภาพรวม: README.md
  2. กฎเหล็กและ Gotchas: DEVLOG.md
  3. ประวัติการพัฒนา: CHANGELOG.md
  4. สถานะและแผนงาน: HANDOFF.md
  5. กฎการทำงาน Git & SemVer: AGENTS.md
- กฎสำคัญ: ห้ามเปลี่ยนชื่อหรือย้ายไฟล์ supabase_hospitals_and_admin_rpc.sql เพราะมีโค้ดในระบบอ้างอิงตรง และตรวจ "กฎ 3 ข้อ" ใน AGENTS.md ก่อนแตก branch สำหรับงานใหญ่
- เป้าหมายถัดไปที่ต้องการให้คุณทำ: [ระบุงานที่ต้องการ เช่น พัฒนาระบบ Export Excel ใน v1.2.0 หรือ ออกแบบ Hybrid Webhook Fallback ใน v1.3.0]
```
