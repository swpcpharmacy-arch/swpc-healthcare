# AGENTS.md — กฎการทำงานและมาตรฐานโครงการ SWPC Healthcare

> **บริบทโครงการ**: ระบบสารสนเทศงานเภสัชกรรมปฐมภูมิและคุ้มครองผู้บริโภคด้านสุขภาพ เครือข่าย อ.สวรรคโลก จ.สุโขทัย (19 รพ.สต./สอน./ศสม. + รพ.สวรรคโลก)
> **รูปแบบทีม**: Solo Developer (เภสัชกร 1 คน) + AI Assistant
> **Stack หลัก**: Next.js 16.4+, React 19, Tailwind CSS 3.4, Supabase (Free Tier 1 DB), Vercel, Vitest

---

## 1. กฎเหล็กเชิงสถาปัตยกรรม (Project Guardrails)

- **Package Manager**: ใช้ **`npm` 100%** (ห้ามใช้ `pnpm` หรือ `yarn`)
- **ห้ามเปลี่ยนชื่อ/ย้ายตำแหน่ง**: `supabase_hospitals_and_admin_rpc.sql` (ถูกอ้างอิงชื่อตรงใน `src/app/auth/actions.ts`, `src/app/hospitals/actions.ts`, `src/components/admin/UserApprovalManager.tsx`)
- **RLS บนตาราง `profiles`**: ห้ามเขียน Subquery วนอ่าน `profiles` โดยตรง — ให้เรียก `public.is_admin_or_pharmacist()` (`SECURITY DEFINER`) เสมอเพื่อป้องกัน Infinite Recursion
- **Schema Cache**: หลังรัน DDL (`CREATE` / `ALTER` / `DROP`) ใน Supabase SQL Editor ต้องรัน `NOTIFY pgrst, 'reload schema';` ทันที
- **หน้าพิมพ์เอกสารราชการ A4**: ครอบ UI หน้าจอด้วย `<div className="screen-only">` และแยกการจัดหน้าพิมพ์ไว้ใน `@media print`
- **Zero-Quota Bloat**: `/evidence` เก็บเฉพาะลิงก์ Google Drive Folder; `/unsafe-products` บีบอัดรูปด้วย Canvas ฝั่ง Client ก่อนอัปโหลดขึ้น Supabase Storage

*(ดูรายละเอียดเชิงลึกใน `DEVLOG.md` และ `HANDOFF.md`)*

---

## 2. กฎการแตก Branch (Solo GitHub Flow — ไม่ใช้ GitFlow)

ใช้ branch ถาวรเดียวคือ **`main`** (ผูก Vercel Auto-deploy Production) — **ห้ามสร้าง `develop` หรือ `release/*`**

| ประเภทงาน | แตก Branch ไหม? | แนวทาง |
| :--- | :---: | :--- |
| แก้คำผิด, ปรับ CSS/UI เล็กน้อย, แก้บัก 1–2 ไฟล์, อัปเดตเอกสาร | **ไม่ต้อง** | ทำบน `main` → `npm test` / `npm run build` → commit & push |
| งานใหญ่ที่เข้า **"กฎ 3 ข้อ"** ด้านล่าง | **ต้องแตก** | `git checkout -b <prefix>/<short-name>` → push ดู **Vercel Preview URL** → merge กลับ `main` → ลบ branch ทิ้งทันที |

### กฎ 3 ข้อ (เข้าเงื่อนไขใดข้อหนึ่ง = ต้องแตก Branch)
1. แตะเกิน **~5 ไฟล์** หรือทำไม่จบใน **1 รอบแชท / 1 วัน**
2. เพิ่ม **โมดูลใหม่ / ฟีเจอร์ใหญ่ / Redesign หน้าใหญ่**
3. มี **ความเสี่ยงต่อ Production** (อัปเกรด Framework/Library หลัก, แตะ Auth/RLS/Database Schema, ปรับระบบพิมพ์ A4)

