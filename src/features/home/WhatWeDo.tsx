import { SectionHeading } from "@/components/ui/Section";
import { ImageSlides } from "@/components/media/ImageSlides";
import { introSlides } from "@/content/slides";

/** Photo introduction to the areas KAFT works in, right after the hero. */
export function WhatWeDo() {
  return (
    <section className="bg-mist py-20 lg:py-24" aria-labelledby="what-we-do-title">
      <div className="container-site">
        <SectionHeading
          eyebrow="What we do"
          title={<span id="what-we-do-title">One company, many professions.</span>}
          intro="Technology is where we start. These are the areas we are building towards, one division at a time."
          align="split"
        />
        <ImageSlides slides={introSlides} label="What KAFT does" className="mt-12" />
      </div>
    </section>
  );
}
