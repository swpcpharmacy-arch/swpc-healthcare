-- ==============================================================================
-- Keep-Alive Heartbeat Table (Single-Row Write Activity for Supabase Free Tier)
-- รันโค้ดชุดนี้ใน Supabase SQL Editor
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.keep_alive_heartbeat (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_ping_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
  ping_count BIGINT NOT NULL DEFAULT 1,
  last_source TEXT NOT NULL DEFAULT 'cron'
);

-- Enable RLS and revoke all public API access (only server-side secret key / service_role can write)
ALTER TABLE public.keep_alive_heartbeat ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.keep_alive_heartbeat FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.keep_alive_heartbeat TO service_role;

-- Seed initial single row
INSERT INTO public.keep_alive_heartbeat (id, last_ping_at, ping_count, last_source)
VALUES (1, TIMEZONE('utc'::text, NOW()), 1, 'init')
ON CONFLICT (id) DO NOTHING;

-- Force PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
