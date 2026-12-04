import crypto from 'node:crypto';
import {
  getRequestOrigin,
  mintSupabaseSessionForUser,
  verifyStatePayload,
} from '../_supabaseAdmin.js';

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) {
      return rest.join('=');
    }
  }
  return null;
}

export async function GET(request: Request): Promise<Response> {
  const origin = getRequestOrigin(request);
  const reqUrl = new URL(request.url);
  const secureAttr = origin.startsWith('https://') ? '; Secure' : '';
  const clearNonceCookie = `govflow_oauth_nonce=; Max-Age=0; Path=/api/auth; HttpOnly; SameSite=Lax${secureAttr}`;

  const redirectWithClear = (targetUrl: string): Response =>
    new Response(null, {
      status: 302,
      headers: {
        Location: targetUrl,
        'Set-Cookie': clearNonceCookie,
      },
    });

  const oauthError = reqUrl.searchParams.get('error');
  if (oauthError) {
    return redirectWithClear(
      `${origin}/auth/callback?error=${encodeURIComponent(oauthError)}`
    );
  }

  const code = reqUrl.searchParams.get('code');
  const rawState = reqUrl.searchParams.get('state') ?? '';
  const state = verifyStatePayload(rawState);
  const cookieNonce = readCookie(request.headers.get('cookie'), 'govflow_oauth_nonce') ?? '';
  const stateNonce = state?.nonce ?? '';
  const nonceBuf = Buffer.from(cookieNonce);
  const stateBuf = Buffer.from(stateNonce);
  const nonceValid =
    cookieNonce.length > 0 &&
    nonceBuf.length === stateBuf.length &&
    crypto.timingSafeEqual(nonceBuf, stateBuf);

  if (!code || !state || !nonceValid) {
    return redirectWithClear(
      `${origin}/auth/callback?error=${encodeURIComponent('Invalid or expired Google OAuth state.')}`
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return Response.redirect(
      `${origin}/auth/callback?error=${encodeURIComponent('Google OAuth server credentials missing.')}`,
      302
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google-callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error_description || tokenJson.error || 'Google token exchange failed.');
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    const profile = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!userRes.ok || !profile.email || profile.email_verified === false) {
      throw new Error('Could not read verified email from Google profile.');
    }

    const role = state.role === 'officer' ? 'officer' : 'citizen';
    const next = state.next || (role === 'officer' ? '/officer' : '/dashboard');

    const session = await mintSupabaseSessionForUser({
      email: profile.email,
      fullName: profile.name || profile.email.split('@')[0],
      role,
      provider: 'google',
      avatarUrl: profile.picture,
    });

    const callbackUrl = new URL(`${origin}/auth/callback`);
    callbackUrl.searchParams.set('token_hash', session.tokenHash);
    callbackUrl.searchParams.set('type', 'magiclink');
    callbackUrl.searchParams.set('next', next);

    return redirectWithClear(callbackUrl.toString());
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google sign-in failed.';
    return redirectWithClear(
      `${origin}/auth/callback?error=${encodeURIComponent(message)}`
    );
  }
}
