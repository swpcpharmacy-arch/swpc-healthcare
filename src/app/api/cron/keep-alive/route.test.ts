import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockLimit,
  mockSelect,
  mockUpsert,
  mockFrom,
  mockCreateClient,
} = vi.hoisted(() => {
  const limit = vi.fn();
  const select = vi.fn(() => ({ limit }));
  const upsert = vi.fn();
  const from = vi.fn((table: string) => {
    if (table === 'keep_alive_heartbeat') {
      return { upsert };
    }
    return { select };
  });
  const createClient = vi.fn(() => ({ from }));
  return {
    mockLimit: limit,
    mockSelect: select,
    mockUpsert: upsert,
    mockFrom: from,
    mockCreateClient: createClient,
  };
});

vi.mock('@supabase/supabase-js', () => ({
  createClient: mockCreateClient,
}));

import { GET } from './route';

describe('GET /api/cron/keep-alive', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
    };
    delete process.env.CRON_SECRET;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns 401 when CRON_SECRET is set and authorization header is invalid', async () => {
    process.env.CRON_SECRET = 'super-secret';
    const req = new Request('http://localhost/api/cron/keep-alive', {
      headers: { authorization: 'Bearer wrong-secret' },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get('cache-control')).toBe('no-store, max-age=0');
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(mockCreateClient).not.toHaveBeenCalled();
  });

  it('returns 500 when Supabase env vars are missing', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    const res = await GET(new Request('http://localhost/api/cron/keep-alive'));
    expect(res.status).toBe(500);
    expect(res.headers.get('cache-control')).toBe('no-store, max-age=0');
    const body = await res.json();
    expect(body.ok).toBe(false);
  });

  it('returns 200 in read-only mode when secret key is not set', async () => {
    process.env.CRON_SECRET = 'super-secret';
    mockLimit.mockResolvedValue({ count: 20, error: null });

    const req = new Request('http://localhost/api/cron/keep-alive', {
      headers: { authorization: 'Bearer super-secret' },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store, max-age=0');
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.mode).toBe('read-only');
    expect(body.hospitalsCount).toBe(20);
    expect(body.heartbeatAt).toBeNull();
    expect(typeof body.latencyMs).toBe('number');
    expect(mockFrom).toHaveBeenCalledWith('hospitals');
    expect(mockSelect).toHaveBeenCalledWith('id', { count: 'exact' });
    expect(mockLimit).toHaveBeenCalledWith(1);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('returns 200 in write+read mode when CRON_SECRET and SUPABASE_SECRET_KEY are set', async () => {
    process.env.CRON_SECRET = 'super-secret';
    process.env.SUPABASE_SECRET_KEY = 'sb_secret_test_key';
    mockLimit.mockResolvedValue({ count: 20, error: null });
    mockUpsert.mockResolvedValue({ error: null });

    const req = new Request('http://localhost/api/cron/keep-alive', {
      headers: {
        authorization: 'Bearer super-secret',
        'x-keep-alive-source': 'github-actions',
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store, max-age=0');
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.mode).toBe('write+read');
    expect(body.hospitalsCount).toBe(20);
    expect(typeof body.heartbeatAt).toBe('string');
    expect(mockCreateClient).toHaveBeenCalledTimes(2);
    expect(mockCreateClient).toHaveBeenNthCalledWith(
      2,
      'https://example.supabase.co',
      'sb_secret_test_key',
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
    expect(mockFrom).toHaveBeenCalledWith('keep_alive_heartbeat');
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        last_source: 'github-actions',
        last_ping_at: expect.any(String),
      }),
      { onConflict: 'id' }
    );
  });

  it('falls back to read-only and skips write when SUPABASE_SECRET_KEY is set without CRON_SECRET', async () => {
    process.env.SUPABASE_SECRET_KEY = 'sb_secret_test_key';
    mockLimit.mockResolvedValue({ count: 19, error: null });

    const res = await GET(new Request('http://localhost/api/cron/keep-alive'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.mode).toBe('read-only');
    expect(body.hospitalsCount).toBe(19);
    expect(body.heartbeatAt).toBeNull();
    expect(mockCreateClient).toHaveBeenCalledTimes(1);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('returns 500 when Supabase read query returns an error', async () => {
    mockLimit.mockResolvedValue({ count: null, error: { message: 'connection refused' } });

    const res = await GET(new Request('http://localhost/api/cron/keep-alive'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error).toBe('connection refused');
  });

  it('returns 500 when Supabase heartbeat upsert returns an error', async () => {
    process.env.CRON_SECRET = 'super-secret';
    process.env.SUPABASE_SECRET_KEY = 'sb_secret_test_key';
    mockLimit.mockResolvedValue({ count: 20, error: null });
    mockUpsert.mockResolvedValue({ error: { message: 'permission denied' } });

    const req = new Request('http://localhost/api/cron/keep-alive', {
      headers: { authorization: 'Bearer super-secret' },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.mode).toBe('write+read');
    expect(body.hospitalsCount).toBe(20);
    expect(body.error).toBe('permission denied');
  });
});
