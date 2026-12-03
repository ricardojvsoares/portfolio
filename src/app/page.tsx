import type { Metadata } from "next";
import { ViewTransition } from "react";

import { AboutTeaser } from "@/components/home/about-teaser";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { getDiagram } from "@/data/diagrams";
import { getFeaturedProjects, getProfile } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const profile = await getProfile();
  const featured = await getFeaturedProjects();
  // The hero draws the first featured project that has a drawing.
  const drawn = featured.find((project) => getDiagram(project.slug));

  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>
        <Hero profile={profile} project={drawn} diagram={drawn ? getDiagram(drawn.slug) : undefined} />
        <SelectedWork projects={featured.filter((project) => project.slug !== drawn?.slug)} />
        <AboutTeaser profile={profile} />
      </div>
    </ViewTransition>
  );
}
