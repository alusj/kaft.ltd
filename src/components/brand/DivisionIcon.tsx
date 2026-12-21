import {
  HeartPulse,
  Scale,
  BriefcaseBusiness,
  Building2,
  Cpu,
  GraduationCap,
  HardHat,
  Wrench,
  type LucideProps,
} from "lucide-react";

const icons: Record<string, React.ComponentType<LucideProps>> = {
  health: HeartPulse,
  legal: Scale,
  technologies: Cpu,
  academy: GraduationCap,
  "computer-lab": Wrench,
  enterprise: BriefcaseBusiness,
  "real-estate": Building2,
  construction: HardHat,
};

export function DivisionIcon({ id, ...props }: { id: string } & LucideProps) {
  const Icon = icons[id] ?? BriefcaseBusiness;
  return <Icon strokeWidth={1.5} aria-hidden="true" {...props} />;
}
