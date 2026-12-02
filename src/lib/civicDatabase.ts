import type { User } from '@supabase/supabase-js';
import type { ApplicationRecord, UserRole, VaultDocument } from '../types/civic';
import { supabase } from './supabase';

export interface DbUserProfile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  auth_provider: string;
  civic_id_masked: string;
  verification_state: string;
  avatar_url: string | null;
  last_login_at: string;
}

export interface DbLoginEvent {
  id: string;
  user_id: string;
  login_method: string;
  identifier: string;
  role: string;
  created_at: string;
}

export function maskPhoneNumber(phone?: string | null): string {
  if (!phone) return '+91 •••••-••419';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '••••-••••';
  return `${phone.startsWith('+') ? '+' : ''}${'•'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export async function syncUserProfileOnLogin(
  user: User,
  loginMethod: string,
  roleOverride?: UserRole
): Promise<DbUserProfile | null> {
  if (!supabase) return null;

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const appMeta = (user.app_metadata ?? {}) as Record<string, unknown>;
  const rawEmail = user.email ?? null;
  const displayEmail = rawEmail && rawEmail.endsWith('@phone.govflow.local') ? null : rawEmail;
  const phoneValue = user.phone ?? (meta.phone as string | undefined) ?? null;
  const provider =
    (meta.auth_provider as string | undefined) ||
    (appMeta.provider as string | undefined) ||
    (loginMethod.includes('google') ? 'google' : loginMethod.includes('phone') ? 'phone' : 'email');

  const fullName =
    (meta.full_name as string | undefined) ||
    (meta.name as string | undefined) ||
    displayEmail?.split('@')[0] ||
    (phoneValue ? `Citizen ${phoneValue.slice(-4)}` : 'Verified Citizen');

  const role: UserRole =
    roleOverride ?? (meta.role === 'officer' ? 'officer' : 'citizen');

  const avatarUrl =
    (meta.avatar_url as string | undefined) ||
    (meta.picture as string | undefined) ||
    null;

  const { data: existingProfile } = await supabase
    .from('user_profiles')
    .select('avatar_url')
    .eq('id', user.id)
    .maybeSingle();

  const effectiveAvatar =
    (existingProfile as { avatar_url?: string | null } | null)?.avatar_url || avatarUrl;

  const profilePayload = {
    id: user.id,
    full_name: fullName,
    email: displayEmail,
    phone: phoneValue,
    role,
    auth_provider: provider,
    avatar_url: effectiveAvatar,
    last_login_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data: profileData } = await supabase
    .from('user_profiles')
    .upsert(profilePayload, { onConflict: 'id' })
    .select('*')
    .single();

  const identifier = displayEmail ?? (phoneValue ? maskPhoneNumber(phoneValue) : user.id.slice(0, 8));

  await supabase.from('login_events').insert({
    user_id: user.id,
    login_method: loginMethod,
    identifier,
    role,
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 160) : null,
  });

  return (profileData as DbUserProfile | null) ?? null;
}

export async function uploadUserAvatar(
  userId: string,
  blob: Blob,
  fallbackDataUrl: string
): Promise<string> {
  if (!supabase) return fallbackDataUrl;

  let nextUrl = fallbackDataUrl;
  const objectPath = `${userId}/avatar-${Date.now()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(objectPath, blob, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (!uploadError) {
    const { data: publicData } = supabase.storage.from('avatars').getPublicUrl(objectPath);
    if (publicData?.publicUrl) {
      nextUrl = publicData.publicUrl;
    }
  }

  await supabase
    .from('user_profiles')
    .update({ avatar_url: nextUrl, updated_at: new Date().toISOString() })
    .eq('id', userId);

  // Only store short HTTPS URLs in JWT user_metadata to keep tokens lightweight
  if (nextUrl.startsWith('http')) {
    await supabase.auth.updateUser({ data: { avatar_url: nextUrl } }).catch(() => {});
  }

  return nextUrl;
}

export async function clearUserAvatar(userId: string): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('user_profiles')
    .update({ avatar_url: null, updated_at: new Date().toISOString() })
    .eq('id', userId);
  await supabase.auth.updateUser({ data: { avatar_url: null } }).catch(() => {});
}

export async function fetchUserLoginHistory(userId: string): Promise<DbLoginEvent[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('login_events')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10);
  return (data as DbLoginEvent[] | null) ?? [];
}

export async function fetchUserApplications(userId: string): Promise<ApplicationRecord[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('user_applications')
    .select('record')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (!data) return [];
  return data.map((row: { record: ApplicationRecord }) => row.record);
}

export async function upsertUserApplication(
  userId: string,
  app: ApplicationRecord
): Promise<void> {
  if (!supabase) return;
  await supabase.from('user_applications').upsert(
    {
      id: app.id,
      user_id: userId,
      service_id: app.serviceId,
      service_name: app.serviceName,
      status: app.status,
      record: app,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
}

export async function fetchUserVaultDocuments(userId: string): Promise<VaultDocument[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('user_vault_documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (!data) return [];
  return data.map((row: Record<string, unknown>) => ({
    id: String(row.id),
    name: String(row.name),
    issuer: String(row.issuer),
    verifiedAt: String(row.verified_at),
    expiresAt: String(row.expires_at),
    status: (row.status as VaultDocument['status']) ?? 'Verified',
    maskedNumber: String(row.masked_number),
    fileSize: String(row.file_size),
  }));
}

export async function insertUserVaultDocument(
  userId: string,
  doc: VaultDocument,
  portalName?: string,
  portalUrl?: string
): Promise<void> {
  if (!supabase) return;
  await supabase.from('user_vault_documents').insert({
    id: doc.id,
    user_id: userId,
    name: doc.name,
    issuer: doc.issuer,
    portal_name: portalName ?? null,
    portal_url: portalUrl ?? null,
    status: doc.status,
    masked_number: doc.maskedNumber,
    verified_at: doc.verifiedAt,
    expires_at: doc.expiresAt,
    file_size: doc.fileSize,
  });
}
