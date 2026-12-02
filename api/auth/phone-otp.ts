import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import {
  createPgClient,
  getServerSigningSecret,
  mintSupabaseSessionForUser,
} from '../_supabaseAdmin.js';

function hashOtp(phone: string, otp: string): string {
  return crypto
    .createHmac('sha256', getServerSigningSecret())
    .update(`${phone}:${otp}`)
    .digest('hex');
}

function normalizePhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s()-]/g, '');
  if (!/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

interface SmsSendResult {
  sent: boolean;
  provider?: string;
  mode?: 'server_otp' | 'twilio_verify' | 'supabase_sms';
  failureReason?: string;
}

async function trySendTwilioVerify(phone: string): Promise<SmsSendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID;
  if (!sid || !authToken || !verifySid) return { sent: false };

  const params = new URLSearchParams({ To: phone, Channel: 'sms' });
  const res = await fetch(`https://verify.twilio.com/v2/Services/${verifySid}/Verifications`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (res.ok) {
    return { sent: true, provider: 'twilio_verify', mode: 'twilio_verify' };
  }
  const errBody = (await res.json().catch(() => null)) as { message?: string } | null;
  return {
    sent: false,
    failureReason: errBody?.message || `Twilio Verify returned HTTP ${res.status}`,
  };
}

async function checkTwilioVerifyCode(phone: string, code: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID;
  if (!sid || !authToken || !verifySid) return false;

  const params = new URLSearchParams({ To: phone, Code: code });
  const res = await fetch(`https://verify.twilio.com/v2/Services/${verifySid}/VerificationCheck`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!res.ok) return false;
  const data = (await res.json().catch(() => null)) as { status?: string } | null;
  return data?.status === 'approved';
}

async function trySendTwilioSms(phone: string, otp: string): Promise<SmsSendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;

  if (!sid || !authToken || (!from && !messagingServiceSid)) {
    return { sent: false };
  }

  const params = new URLSearchParams({
    To: phone,
    Body: `Your GovFlow Ai verification code is ${otp}. Valid for 5 minutes.`,
  });
  if (messagingServiceSid) {
    params.set('MessagingServiceSid', messagingServiceSid);
  } else if (from) {
    params.set('From', from);
  }

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (res.ok) {
    return { sent: true, provider: 'twilio', mode: 'server_otp' };
  }

  const errBody = (await res.json().catch(() => null)) as { message?: string } | null;
  return {
    sent: false,
    failureReason: errBody?.message || `Twilio returned HTTP ${res.status}`,
  };
}

async function trySendFast2Sms(phone: string, otp: string): Promise<SmsSendResult> {
  const apiKey = process.env.FAST2SMS_API_KEY;
  if (!apiKey) return { sent: false };

  const indianDigits = phone.startsWith('+91') ? phone.slice(3) : phone.replace(/^\+/, '');
  if (!/^\d{10}$/.test(indianDigits)) {
    return { sent: false, failureReason: 'Fast2SMS supports 10-digit Indian (+91) numbers.' };
  }

  const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      route: 'otp',
      variables_values: otp,
      numbers: indianDigits,
    }),
  });

  if (res.ok) {
    const data = (await res.json().catch(() => null)) as {
      return?: boolean;
      message?: string[] | string;
    } | null;
    if (data?.return) {
      return { sent: true, provider: 'fast2sms', mode: 'server_otp' };
    }
    return {
      sent: false,
      failureReason: Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Fast2SMS failed',
    };
  }
  return { sent: false, failureReason: `Fast2SMS returned HTTP ${res.status}` };
}

async function trySendMsg91(phone: string, otp: string): Promise<SmsSendResult> {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;
  if (!authKey || !templateId) return { sent: false };

  const mobile = phone.replace(/^\+/, '');
  const res = await fetch(
    `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(templateId)}&mobile=${encodeURIComponent(mobile)}&otp=${encodeURIComponent(otp)}`,
    {
      method: 'POST',
      headers: { authkey: authKey, 'Content-Type': 'application/json' },
    }
  );
  if (res.ok) {
    return { sent: true, provider: 'msg91', mode: 'server_otp' };
  }
  return { sent: false, failureReason: `MSG91 returned HTTP ${res.status}` };
}

