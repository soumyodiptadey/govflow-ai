import crypto from 'node:crypto';
import { getRequestOrigin, signStatePayload } from '../_supabaseAdmin.js';

export async function GET(request: Request): Promise<Response> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const origin = getRequestOrigin(request);

  if (!clientId) {
    return Response.redirect(
      `${origin}/auth/callback?error=${encodeURIComponent('GOOGLE_CLIENT_ID is not configured on the server.')}`,
      302
    );
  }

  const reqUrl = new URL(request.url);
  const role = reqUrl.searchParams.get('role') === 'officer' ? 'officer' : 'citizen';
  const next = role === 'officer' ? '/officer' : '/dashboard';

  const state = signStatePayload({
    role,
    next,
    nonce: crypto.randomBytes(12).toString('hex'),
  });

  const redirectUri = `${origin}/api/auth/google-callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state,
  });

  return Response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`, 302);
}
