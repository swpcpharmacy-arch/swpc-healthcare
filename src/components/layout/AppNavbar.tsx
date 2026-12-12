'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Building2,
  LogOut,
  Menu,
  X,
  LayoutGrid,
  ClipboardList,
  ClipboardCheck,
  AlertCircle,
  Pill,
  FolderGit2,
  Home,
} from 'lucide-react';
import { logoutAction } from '@/app/auth/actions';

interface AppNavbarProps {
  fullName: string;
  hospitalName: string;
  role: string;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'หน้าหลัก', icon: LayoutGrid },
  { href: '/criteria', label: 'เกณฑ์ 7', icon: ClipboardList },
  { href: '/evaluation', label: 'ประเมิน 7', icon: ClipboardCheck },
  { href: '/me', label: 'รายงาน ME', icon: AlertCircle },
  { href: '/unsafe-products', label: 'คบส.', icon: Pill },
  { href: '/evidence', label: 'หลักฐาน', icon: FolderGit2 },
  { href: '/home-visit', label: 'เยี่ยมบ้าน', icon: Home },
];

export default function AppNavbar({ fullName, hospitalName, role }: AppNavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPharmacist = role === 'pharmacist';

  return (
    <header className="screen-only sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-xl p-1 shrink-0"
        >
          <div className="bg-teal-700 p-2 rounded-xl text-white shadow-subtle group-hover:bg-teal-800 transition-colors">
            <Activity className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <span className="font-display font-bold text-base text-slate-900 leading-tight block tracking-tight">
              SWPC Healthcare
            </span>
            <span className="text-[11px] text-slate-500 block -mt-0.5">
              งานเภสัชกรรมปฐมภูมิ &amp; คบส.
            </span>
          </div>
        </Link>

        {/* Quick Module Switcher (Desktop) */}
        <nav
          aria-label="เมนูลัดโมดูล"
          className="hidden lg:flex items-center gap-1 bg-slate-100/85 p-1 rounded-xl border border-slate-200/70"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  isActive
                    ? 'bg-white text-teal-800 shadow-subtle border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="text-right hidden md:block max-w-[220px]">
            <div className="text-xs font-display font-semibold text-slate-900 flex items-center justify-end gap-1.5">
              <span className="truncate">{fullName}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 border ${
                  isPharmacist
                    ? 'bg-teal-50 text-teal-800 border-teal-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {isPharmacist ? 'เภสัชกร' : 'เจ้าหน้าที่'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center justify-end gap-1 mt-0.5">
              <Building2 className="w-3 h-3 shrink-0" />
              <span className="truncate">{hospitalName}</span>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-display font-semibold text-rose-700 hover:text-rose-800 bg-rose-50/80 hover:bg-rose-100 rounded-xl transition-colors border border-rose-200/80 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 whitespace-nowrap shrink-0"
              title="ออกจากระบบ"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </button>
          </form>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="เปิดเมนูนำทาง"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white px-4 py-3 space-y-3 t-panel-enter">
          <div className="md:hidden pb-2.5 border-b border-slate-100">
            <div className="text-xs font-display font-semibold text-slate-900 flex items-center gap-2">
              <span>{fullName}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                  isPharmacist
                    ? 'bg-teal-50 text-teal-800 border-teal-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {isPharmacist ? 'เภสัชกร / Admin' : 'เจ้าหน้าที่ รพ.สต.'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <Building2 className="w-3 h-3 shrink-0" />
              <span className="truncate">{hospitalName}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-display font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 border border-teal-200/80'
                      : 'bg-slate-50/70 text-slate-700 hover:bg-slate-100 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-700' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
