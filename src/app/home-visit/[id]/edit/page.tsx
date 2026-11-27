import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, Edit3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_HOME_VISITS } from '@/lib/data/defaultHomeVisitsData';
import { HomeVisitRecord } from '@/lib/inhomesss/types';
import InhomesssForm from '@/components/home-visit/InhomesssForm';

export const dynamic = 'force-dynamic';

export default async function EditHomeVisitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const isConfigured = supabaseUrl && !supabaseUrl.includes('your-project');

  if (isConfigured && !user) {
    redirect('/login');
  }

  let visit: HomeVisitRecord | undefined;

  if (isConfigured && user) {
    const { data } = await supabase
      .from('home_visits')
      .select('*, drps:home_visit_drps(*)')
      .eq('id', id)
      .single();

    if (data) {
      visit = data as unknown as HomeVisitRecord;
    }
  } else {
    visit = DEFAULT_HOME_VISITS.find((v) => v.id === id);
  }

  if (!visit) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/40">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Link
            href={`/home-visit/${visit.id}`}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-700 text-white">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg text-slate-800">
                แก้ไขการประเมินเยี่ยมบ้าน
              </h1>
              <p className="text-xs text-slate-500 font-mono">{visit.case_code}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        <InhomesssForm
          visitId={visit.id}
          initialAssessment={visit.assessment_details}
          initialDrps={visit.drps ?? []}
        />
      </main>
    </div>
  );
}
