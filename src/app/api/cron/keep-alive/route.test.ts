import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockSelect, mockFrom, mockCreateClient } = vi.hoisted(() => {
  const select = vi.fn();
  const from = vi.fn(() => ({ select }));
  const createClient = vi.fn(() => ({ from }));
  return { mockSelect: select, mockFrom: from, mockCreateClient: createClient };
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
    const body = await res.json();
    expect(body.ok).toBe(false);
  });

  it('returns 200 and queries hospitals when configured and authorized', async () => {
    process.env.CRON_SECRET = 'super-secret';
    mockSelect.mockResolvedValue({ error: null });

    const req = new Request('http://localhost/api/cron/keep-alive', {
      headers: { authorization: 'Bearer super-secret' },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(typeof body.latencyMs).toBe('number');
    expect(mockFrom).toHaveBeenCalledWith('hospitals');
    expect(mockSelect).toHaveBeenCalledWith('id', { count: 'exact', head: true });
  });

  it('returns 500 when Supabase query returns an error', async () => {
    mockSelect.mockResolvedValue({ error: { message: 'connection refused' } });

    const res = await GET(new Request('http://localhost/api/cron/keep-alive'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error).toBe('connection refused');
  });
});
