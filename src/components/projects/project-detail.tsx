import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ArchitecturePanel } from "@/components/projects/architecture-panel";
import { Button } from "@/components/ui/button";
import type { Project } from "@/lib/content";

export function ProjectDetail({ project }: { project: Project }) {
  const t = useTranslations("Work");
  const paragraphs = project.body.split(/\n\n+/).filter(Boolean);

  return (
    <article className="site-container py-10 sm:py-16">
      <Link
        href="/projects"
        className="group inline-flex min-h-11 items-center gap-1.5 font-mono text-sm text-muted-foreground transition-colors duration-200 hover:text-phosphor"
      >
        <ArrowLeft
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
        />
        {t("back")}
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="font-mono text-xs text-muted-foreground sm:text-sm">
          <span className="text-phosphor">{project.kind}</span>
          {" · "}
          <span className="tabular-nums">{project.year}</span>
        </p>
        <h1 className="font-display mt-3 text-4xl leading-[1.05] font-semibold tracking-tight text-foreground sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-foreground/90">
          {project.summary}
        </p>

        <ul
          aria-label={t("stack")}
          className="mt-6 flex flex-wrap gap-1.5 font-mono text-xs text-foreground sm:text-sm"
        >
          {project.tags.map((tag) => (
            <li
              key={tag}
              translate="no"
              className="rounded border border-border bg-card/70 px-2 py-0.5"
            >
              {tag}
            </li>
          ))}
        </ul>

        {project.links.repo || project.links.live ? (
          <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
            {project.links.repo ? (
              <Button
                render={
                  <a href={project.links.repo} target="_blank" rel="noopener noreferrer" />
                }
                size="lg"
                className="h-11 rounded-md px-5"
              >
                {t("repo")}
                <ArrowUpRight aria-hidden="true" />
                <span className="sr-only">{t("opensInNewTab")}</span>
              </Button>
            ) : null}
            {project.links.live ? (
              <Button
                render={
                  <a href={project.links.live} target="_blank" rel="noopener noreferrer" />
                }
                variant="outline"
                size="lg"
                className="h-11 rounded-md border-foreground/20 bg-card/60 px-5"
              >
                {t("live")}
                <ArrowUpRight aria-hidden="true" />
                <span className="sr-only">{t("opensInNewTab")}</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </header>

      <div className="mt-14 grid gap-12 border-t border-border pt-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="overview">
          <h2
            id="overview"
            className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            {t("overview")}
          </h2>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-foreground/90">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </section>

        {project.highlights.length > 0 ? (
          <section
            aria-labelledby="highlights"
            className="h-fit rounded-xl border border-border bg-card/70 p-5 backdrop-blur-sm sm:p-6"
          >
            <h2
              id="highlights"
              className="font-mono text-sm tracking-wide text-phosphor"
            >
              {t("highlights")}
            </h2>
            <ul className="mt-5 space-y-3">
              {project.highlights.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-phosphor"
                  />
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {project.architecture ? (
        <ArchitecturePanel layers={project.architecture} />
      ) : null}
    </article>
  );
}
