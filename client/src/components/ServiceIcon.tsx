import {
  Briefcase,
  Car,
  Disc,
  RefreshCw,
  ShieldCheck,
  Siren,
  Truck,
  Wrench,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Truck,
  Siren,
  Disc,
  RefreshCw,
  ShieldCheck,
  Car,
  Briefcase,
  Wrench,
};

export function ServiceIcon({ name, className = 'h-6 w-6' }: { name?: string; className?: string }) {
  const Icon = (name && ICON_MAP[name]) || Wrench;
  return <Icon className={className} />;
}
