import Link from "next/link";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";

import { InView } from "@/components/motion/in-view";
import { Schematic } from "@/components/schematic/schematic";
import { getDiagram } from "@/data/diagrams";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

export type SheetLayout = "left" | "right" | "wide";

/**
 * A project as a drawing sheet: its schematic at size beside a title block. The whole sheet links
 * to the case study; hovering it lifts the paper and replays the request trace.
 */
export function ProjectSheet({ project, layout }: { project: Project; layout: SheetLayout }) {
  const t = useTranslations("Work");
  const diagram = getDiagram(project.slug);

  const drawing = diagram ? (
    <ViewTransition name={`schematic-${project.slug}`} share="morph" default="none">
      <div className="crop sheet px-4 py-5 sm:px-8 sm:py-8">
        <Schematic
          diagram={diagram}
          title={t("schematicOf", { title: project.title })}
          interactive={false}
        />
      </div>
    </ViewTransition>
  ) : null;

  const text = (
    <div className="min-w-0">
      <h3 className="max-w-[16ch] text-[clamp(1.75rem,1.4vw+1.2rem,2.6rem)] leading-[1.04]">
        <Link
          href={`/projects/${project.slug}`}
          className="outline-offset-8 lg:after:absolute lg:after:inset-0 lg:after:content-['']"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-5 max-w-[46ch] text-ink-2">{project.summary}</p>
      <dl className="set mt-8 text-sm">
        <Row label={t("year")}>
          <span className="tabular-nums">{project.year}</span>
        </Row>
        <Row label={t("kind")}>{project.kind}</Row>
        <Row label={t("stack")}>
          <ul translate="no" className="comma-list">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </Row>
      </dl>
      <p className="mt-6">
        <span className="draw-line pb-0.5 text-[0.9375rem] font-medium text-ink">{t("details")}</span>
      </p>
    </div>
  );

  return (
    <article className="group sheet-hover relative">
      {layout === "wide" && diagram ? (
        <ViewTransition name={`schematic-${project.slug}`} share="morph" default="none">
          <div className="crop sheet grid gap-x-[var(--gap-columns)] gap-y-10 px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8 lg:border-r lg:border-rule lg:pr-[var(--gap-columns)]">
              <Schematic
                diagram={diagram}
                title={t("schematicOf", { title: project.title })}
                interactive={false}
              />
            </div>
            <div className="min-w-0 lg:col-span-4 lg:self-end">{text}</div>
          </div>
        </ViewTransition>
      ) : (
        <div className="grid items-center gap-x-[var(--gap-columns)] gap-y-10 lg:grid-cols-12">
          <div
            className={cn(
              "min-w-0 lg:col-span-7",
              layout === "right" && "lg:order-2 lg:col-start-6",
            )}
          >
            {drawing}
          </div>
          <div
            className={cn(
              "min-w-0 lg:col-span-4",
              layout === "left" ? "lg:col-start-9" : "lg:order-1 lg:col-start-1",
            )}
          >
            {text}
          </div>
        </div>
      )}
    </article>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

/** Wraps a sheet in a scroll reveal. */
export function RevealSheet({ project, layout }: { project: Project; layout: SheetLayout }) {
  return (
    <InView>
      <ProjectSheet project={project} layout={layout} />
    </InView>
  );
}
