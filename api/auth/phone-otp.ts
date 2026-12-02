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

async function trySendTwilioSms(phone: string, otp: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !authToken || !from) return false;

  const body = new URLSearchParams({
    To: phone,
    From: from,
    Body: `Your GovFlow Ai verification code is ${otp}. Valid for 5 minutes.`,
  });

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  return res.ok;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = (await request.json()) as {
      action?: 'send' | 'verify';
      phone?: string;
      otp?: string;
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
    const fullName =
      payload.fullName?.trim() || `Citizen ${phone.slice(-4)}`;

    if (payload.action === 'send') {
      const otp = String(crypto.randomInt(100000, 999999));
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

      const smsDelivered = await trySendTwilioSms(phone, otp).catch(() => false);
      if (smsDelivered) {
        return Response.json({
          ok: true,
          mode: 'sms',
          message: `6-digit SMS OTP sent to ${phone}.`,
        });
      }

      return Response.json({
        ok: true,
        mode: 'sandbox',
        demoOtp: otp,
        message: `OTP generated and saved for ${phone}. (SMS gateway is in sandbox mode — use code ${otp} below.)`,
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
            { ok: false, error: 'No active OTP found for this number. Request a new OTP.' },
            { status: 400 }
          );
        }

        if (new Date(storedRow.expires_at).getTime() < Date.now()) {
          await client.query('delete from public.phone_otp_codes where phone = $1', [phone]);
          return Response.json(
            { ok: false, error: 'OTP expired. Please request a new code.' },
            { status: 400 }
          );
        }

        if (storedRow.attempts >= 5) {
          return Response.json(
            { ok: false, error: 'Too many invalid attempts. Request a new OTP.' },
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
