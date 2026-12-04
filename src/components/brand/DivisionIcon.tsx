import { BriefcaseBusiness, Building2, Cpu, GraduationCap, HardHat, Wrench, type LucideProps } from "lucide-react";
import type { DivisionId } from "@/types/content";

const icons: Record<DivisionId, React.ComponentType<LucideProps>> = {
  technologies: Cpu,
  academy: GraduationCap,
  "computer-lab": Wrench,
  enterprise: BriefcaseBusiness,
  "real-estate": Building2,
  construction: HardHat,
};

export function DivisionIcon({ id, ...props }: { id: DivisionId } & LucideProps) {
  const Icon = icons[id];
  return <Icon strokeWidth={1.5} aria-hidden="true" {...props} />;
}
