import type { Metadata } from "next";

import { About } from "@/components/journey/about";
import { Experience } from "@/components/journey/experience";
import { Origin } from "@/components/journey/origin";
import { Projects } from "@/components/journey/projects";
import { Technologies } from "@/components/journey/technologies";
import { getProfile, getProjects } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const profile = await getProfile();
  const projects = await getProjects();
  const places = Object.fromEntries([
    ...projects.map((project) => [project.slug, project.title]),
    ...profile.experience.map((job) => [job.id, job.organisation]),
  ]);

  return (
    <>
      <Origin profile={profile} />
      <Projects projects={projects} />
      <Experience profile={profile} />
      <Technologies places={places} />
      <About about={profile.about} />
    </>
  );
}
