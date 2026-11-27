-- ==============================================================================
-- Migration: Pharmacy Home Visit Module (INHOMESSS - Zero-PII Architecture)
-- Run this SQL script in Supabase SQL Editor
-- ==============================================================================

-- 1. Table: home_visits (Zero-PII Architecture)
-- Strictly NO patient full names, 13-digit CID, phone numbers, home addresses, or GPS coordinates.
CREATE TABLE IF NOT EXISTS public.home_visits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  case_code TEXT NOT NULL, -- Pseudonymized ID e.g. 'HHC-2569-0001' (mapped back only in on-prem HIS)
  visit_date DATE DEFAULT CURRENT_DATE NOT NULL,
  visit_number INTEGER DEFAULT 1 NOT NULL,
  visitor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  hospital_name TEXT NOT NULL,

  -- Fast query & analytics columns (indexed)
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')) NOT NULL DEFAULT 'low',
  risk_score INTEGER NOT NULL DEFAULT 0,
  red_flags JSONB DEFAULT '[]'::jsonb NOT NULL,
  risk_factors JSONB DEFAULT '[]'::jsonb NOT NULL,
  suggested_follow_up_days INTEGER NOT NULL DEFAULT 90,
  next_visit_date DATE,

  adherence_level TEXT CHECK (adherence_level IN ('good', 'moderate', 'poor')),
  adherence_percent NUMERIC(5, 2),
  leftover_drug_value_thb NUMERIC(10, 2) DEFAULT 0 NOT NULL,
  has_high_alert_drugs BOOLEAN DEFAULT false NOT NULL,
  has_frids BOOLEAN DEFAULT false NOT NULL,

  referral_needed BOOLEAN DEFAULT false NOT NULL,
  referral_target TEXT,

  -- Comprehensive INHOMESSS 9-dimension structured payload
  assessment_details JSONB NOT NULL DEFAULT '{}'::jsonb,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_home_visits_case_code ON public.home_visits (case_code);
CREATE INDEX IF NOT EXISTS idx_home_visits_hospital ON public.home_visits (hospital_name);
CREATE INDEX IF NOT EXISTS idx_home_visits_risk ON public.home_visits (risk_level);
CREATE INDEX IF NOT EXISTS idx_home_visits_date ON public.home_visits (visit_date DESC);
CREATE INDEX IF NOT EXISTS idx_home_visits_visitor ON public.home_visits (visitor_id);

-- 2. Table: home_visit_drps (PCNE v9.1 Classification)
CREATE TABLE IF NOT EXISTS public.home_visit_drps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  visit_id UUID REFERENCES public.home_visits(id) ON DELETE CASCADE NOT NULL,
  case_code TEXT NOT NULL,
  drug_name TEXT NOT NULL,
  pcne_problem_code TEXT NOT NULL,      -- e.g. 'P1.1'
  pcne_cause_code TEXT NOT NULL,        -- e.g. 'C1.1'
  pcne_intervention_code TEXT NOT NULL, -- e.g. 'I1.1'
  pcne_outcome_code TEXT NOT NULL DEFAULT 'O0.0', -- e.g. 'O1.1' (Solved)
  intervention_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_home_visit_drps_visit ON public.home_visit_drps (visit_id);
CREATE INDEX IF NOT EXISTS idx_home_visit_drps_outcome ON public.home_visit_drps (pcne_outcome_code);

-- 3. Table: audit_logs (PDPA Access Control & Action Tracking)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  hospital_name TEXT,
  action TEXT NOT NULL, -- 'CREATE_VISIT', 'UPDATE_VISIT', 'DELETE_VISIT', 'VIEW_VISIT', 'EXPORT_SOAP', 'SYNC_OFFLINE'
  resource_type TEXT NOT NULL, -- 'home_visits', 'home_visit_drps'
  resource_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs (action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON public.audit_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs (timestamp DESC);

-- 4. Enable Row-Level Security (RLS)
ALTER TABLE public.home_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_visit_drps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for home_visits
DROP POLICY IF EXISTS "Users can view home visits of their hospital or pharmacist view all" ON public.home_visits;
CREATE POLICY "Users can view home visits of their hospital or pharmacist view all"
ON public.home_visits FOR SELECT TO authenticated
USING (
  public.is_admin_or_pharmacist() OR
  hospital_name = (SELECT hospital_name FROM public.profiles WHERE id = auth.uid())
);

DROP POLICY IF EXISTS "Authenticated users can create home visits" ON public.home_visits;
CREATE POLICY "Authenticated users can create home visits"
ON public.home_visits FOR INSERT TO authenticated
WITH CHECK (auth.uid() = visitor_id);

DROP POLICY IF EXISTS "Users can update their hospital visits or pharmacist update all" ON public.home_visits;
CREATE POLICY "Users can update their hospital visits or pharmacist update all"
ON public.home_visits FOR UPDATE TO authenticated
USING (
  public.is_admin_or_pharmacist() OR
  visitor_id = auth.uid() OR
  hospital_name = (SELECT hospital_name FROM public.profiles WHERE id = auth.uid())
);

DROP POLICY IF EXISTS "Pharmacists can delete home visits" ON public.home_visits;
CREATE POLICY "Pharmacists can delete home visits"
ON public.home_visits FOR DELETE TO authenticated
USING (public.is_admin_or_pharmacist() OR visitor_id = auth.uid());

-- 6. RLS Policies for home_visit_drps
DROP POLICY IF EXISTS "Users can view drps if they can view the visit" ON public.home_visit_drps;
CREATE POLICY "Users can view drps if they can view the visit"
ON public.home_visit_drps FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.home_visits v WHERE v.id = home_visit_drps.visit_id)
);

DROP POLICY IF EXISTS "Users can insert drps" ON public.home_visit_drps;
CREATE POLICY "Users can insert drps"
ON public.home_visit_drps FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM public.home_visits v WHERE v.id = home_visit_drps.visit_id)
);

DROP POLICY IF EXISTS "Users can update drps" ON public.home_visit_drps;
CREATE POLICY "Users can update drps"
ON public.home_visit_drps FOR UPDATE TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.home_visits v WHERE v.id = home_visit_drps.visit_id)
);

DROP POLICY IF EXISTS "Users can delete drps" ON public.home_visit_drps;
CREATE POLICY "Users can delete drps"
ON public.home_visit_drps FOR DELETE TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.home_visits v WHERE v.id = home_visit_drps.visit_id)
);

-- 7. RLS Policies for audit_logs
DROP POLICY IF EXISTS "Anyone authenticated can insert audit logs" ON public.audit_logs;
CREATE POLICY "Anyone authenticated can insert audit logs"
ON public.audit_logs FOR INSERT TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Only pharmacists or admin can view audit logs" ON public.audit_logs;
CREATE POLICY "Only pharmacists or admin can view audit logs"
ON public.audit_logs FOR SELECT TO authenticated
USING (public.is_admin_or_pharmacist());

-- Grant permissions
GRANT ALL ON TABLE public.home_visits TO authenticated;
GRANT ALL ON TABLE public.home_visit_drps TO authenticated;
GRANT ALL ON TABLE public.audit_logs TO authenticated;