### ข้อกำหนด Branch & ความปลอดภัยฐานข้อมูล
- **ใช้แค่ 3 Prefix**: `feat/<short-name>`, `refactor/<short-name>`, `fix/<short-name>` (เช่น `feat/excel-export`, `refactor/dashboard-ui`, `fix/a4-print-margin`)
- **กฎความปลอดภัยสำหรับ Supabase ตัวเดียว (ไม่มี Staging DB แยก)**:
  - ไฟล์ SQL ที่เพิ่มบน branch ต้องเป็นแบบ **Additive & Backward-compatible เท่านั้น** (สร้างตารางใหม่ หรือเพิ่มคอลัมน์แบบ nullable / มี default)
  - ห้ามลบหรือเปลี่ยนชื่อคอลัมน์/RPC ที่ `main` ยังใช้งานอยู่ จนกว่าจะ merge branch เข้า `main` เรียบร้อยแล้ว
- **Merge & Cleanup**:
  - ตรวจ `npm test` + `npm run build` + ทดสอบบน Vercel Preview URL ให้ผ่านก่อน merge
  - Merge เข้า `main` ด้วย `git merge --no-ff <branch>` แล้วลบทิ้งทันทีทั้ง local (`git branch -d <branch>`) และ remote (`git push origin --delete <branch>`) ไม่ปล่อยค้างเกิน 1–2 สัปดาห์

---

## 3. Commit & Semantic Versioning (`MAJOR.MINOR.PATCH`)

- **Conventional Commits**: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:` (ใส่ scope ได้ตามความเหมาะสม เช่น `feat(home-visit): ...`)
- **Single Source of Truth**: `package.json` (`"version"`) + Git annotated tag `vX.Y.Z` (ไม่ใช้เครื่องมือเสริมอย่าง `husky`, `changesets`, `semantic-release`)

| เลขเวอร์ชัน | เกณฑ์การขยับเลข | จังหวะการ Bump |
| :--- | :--- | :--- |
| **`PATCH` (`1.1.x`)** | แก้บัก, ปรับความปลอดภัย/RLS/Cron, ปรับปรุงย่อยที่ไม่มีฟีเจอร์ใหม่ | **ไม่ bump ทุก commit** — สะสมไว้ใน `## [Unreleased]` ของ `CHANGELOG.md` แล้วค่อย bump เป็นรอบ (หรือ bump ทันทีเฉพาะ Production Hotfix) |
| **`MINOR` (`1.x.0`)** | เพิ่มโมดูลใหม่, ฟีเจอร์ใหม่, หรือ Redesign ใหญ่ (ยังใช้ข้อมูลเดิมได้) | bump + ติด tag ทันทีเมื่อ merge Milestone เข้า `main` |
| **`MAJOR` (`x.0.0`)** | Breaking Change ระดับโครงสร้าง DB / Auth / สถาปัตยกรรม | bump + ติด tag เมื่อเปลี่ยนผ่านระบบใหญ่ |

### ขั้นตอน Release แบบ Atomic 1 Commit (PowerShell)
```powershell
npm test
npm run build
npm version minor --no-git-tag-version   # หรือ patch
# อัปเดต CHANGELOG.md, HANDOFF.md, README.md ให้ตรงเลขเวอร์ชันใหม่
git add package.json package-lock.json CHANGELOG.md HANDOFF.md README.md
git commit -m "chore(release): vX.Y.Z"
git tag -a vX.Y.Z -m "vX.Y.Z"
git push origin main --follow-tags
```

---

## 4. Checklist สำหรับ AI Assistant

1. **ก่อนเริ่มงาน**: ตรวจว่างานเข้า **"กฎ 3 ข้อ"** หรือไม่ — ถ้าเข้า ให้เสนอหรือสร้าง branch (`feat/`, `refactor/`, `fix/`) ก่อนแก้ไขโค้ดเสมอ
2. **ระหว่างทำงานบน branch**: หากมี SQL migration ให้ตรวจสอบว่าเป็น Additive เสมอ และเตือนผู้ใช้ให้รัน `NOTIFY pgrst, 'reload schema';`
3. **หลังจบงาน**: รัน `npm test` และ `npm run build` ให้ผ่าน, บันทึกการเปลี่ยนแปลงที่มีผลต่อผู้ใช้/ระบบลง `## [Unreleased]` ใน `CHANGELOG.md`, และถามผู้ใช้เมื่อพร้อมปิดรอบ release (`patch` หรือ `minor`)
