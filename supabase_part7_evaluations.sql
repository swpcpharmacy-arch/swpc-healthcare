-- ==============================================================================
-- Migration: Part 7 Evaluation & Auto-Scoring Engine (/evaluation)
-- SWPC Healthcare v1.2.0 (Additive & Backward-compatible)
-- Run this script in Supabase SQL Editor
-- ==============================================================================

-- 1. Create table: part7_evaluations
CREATE TABLE IF NOT EXISTS public.part7_evaluations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  hospital_name TEXT NOT NULL,
  fiscal_year INTEGER NOT NULL,
  evaluation_type TEXT NOT NULL CHECK (evaluation_type IN ('self_assessment', 'external_evaluation')),
  round_number INTEGER NOT NULL DEFAULT 1,
  evaluation_date DATE NOT NULL DEFAULT CURRENT_DATE,

  -- Evaluator identity (supports both internal users and external supervisors / SSJ pharmacists)
  evaluator_name TEXT NOT NULL,
  evaluator_role TEXT NOT NULL CHECK (
    evaluator_role IN (
      'pcu_staff',
      'responsible_pharmacist',
      'primary_care_pharmacist',
      'supervisor',
      'ssj_pharmacist',
      'other_external'
    )
  ),
  evaluator_organization TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,

  -- Auto-calculated summary scores (indexed/fast-read for Dashboard, Badges & Export)
  pharmacy_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
  consumer_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
  total_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
  max_score NUMERIC(5, 2) NOT NULL DEFAULT 82,
  score_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  pass_status TEXT NOT NULL DEFAULT 'fail' CHECK (pass_status IN ('pass', 'fail')),
  pass_count INTEGER NOT NULL DEFAULT 0,
  partial_count INTEGER NOT NULL DEFAULT 0,
  fail_count INTEGER NOT NULL DEFAULT 0,
  exempt_count INTEGER NOT NULL DEFAULT 0,

  -- Detailed breakdown (10 sections & 82 official sub-items)
  section_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
  item_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  overall_notes TEXT,
  improvement_plan TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted')),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_part7_eval_hospital_year
  ON public.part7_evaluations (hospital_name, fiscal_year DESC);
CREATE INDEX IF NOT EXISTS idx_part7_eval_year_type
  ON public.part7_evaluations (fiscal_year DESC, evaluation_type);
CREATE INDEX IF NOT EXISTS idx_part7_eval_date
  ON public.part7_evaluations (evaluation_date DESC);
CREATE INDEX IF NOT EXISTS idx_part7_eval_recorded_by
  ON public.part7_evaluations (recorded_by);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.part7_evaluations ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies (uses public.is_admin_or_pharmacist() SECURITY DEFINER to prevent recursion)
DROP POLICY IF EXISTS "Part7 eval select policy" ON public.part7_evaluations;
CREATE POLICY "Part7 eval select policy"
ON public.part7_evaluations FOR SELECT
TO authenticated
USING (
  public.is_admin_or_pharmacist() OR
  hospital_name = (SELECT p.hospital_name FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
);

DROP POLICY IF EXISTS "Part7 eval insert policy" ON public.part7_evaluations;
CREATE POLICY "Part7 eval insert policy"
ON public.part7_evaluations FOR INSERT
TO authenticated
WITH CHECK (
  public.is_admin_or_pharmacist() OR
  (
    evaluation_type = 'self_assessment' AND
    hospital_name = (SELECT p.hospital_name FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  )
);

DROP POLICY IF EXISTS "Part7 eval update policy" ON public.part7_evaluations;
CREATE POLICY "Part7 eval update policy"
ON public.part7_evaluations FOR UPDATE
TO authenticated
USING (
  public.is_admin_or_pharmacist() OR
  (
    evaluation_type = 'self_assessment' AND
    hospital_name = (SELECT p.hospital_name FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  )
)
WITH CHECK (
  public.is_admin_or_pharmacist() OR
  (
    evaluation_type = 'self_assessment' AND
    hospital_name = (SELECT p.hospital_name FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  )
);

DROP POLICY IF EXISTS "Part7 eval delete policy" ON public.part7_evaluations;
CREATE POLICY "Part7 eval delete policy"
ON public.part7_evaluations FOR DELETE
TO authenticated
USING (
  public.is_admin_or_pharmacist() OR
  (
    evaluation_type = 'self_assessment' AND
    hospital_name = (SELECT p.hospital_name FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  )
);

-- 5. Grant permissions & reload PostgREST schema cache
GRANT ALL ON TABLE public.part7_evaluations TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';
