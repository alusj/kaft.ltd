import { Seo } from "@/components/seo/Seo";
import { Team } from "@/features/home/Team";
import { Hero } from "@/features/home/Hero";
import { WhatWeDo } from "@/features/home/WhatWeDo";
import { AboutIntro } from "@/features/home/AboutIntro";
import { DivisionsGrid } from "@/features/home/DivisionsGrid";
import { Vision } from "@/features/home/Vision";
import { ProjectsShowcase } from "@/features/home/ProjectsShowcase";
import { PartnershipCta } from "@/features/home/PartnershipCta";
import { NewsletterBand } from "@/features/home/NewsletterBand";
import { ContactSection } from "@/features/home/ContactSection";

export default function HomePage() {
  return (
    <>
      <Seo />
      <Hero />
      <WhatWeDo />
      <AboutIntro />
      <DivisionsGrid />
      <Vision />
      <ProjectsShowcase />
      <Team />
      <PartnershipCta />
      <ContactSection />
      <NewsletterBand />
    </>
  );
}
