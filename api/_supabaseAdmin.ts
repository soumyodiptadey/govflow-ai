import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import pg from 'pg';

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY on server.');
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function createPgClient() {
  const connectionString = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('Missing POSTGRES_URL on server.');
  }
  const parsed = new URL(connectionString);
  parsed.searchParams.delete('sslmode');
  return new pg.Client({
    connectionString: parsed.toString(),
    ssl: { rejectUnauthorized: false },
  });
}

export function getRequestOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host') || url.host;
  const proto = forwardedProto || (host.includes('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export function getServerSigningSecret(): string {
  const secret =
    process.env.SUPABASE_JWT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.GOOGLE_CLIENT_SECRET;
  if (!secret) {
    throw new Error('Missing server signing secret environment variable.');
  }
  return secret;
}

const STATE_TTL_MS = 10 * 60 * 1000;

export function signStatePayload(payload: Record<string, string>): string {
  const enriched = {
    ...payload,
    exp: String(Date.now() + STATE_TTL_MS),
  };
  const encoded = Buffer.from(JSON.stringify(enriched), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getServerSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyStatePayload(state: string): Record<string, string> | null {
  const parts = state.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  let expected: string;
  try {
    expected = crypto
      .createHmac('sha256', getServerSigningSecret())
      .update(encoded)
      .digest('base64url');
  } catch {
    return null;
  }
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<string, string>;
    const exp = Number(parsed.exp);
    if (!Number.isFinite(exp) || Date.now() > exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function mintSupabaseSessionForUser(input: {
  email: string;
  phone?: string;
  fullName: string;
  role: 'citizen' | 'officer';
  provider: 'google' | 'phone' | 'email';
  avatarUrl?: string;
}): Promise<{ tokenHash: string; userId: string; email: string }> {
  const admin = getSupabaseAdmin();
  const cleanEmail = input.email.trim().toLowerCase();

  const metadata = {
    full_name: input.fullName,
    role: input.role,
    auth_provider: input.provider,
    phone: input.phone ?? undefined,
    avatar_url: input.avatarUrl ?? undefined,
  };

  let userId: string | null = null;

  // Check if user already exists in auth.users via Postgres (O(1) lookup)
  const pgClient = createPgClient();
  try {
    await pgClient.connect();
    const existing = await pgClient.query(
      'select id from auth.users where lower(email) = $1 limit 1',
      [cleanEmail]
    );
    if (existing.rows.length > 0) {
      userId = String(existing.rows[0].id);
    }
  } finally {
    await pgClient.end().catch(() => {});
  }

  if (userId) {
    await admin.auth.admin.updateUserById(userId, {
      email_confirm: true,
      user_metadata: metadata,
    });
  } else {
    const created = await admin.auth.admin.createUser({
      email: cleanEmail,
      email_confirm: true,
      user_metadata: metadata,
    });
    if (created.error || !created.data.user) {
      throw new Error(created.error?.message || 'Failed to create user record.');
    }
    userId = created.data.user.id;
  }

  const linkRes = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: cleanEmail,
  });

  const tokenHash = linkRes.data?.properties?.hashed_token;
  if (linkRes.error || !tokenHash) {
    throw new Error(linkRes.error?.message || 'Failed to generate auth session token.');
  }

  return { tokenHash, userId, email: cleanEmail };
}
