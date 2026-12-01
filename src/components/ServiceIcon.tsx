import {
  Briefcase,
  Building2,
  Car,
  FileBadge,
  GraduationCap,
  HeartHandshake,
  Home,
  Landmark,
  ShieldCheck,
  Stethoscope,
  Store,
  Wallet,
} from 'lucide-react';
import type { GovernmentService } from '../types/civic';

const ICON_MAP = {
  FileBadge,
  Wallet,
  ShieldCheck,
  Home,
  Briefcase,
  Store,
  Building2,
  Car,
  HeartHandshake,
  Stethoscope,
  GraduationCap,
  Landmark,
};

export function ServiceIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: GovernmentService['iconName'];
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? FileBadge;
  return <Icon className={className} aria-hidden="true" />;
}
