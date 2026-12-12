import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store, max-age=0' };

/**
 * Keep-alive endpoint that executes a real PostgREST read query (and an optional
 * single-row server-side write heartbeat) against Supabase PostgreSQL to prevent
 * Free Tier inactivity pausing.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { ok: false, error: 'Supabase environment variables are missing' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const start = Date.now();
  const publicSupabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Real GET query (without head: true) so Postgres evaluates a table query and returns row metadata.
  const { count, error: readError } = await publicSupabase
    .from('hospitals')
    .select('id', { count: 'exact' })
    .limit(1);

  if (readError) {
    return NextResponse.json(
      { ok: false, error: readError.message, timestamp: new Date().toISOString() },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const hospitalsCount = count ?? 0;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  let mode: 'write+read' | 'read-only' = 'read-only';
  let heartbeatAt: string | null = null;

  // Write heartbeat only when CRON_SECRET is verified AND a server-side secret key is configured.
  if (cronSecret && secretKey) {
    const source =
      (
        request.headers.get('x-keep-alive-source') ||
        (request.headers.get('user-agent')?.includes('vercel-cron')
          ? 'vercel-cron'
          : 'cron')
      )
        .trim()
        .slice(0, 64) || 'cron';

    const adminSupabase = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const nowIso = new Date().toISOString();
    const { error: writeError } = await adminSupabase
      .from('keep_alive_heartbeat')
      .upsert(
        { id: 1, last_ping_at: nowIso, last_source: source },
        { onConflict: 'id' }
      );

    if (writeError) {
      return NextResponse.json(
        {
          ok: false,
          error: writeError.message,
          mode: 'write+read',
          hospitalsCount,
          timestamp: new Date().toISOString(),
        },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    mode = 'write+read';
    heartbeatAt = nowIso;
  }

  return NextResponse.json(
    {
      ok: true,
      mode,
      hospitalsCount,
      heartbeatAt,
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - start,
    },
    { headers: NO_STORE_HEADERS }
  );
}
