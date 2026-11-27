import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ClipboardPlus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import InhomesssForm from '@/components/home-visit/InhomesssForm';

export const dynamic = 'force-dynamic';

export default async function NewHomeVisitPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const isConfigured = supabaseUrl && !supabaseUrl.includes('your-project');

  if (isConfigured && !user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/40">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Link
            href="/home-visit"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-600 text-white">
              <ClipboardPlus className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg text-slate-800">
                แบบประเมินเยี่ยมบ้าน INHOMESSS
              </h1>
              <p className="text-xs text-slate-500">
                Mobile-First Field Assessment &bull; Auto Risk & SOAP
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        <InhomesssForm />
      </main>
    </div>
  );
}
