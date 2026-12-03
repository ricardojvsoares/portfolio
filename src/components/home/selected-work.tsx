import Link from "next/link";
import { useTranslations } from "next-intl";

import { ProjectList } from "@/components/projects/project-list";
import type { Project } from "@/lib/content";

export function SelectedWork({ projects }: { projects: Project[] }) {
  const t = useTranslations("Home");

  return (
    <section aria-labelledby="selected-work" className="py-24 lg:py-40">
      <div className="site-container">
        <div className="grid gap-x-[var(--gap-columns)] gap-y-6 border-t border-ink pt-8 lg:grid-cols-12 lg:items-baseline">
          <h2 id="selected-work" className="lg:col-span-6">
            {t("selectedWork")}
          </h2>
          <div className="flex flex-col gap-4 lg:col-span-4 lg:col-start-9">
            <p className="text-ink-2">{t("selectedWorkIntro")}</p>
            <Link href="/projects" className="draw-line w-fit pb-0.5 font-medium text-ink">
              {t("allProjects")}
            </Link>
          </div>
        </div>
        <div className="mt-20 lg:mt-28">
          <ProjectList projects={projects} />
        </div>
      </div>
    </section>
  );
}
