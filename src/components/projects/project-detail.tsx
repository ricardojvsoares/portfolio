import Link from "next/link";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";

import { InView } from "@/components/motion/in-view";
import { ArchitectureSheet } from "@/components/projects/architecture-sheet";
import { Schematic } from "@/components/schematic/schematic";
import { Button } from "@/components/ui/button";
import { getDiagram } from "@/data/diagrams";
import type { Project } from "@/lib/content";

export function ProjectDetail({ project }: { project: Project }) {
  const t = useTranslations("Work");
  const hero = useTranslations("Hero");
  const diagram = getDiagram(project.slug);
  const paragraphs = project.body.split(/\n\n+/).filter(Boolean);
  const layers = project.architecture ?? [];

  return (
    <ViewTransition enter="page" exit="page" default="none">
    <article>
      <header className="proof proof-fade pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="site-container">
          <Link href="/projects" className="link inline-flex min-h-11 items-center text-sm text-ink-2">
            {t("back")}
          </Link>

          <div className="mt-10 grid gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12 lg:items-end">
            <div className="min-w-0 lg:col-span-7">
              <h1 className="max-w-[22ch] text-display-s leading-[1.02]">{project.title}</h1>
              <p className="lead mt-6 text-ink-2">{project.summary}</p>
            </div>

            <div className="min-w-0 lg:col-span-4 lg:col-start-9">
              <dl className="set text-sm">
                <Fact label={t("kind")}>{project.kind}</Fact>
                <Fact label={t("year")}>
                  <span className="tabular-nums">{project.year}</span>
                </Fact>
                <Fact label={t("stack")}>
                  <ul translate="no" className="comma-list">
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </Fact>
              </dl>

              {project.links.repo || project.links.live ? (
                <div className="mt-8 flex flex-col gap-3 min-[26rem]:flex-row min-[26rem]:flex-wrap">
                  {project.links.repo ? (
                    <Button
                      render={<a href={project.links.repo} target="_blank" rel="noopener noreferrer" />}
                    >
                      {t("repo")}
                      <span className="sr-only">{t("opensInNewTab")}</span>
                    </Button>
                  ) : null}
                  {project.links.live ? (
                    <Button
                      render={<a href={project.links.live} target="_blank" rel="noopener noreferrer" />}
                      variant="outline"
                    >
                      {t("live")}
                      <span className="sr-only">{t("opensInNewTab")}</span>
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {diagram ? (
        <div className="site-container pb-24 lg:pb-32">
          <ViewTransition name={`schematic-${project.slug}`} share="morph" default="none">
            <div className="crop sheet px-4 pt-5 pb-3 sm:px-10 sm:pt-10">
              <Schematic
                diagram={diagram}
                title={t("schematicOf", { title: project.title })}
                traceLabel={hero("trace")}
              />
            </div>
          </ViewTransition>
        </div>
      ) : null}

      <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-20 pt-8 pb-24 lg:grid-cols-12 lg:pb-36">
        <section aria-labelledby="overview" className="min-w-0 lg:col-span-7">
          <h2 id="overview">{t("overview")}</h2>
          <div className="mt-10 space-y-6 text-[1.0625rem] leading-[1.65] text-ink-2">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} className="max-w-[65ch]">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {project.highlights.length > 0 ? (
          <section aria-labelledby="highlights" className="min-w-0 lg:col-span-4 lg:col-start-9">
            <h2 id="highlights" className="text-title">
              {t("highlights")}
            </h2>
            <ul className="set mt-6">
              {project.highlights.map((item) => (
                <li key={item} className="py-4 text-ink-2">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {layers.length > 0 ? (
        <section aria-labelledby="architecture" className="bg-paper-2 py-20 lg:py-30">
          <div className="site-container">
            <h2 id="architecture">{t("architecture")}</h2>
            <InView className="mt-16">
            <ArchitectureSheet
              layers={layers}
              heading={
                <>
                  <p className="font-display text-title leading-tight text-ink">{project.title}</p>
                  <p className="shrink-0 text-sm text-muted tabular-nums">{project.year}</p>
                </>
              }
            />
            </InView>
          </div>
        </section>
      ) : null}
    </article>
    </ViewTransition>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}
