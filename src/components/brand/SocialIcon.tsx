import { Facebook, Instagram, Linkedin, Twitter, Youtube, type LucideProps } from "lucide-react";

const icons = {
  linkedin: Linkedin,
  facebook: Facebook,
  instagram: Instagram,
  x: Twitter,
  youtube: Youtube,
} as const;

export function SocialIcon({ id, ...props }: { id: keyof typeof icons } & LucideProps) {
  const Icon = icons[id];
  return <Icon strokeWidth={1.6} aria-hidden="true" {...props} />;
}
