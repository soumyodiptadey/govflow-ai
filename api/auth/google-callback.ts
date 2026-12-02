import {
  getRequestOrigin,
  mintSupabaseSessionForUser,
  verifyStatePayload,
} from '../_supabaseAdmin.js';

export async function GET(request: Request): Promise<Response> {
  const origin = getRequestOrigin(request);
  const reqUrl = new URL(request.url);

  const oauthError = reqUrl.searchParams.get('error');
  if (oauthError) {
    return Response.redirect(
      `${origin}/auth/callback?error=${encodeURIComponent(oauthError)}`,
      302
    );
  }

  const code = reqUrl.searchParams.get('code');
  const rawState = reqUrl.searchParams.get('state') ?? '';
  const state = verifyStatePayload(rawState);

  if (!code || !state) {
    return Response.redirect(
      `${origin}/auth/callback?error=${encodeURIComponent('Invalid or expired Google OAuth state.')}`,
      302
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
      name?: string;
      picture?: string;
    };

    if (!userRes.ok || !profile.email) {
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

    return Response.redirect(callbackUrl.toString(), 302);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google sign-in failed.';
    return Response.redirect(
      `${origin}/auth/callback?error=${encodeURIComponent(message)}`,
      302
    );
  }
}
