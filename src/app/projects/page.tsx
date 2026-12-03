import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";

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
    <ViewTransition enter="page" exit="page" default="none">
      <div>
        <PageHeader title={t("title")} intro={t("intro")} />
        <section aria-label={t("title")} className="pt-8 pb-28 lg:pb-40">
          <div className="site-container">
            <ProjectList projects={projects} />
          </div>
        </section>
      </div>
    </ViewTransition>
  );
}
