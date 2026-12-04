import { ApplicationRecord, GovernmentService } from '../types/civic';
import { generateAssistantResponse } from './verificationEngine';

export interface WapaSupportReply {
  text: string;
  actionLink?: {
    label: string;
    to: string;
  };
  switchToTicket?: boolean;
  quickReplies: string[];
}

export function generateWapaSupportResponse(
  rawMessage: string,
  services: GovernmentService[],
  applications: ApplicationRecord[]
): WapaSupportReply {
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();

  if (
    lower.includes('ticket') ||
    lower.includes('human') ||
    lower.includes('agent') ||
    lower.includes('support team') ||
    lower.includes('complaint') ||
    lower.includes('escalat')
  ) {
    return {
      text: 'I can connect you with our support team right away. Switch to the "Raise Support Ticket" tab here—or click below—to log your issue with an instant WAPA-SUP reference ID.',
      switchToTicket: true,
      quickReplies: [
        'Check status of GOV-2026-DRV-1042',
        'Google login or Phone OTP help',
      ],
    };
  }

  if (
    lower.includes('google') ||
    lower.includes('otp') ||
    lower.includes('sms') ||
    lower.includes('login') ||
    lower.includes('sign in') ||
    lower.includes('account')
  ) {
    return {
      text: 'You can sign in using Google Sign-In or Mobile OTP (+91). For Google OAuth in production, ensure the callback URI is allowed in Google Cloud Console. For SMS OTP outside trial templates, make sure your Twilio Verify, Fast2SMS, or MSG91 keys are active in Vercel & Supabase settings.',
      actionLink: { label: 'Open Citizen Portal', to: '/dashboard' },
      quickReplies: [
        'How do I verify my identity & upload a profile photo?',
        'Raise a support ticket',
      ],
    };
  }

  if (
    lower.includes('photo') ||
    lower.includes('avatar') ||
    lower.includes('profile picture') ||
    lower.includes('vault') ||
    lower.includes('kyc') ||
    lower.includes('verify my identity')
  ) {
    return {
      text: 'You can update your profile photo and manage verified KYC documents inside the Identity Vault. Just click "Change Photo" or upload a PNG/JPG/WebP image—it updates across your Citizen Dashboard and sidebar immediately.',
      actionLink: { label: 'Open Identity Vault', to: '/identity' },
      quickReplies: [
        'Official .gov.in portal & INR fees',
        'Check status of GOV-2026-DRV-1042',
      ],
    };
  }

  if (
    lower.includes('portal') ||
    lower.includes('gov.in') ||
    lower.includes('inr') ||
    lower.includes('fee') ||
    lower.includes('rupee') ||
    lower.includes('₹')
  ) {
    return {
      text: 'All citizen service fees and income thresholds across GovFlow Ai are listed in Indian Rupees (₹). Every service card also includes a verified "Official Portal" link routing directly to portals like Parivahan Sewa, Passport Seva, UIDAI, and UMANG.',
      actionLink: { label: 'Browse Services Catalogue', to: '/services' },
      quickReplies: [
        'I want to apply for an income certificate',
        'Check status of GOV-2026-DRV-1042',
      ],
    };
  }

  const assistantReply = generateAssistantResponse(msg, 'en', services, applications);

  const actionLink = assistantReply.suggestedServiceId
    ? { label: 'Apply in Services Catalogue', to: `/services?q=${encodeURIComponent(msg)}` }
    : lower.includes('status') || lower.includes('track') || /GOV-\d{4}-[A-Z]{3}-\d{4}/i.test(msg)
      ? { label: 'Open Live Tracking', to: '/tracking' }
      : { label: 'Open Full AI Assistant', to: '/assistant' };

  return {
    text: assistantReply.text,
    actionLink,
    quickReplies: assistantReply.quickReplies ?? [
      'Google login or Phone OTP help',
      'Official .gov.in portal & INR fees',
    ],
  };
}

export function createSupportTicketRef(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `WAPA-SUP-${num}`;
}
