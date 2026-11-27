import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Home, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_HOME_VISITS } from '@/lib/data/defaultHomeVisitsData';
import { HomeVisitRecord } from '@/lib/inhomesss/types';
import HomeVisitListClient from '@/components/home-visit/HomeVisitListClient';

export const dynamic = 'force-dynamic';

export default async function HomeVisitPage() {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/40">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title="กลับหน้าหลัก"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-teal-600 text-white shadow-sm">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-base sm:text-lg text-slate-800">
                  เยี่ยมบ้านเภสัชกรรม (INHOMESSS)
                </h1>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  <span>Zero-PII Architecture &bull; PDPA Compliant</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8">
        <HomeVisitListClient initialVisits={visits} />
      </main>
    </div>
  );
}
