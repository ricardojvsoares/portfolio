import type { Metadata } from "next";

import { AboutTeaser } from "@/components/home/about-teaser";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { getFeaturedProjects, getProfile, getSocials } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const profile = await getProfile();
  const featured = await getFeaturedProjects();
  const github = (await getSocials()).find((social) => social.id === "github");

  return (
    <>
      <Hero profile={profile} githubUrl={github?.href} />
      <SelectedWork projects={featured} />
      <AboutTeaser profile={profile} />
    </>
  );
}