async function trySupabasePhoneOtp(
  phone: string,
  fullName: string,
  role: 'citizen' | 'officer'
): Promise<SmsSendResult> {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anonKey) return { sent: false };

  const pub = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await pub.auth.signInWithOtp({
    phone,
    options: { data: { full_name: fullName, role } },
  });

  if (!error) {
    return { sent: true, provider: 'supabase', mode: 'supabase_sms' };
  }

  const msg = error.message;
  if (msg.includes('572006')) {
    return {
      sent: false,
      failureReason:
        'Twilio Trial blocked the custom SMS body (Error 572006). In Supabase Auth → Providers → Phone, switch SMS Provider from "Twilio" to "Twilio Verify" (using a Twilio Verify Service SID) or upgrade your Twilio account.',
    };
  }
  if (msg.includes('572002')) {
    return {
      sent: false,
      failureReason:
        'Twilio Trial error 572002: Add this recipient phone number under Twilio Console → Verified Caller IDs, or switch to Twilio Verify / upgrade Twilio.',
    };
  }
  return { sent: false, failureReason: msg };
}

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = (await request.json()) as {
      action?: 'send' | 'verify';
      phone?: string;
      otp?: string;
      mode?: 'server_otp' | 'twilio_verify' | 'supabase_sms';
      fullName?: string;
      role?: 'citizen' | 'officer';
    };

    const phone = normalizePhone(payload.phone ?? '');
    if (!phone) {
      return Response.json(
        { ok: false, error: 'Enter a valid mobile number with country code (e.g. +919876543210).' },
        { status: 400 }
      );
    }

    const role = payload.role === 'officer' ? 'officer' : 'citizen';
    const fullName = payload.fullName?.trim() || `Citizen ${phone.slice(-4)}`;

    if (payload.action === 'send') {
      const otp = String(crypto.randomInt(100000, 999999));

      const providers: (() => Promise<SmsSendResult>)[] = [
        () => trySendTwilioVerify(phone),
        () => trySendTwilioSms(phone, otp),
        () => trySendFast2Sms(phone, otp),
        () => trySendMsg91(phone, otp),
        () => trySupabasePhoneOtp(phone, fullName, role),
      ];

      let chosen: SmsSendResult | null = null;
      let lastFailure: string | undefined;

      for (const runProvider of providers) {
        const result = await runProvider().catch((err) => ({
          sent: false,
          failureReason: err instanceof Error ? err.message : 'SMS gateway failed',
        }));
        if (result.sent) {
          chosen = result;
          break;
        }
        if (result.failureReason) lastFailure = result.failureReason;
      }

      if (!chosen) {
        return Response.json(
          {
            ok: false,
            needsSmsProvider: true,
            error:
              lastFailure ||
              'No active SMS provider is configured. Configure Twilio Verify in Supabase Phone Auth or add Fast2SMS / MSG91 / Twilio credentials in Vercel.',
          },
          { status: 503 }
        );
      }

      if (chosen.mode === 'server_otp') {
        const otpHash = hashOtp(phone, otp);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

        const client = createPgClient();
        try {
          await client.connect();
          await client.query(
            `
            insert into public.phone_otp_codes (phone, otp_hash, full_name, role, attempts, expires_at)
            values ($1, $2, $3, $4, 0, $5)
            on conflict (phone) do update
              set otp_hash = excluded.otp_hash,
                  full_name = excluded.full_name,
                  role = excluded.role,
                  attempts = 0,
                  expires_at = excluded.expires_at,
                  created_at = now()
            `,
            [phone, otpHash, fullName, role, expiresAt]
          );
        } finally {
          await client.end().catch(() => {});
        }
      }

      return Response.json({
        ok: true,
        mode: chosen.mode,
        provider: chosen.provider,
        message: `6-digit verification code sent via SMS to ${phone}.`,
      });
    }

    if (payload.action === 'verify') {
      const otp = (payload.otp ?? '').trim();
      if (!/^\d{6}$/.test(otp)) {
        return Response.json(
          { ok: false, error: 'Enter the 6-digit verification code.' },
          { status: 400 }
        );
      }

      if (payload.mode === 'twilio_verify') {
        const approved = await checkTwilioVerifyCode(phone, otp);
        if (!approved) {
          return Response.json(
            { ok: false, error: 'Invalid or expired 6-digit SMS code.' },
            { status: 400 }
          );
        }

        const digitsOnly = phone.replace(/\D/g, '');
        const session = await mintSupabaseSessionForUser({
          email: `phone_${digitsOnly}@phone.govflow.local`,
          phone,
          fullName,
          role,
          provider: 'phone',
        });

        return Response.json({
          ok: true,
          tokenHash: session.tokenHash,
          type: 'magiclink',
        });
      }

      interface OtpRow {
        otp_hash: string;
        full_name: string;
        role: 'citizen' | 'officer';
        attempts: number;
        expires_at: string;
      }

      const client = createPgClient();
      let storedRow: OtpRow | null = null;

      try {
        await client.connect();
        const res = await client.query(
          'select otp_hash, full_name, role, attempts, expires_at from public.phone_otp_codes where phone = $1 limit 1',
          [phone]
        );
        storedRow = (res.rows[0] as OtpRow | undefined) ?? null;

        if (!storedRow) {
          return Response.json(
            { ok: false, error: 'No active OTP found for this number. Request a new SMS OTP.' },
            { status: 400 }
          );
        }

        if (new Date(storedRow.expires_at).getTime() < Date.now()) {
          await client.query('delete from public.phone_otp_codes where phone = $1', [phone]);
          return Response.json(
            { ok: false, error: 'OTP expired. Please request a new SMS code.' },
            { status: 400 }
          );
        }

        if (storedRow.attempts >= 5) {
          return Response.json(
            { ok: false, error: 'Too many invalid attempts. Request a new SMS code.' },
            { status: 429 }
          );
        }

        const expectedHash = hashOtp(phone, otp);
        const a = Buffer.from(storedRow.otp_hash, 'hex');
        const b = Buffer.from(expectedHash, 'hex');
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
          await client.query(
            'update public.phone_otp_codes set attempts = attempts + 1 where phone = $1',
            [phone]
          );
          return Response.json(
            { ok: false, error: 'Invalid 6-digit OTP code.' },
            { status: 400 }
          );
        }

        await client.query('delete from public.phone_otp_codes where phone = $1', [phone]);
      } finally {
        await client.end().catch(() => {});
      }

      const digitsOnly = phone.replace(/\D/g, '');
      const syntheticEmail = `phone_${digitsOnly}@phone.govflow.local`;

      const session = await mintSupabaseSessionForUser({
        email: syntheticEmail,
        phone,
        fullName: storedRow?.full_name || fullName,
        role: storedRow?.role || role,
        provider: 'phone',
      });

      return Response.json({
        ok: true,
        tokenHash: session.tokenHash,
        type: 'magiclink',
      });
    }

    return Response.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Phone OTP service failed.';
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
