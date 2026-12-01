import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";
import { ProjectList } from "@/components/projects/project-list";
import type { Project } from "@/lib/content";

export function SelectedWork({ projects }: { projects: Project[] }) {
  const t = useTranslations("Home");

  return (
    <section aria-labelledby="selected-work" className="border-t border-border">
      <div className="site-container py-16 sm:py-24">
        <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-phosphor">{"// 01"}</p>
            <h2
              id="selected-work"
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              {t("selectedWork")}
            </h2>
            <p className="mt-3 text-foreground/80">{t("selectedWorkIntro")}</p>
          </div>
          <Link
            href="/projects"
            className="group inline-flex min-h-11 items-center gap-1.5 self-start font-mono text-sm text-foreground transition-colors duration-200 hover:text-phosphor sm:self-auto"
          >
            {t("allProjects")}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
        <ProjectList projects={projects} />
      </div>
    </section>
  );
}
