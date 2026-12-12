import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getHospitalsAction } from '@/app/hospitals/actions';
import UserApprovalManager from '@/components/admin/UserApprovalManager';
import AppNavbar from '@/components/layout/AppNavbar';
import DashboardWorkspace, { DashboardStats } from '@/components/dashboard/DashboardWorkspace';
import { DEFAULT_HOME_VISITS } from '@/lib/data/defaultHomeVisitsData';
import { DEFAULT_ME_RECORDS } from '@/lib/data/defaultMEData';
import { DEFAULT_UNSAFE_PRODUCTS } from '@/lib/data/defaultUnsafeProductsData';
import { getCurrentFiscalYearBE } from '@/lib/utils/fiscalYear';
import {
  buildNetworkEvaluationMatrix,
  getHospitalEvaluationStatus,
} from '@/lib/part7/scoring-engine';
import { HospitalEvalBadgeTier, Part7EvaluationRecord } from '@/lib/part7/types';

export const dynamic = 'force-dynamic';

const SEVERE_ME_LEVELS = new Set(['E', 'F', 'G', 'H', 'I']);

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const isConfigured = Boolean(supabaseUrl && !supabaseUrl.includes('your-project'));

  if (isConfigured && !user) {
    redirect('/login');
  }

  // Fetch profile if available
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

  // If user is not yet approved (and not the network admin), strictly redirect to pending screen
  if (isConfigured && !isNetworkAdmin && (!profile || profile.status !== 'approved')) {
    redirect('/pending-approval');
  }

  // Ensure network admin is always pharmacist and approved
  if (isNetworkAdmin && user && (profile?.status !== 'approved' || profile?.role !== 'pharmacist')) {
    await supabase
      .from('profiles')
      .update({ status: 'approved', role: 'pharmacist' })
      .eq('id', user.id);
  }

  const role = isNetworkAdmin ? 'pharmacist' : profile?.role || user?.user_metadata?.role || 'staff';
  const fullName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'บุคลากรสาธารณสุข';
  const hospitalName =
    profile?.hospital_name ||
    user?.user_metadata?.hospital_name ||
    'เครือข่ายบริการสุขภาพอำเภอสวรรคโลก';

  const currentFiscalYear = getCurrentFiscalYearBE();

  // Default preview statistics
  let stats: DashboardStats = {
    meTotal: DEFAULT_ME_RECORDS.length,
    meSevereCount: DEFAULT_ME_RECORDS.filter((r) => SEVERE_ME_LEVELS.has(r.severity)).length,
    unsafeTotal: DEFAULT_UNSAFE_PRODUCTS.length,
    unsafeActiveCount: DEFAULT_UNSAFE_PRODUCTS.filter(
      (p) => p.status === 'pending' || p.status === 'investigating'
    ).length,
    evidenceTotal: 0,
    evidenceVerifiedCount: 0,
    homeVisitTotal: DEFAULT_HOME_VISITS.length,
    homeVisitHighRiskCount: DEFAULT_HOME_VISITS.filter((v) => v.risk_level === 'high').length,
    leftoverSavedThb: DEFAULT_HOME_VISITS.reduce(
      (sum, v) => sum + (Number(v.leftover_drug_value_thb) || 0),
      0
    ),
    pendingUsersCount: 0,
    currentFiscalYear,
    evalTier: 'not_evaluated' as HospitalEvalBadgeTier,
    evalSelfCount: 0,
    evalExternalCount: 0,
    evalLatestScore: null,
    evalLatestPassStatus: null,
    evalNetworkNotEvaluated: 0,
    evalNetworkSelfOnly: 0,
    evalNetworkExternalCount: 0,
    evalNetworkTotalHospitals: 0,
  };

  // Admin datasets (for pharmacists only)
  let allProfiles: any[] = [];
  let allHospitals: any[] = [];
  let isFallbackHospitals = false;

  if (isConfigured && user) {
    // Build lightweight parallel KPI queries respecting hospital scope for staff
    const meQuery =
      role === 'pharmacist'
        ? supabase.from('medication_errors').select('severity')
        : supabase.from('medication_errors').select('severity').eq('hospital_name', hospitalName);

    const unsafeQuery = supabase
      .from('unsafe_products')
      .select('status, is_archived');

    const evidenceQuery =
      role === 'pharmacist'
        ? supabase.from('evidence_documents').select('status')
        : supabase.from('evidence_documents').select('status').eq('hospital_name', hospitalName);

    const homeVisitsQuery =
      role === 'pharmacist'
        ? supabase.from('home_visits').select('risk_level, leftover_drug_value_thb')
        : supabase
            .from('home_visits')
            .select('risk_level, leftover_drug_value_thb')
            .eq('hospital_name', hospitalName);

    const part7EvalQuery =
      role === 'pharmacist'
        ? supabase
            .from('part7_evaluations')
            .select('*')
            .eq('fiscal_year', currentFiscalYear)
        : supabase
            .from('part7_evaluations')
            .select('*')
            .eq('fiscal_year', currentFiscalYear)
            .eq('hospital_name', hospitalName);

    const [
      meRes,
      unsafeRes,
      evidenceRes,
      homeVisitsRes,
      adminProfilesRes,
      hospRes,
      part7EvalRes,
    ] = await Promise.all([
      meQuery,
      unsafeQuery,
      evidenceQuery,
      homeVisitsQuery,
      role === 'pharmacist'
        ? supabase.from('profiles').select('*').order('created_at', { ascending: false })
        : Promise.resolve({ data: null, error: null }),
      role === 'pharmacist'
        ? getHospitalsAction()
        : Promise.resolve({ data: [], isFallback: false }),
      part7EvalQuery,
    ]);

    const meRows = !meRes.error && meRes.data ? meRes.data : [];
    const unsafeRows =
      !unsafeRes.error && unsafeRes.data
        ? unsafeRes.data.filter((row) => !row.is_archived)
        : [];
    const evidenceRows = !evidenceRes.error && evidenceRes.data ? evidenceRes.data : [];
    const homeVisitRows = !homeVisitsRes.error && homeVisitsRes.data ? homeVisitsRes.data : [];
    const part7Rows: Part7EvaluationRecord[] =
      !part7EvalRes.error && part7EvalRes.data
        ? (part7EvalRes.data as Part7EvaluationRecord[])
        : [];

    if (role === 'pharmacist') {
      if (adminProfilesRes.error) {
        console.error('Error fetching profiles for approval:', adminProfilesRes.error);
      }
      allProfiles = adminProfilesRes.data || [];
      allHospitals = hospRes.data || [];
      isFallbackHospitals = Boolean(hospRes.isFallback);
    }

    const activeHospitals = allHospitals.filter((h: any) => h.is_active !== false);
    const ownEvalSummary = getHospitalEvaluationStatus(
      part7Rows,
      hospitalName,
      currentFiscalYear
    );
    const networkMatrix =
      role === 'pharmacist'
        ? buildNetworkEvaluationMatrix(activeHospitals, part7Rows, currentFiscalYear)
        : null;
    const latestOwnEval = ownEvalSummary.latestExternal || ownEvalSummary.latestSelf;

    stats = {
      meTotal: meRows.length,
      meSevereCount: meRows.filter((r) => SEVERE_ME_LEVELS.has(String(r.severity || '').toUpperCase()))
        .length,
      unsafeTotal: unsafeRows.length,
      unsafeActiveCount: unsafeRows.filter(
        (r) => r.status === 'pending' || r.status === 'investigating'
      ).length,
      evidenceTotal: evidenceRows.length,
      evidenceVerifiedCount: evidenceRows.filter((r) => r.status === 'verified').length,
      homeVisitTotal: homeVisitRows.length,
      homeVisitHighRiskCount: homeVisitRows.filter((v) => v.risk_level === 'high').length,
      leftoverSavedThb: homeVisitRows.reduce(
        (sum, v) => sum + (Number(v.leftover_drug_value_thb) || 0),
        0
      ),
      pendingUsersCount: allProfiles.filter((p) => p.status === 'pending').length,
      currentFiscalYear,
      evalTier: ownEvalSummary.tier,
      evalSelfCount: ownEvalSummary.selfCount,
      evalExternalCount: ownEvalSummary.externalCount,
      evalLatestScore: latestOwnEval ? Number(latestOwnEval.total_score) : null,
      evalLatestPassStatus: latestOwnEval ? latestOwnEval.pass_status : null,
      evalNetworkNotEvaluated: networkMatrix ? networkMatrix.notEvaluatedCount : 0,
      evalNetworkSelfOnly: networkMatrix ? networkMatrix.selfOnlyCount : 0,
      evalNetworkExternalCount: networkMatrix ? networkMatrix.externallyEvaluatedCount : 0,
      evalNetworkTotalHospitals: networkMatrix ? networkMatrix.totalHospitals : 0,
    };
  }

  return (
    <div className="min-h-screen bg-[#F7FAF9] text-slate-900">
      <AppNavbar fullName={fullName} hospitalName={hospitalName} role={role} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-page-enter">
        <DashboardWorkspace
          fullName={fullName}
          email={email}
          hospitalName={hospitalName}
          role={role}
          isConfigured={isConfigured}
          stats={stats}
        />

        {/* User & Hospital Management (For Pharmacists only) */}
        {role === 'pharmacist' && (
          <section id="admin-panel" className="scroll-mt-24">
            <UserApprovalManager
              initialProfiles={allProfiles}
              initialHospitals={allHospitals}
              isFallbackHospitals={isFallbackHospitals}
            />
          </section>
        )}
      </main>
    </div>
  );
}
