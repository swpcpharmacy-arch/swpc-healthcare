import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getHospitalsAction } from '@/app/hospitals/actions';
import { getEvaluationsAction } from '@/app/evaluation/actions';
import { getEvidenceDocumentsAction } from '@/app/evidence/actions';
import { getCurrentFiscalYearBE } from '@/lib/utils/fiscalYear';
import AppNavbar from '@/components/layout/AppNavbar';
import EvaluationDashboard from '@/components/evaluation/EvaluationDashboard';

export const dynamic = 'force-dynamic';

export default async function EvaluationPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const isConfigured = Boolean(supabaseUrl && !supabaseUrl.includes('your-project'));

  if (isConfigured && !user) {
    redirect('/login');
  }

  let profile = null;
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    profile = data;
  }

  const email = profile?.email || user?.email || 'user@hospital.moph.go.th';
  const isNetworkAdmin = email.trim().toLowerCase() === 'swpc.pharmacy@gmail.com';

  if (isConfigured && !isNetworkAdmin && (!profile || profile.status !== 'approved')) {
    redirect('/pending-approval');
  }

  const role = isNetworkAdmin
    ? 'pharmacist'
    : profile?.role || user?.user_metadata?.role || 'staff';
  const isPharmacist = role === 'pharmacist';
  const fullName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    email.split('@')[0] ||
    'บุคลากรสาธารณสุข';
  const hospitalName =
    profile?.hospital_name ||
    user?.user_metadata?.hospital_name ||
    'โรงพยาบาลส่งเสริมสุขภาพตำบลในเครือข่าย';

  const currentFiscalYear = getCurrentFiscalYearBE();

  const [hospRes, evalRes] = await Promise.all([
    getHospitalsAction(),
    getEvaluationsAction(currentFiscalYear),
  ]);

  const activeHospitals = (hospRes.data || []).filter((h) => h.is_active);
  const initialSelectedHospital = isPharmacist
    ? activeHospitals[0]?.name || hospitalName
    : hospitalName;

  const evidenceRes = await getEvidenceDocumentsAction(
    initialSelectedHospital,
    currentFiscalYear
  );

  return (
    <div className="min-h-screen bg-[#F7FAF9] text-slate-900">
      <AppNavbar fullName={fullName} hospitalName={hospitalName} role={role} />
      <EvaluationDashboard
        hospitals={activeHospitals}
        userHospital={hospitalName}
        userFullName={fullName}
        isPharmacist={isPharmacist}
        initialFiscalYear={currentFiscalYear}
        initialEvaluations={evalRes.data || []}
        initialEvidence={evidenceRes.data || []}
        initialTableMissing={Boolean(evalRes.tableMissing)}
      />
    </div>
  );
}
