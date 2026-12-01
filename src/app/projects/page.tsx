import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/layout/page-header";
import { ProjectList } from "@/components/projects/project-list";
import { getProjects } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Work");
  const meta = await getTranslations("Meta");
  return {
    title: t("title"),
    description: meta("workDescription"),
    alternates: { canonical: "/projects" },
    openGraph: { title: t("title"), description: meta("workDescription"), url: "/projects" },
  };
}

export default async function ProjectsPage() {
  const projects = await getProjects();
  const t = await getTranslations("Work");

  return (
    <div className="site-container py-10 sm:py-16">
      <PageHeader eyebrow="~/projects" title={t("title")} intro={t("intro")} />
      <div className="mt-12">
        <ProjectList projects={projects} />
      </div>
    </div>
  );
}
