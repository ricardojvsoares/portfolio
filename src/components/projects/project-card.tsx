import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Project } from "@/lib/content";

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const t = useTranslations("Work");

  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-border bg-card/70 p-5 backdrop-blur-sm transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-phosphor/50 hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.55)] focus-within:border-phosphor/50 sm:p-6">
      <div className="flex items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
        <span>
          <span className="text-phosphor">{String(index + 1).padStart(2, "0")}</span>
          {" / "}
          {project.kind}
        </span>
        <span className="tabular-nums">{project.year}</span>
      </div>

      <h3 className="font-display mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        <Link
          href={`/projects/${project.slug}`}
          className="transition-colors duration-200 outline-none group-hover:text-phosphor after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-phosphor"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-foreground/85 sm:text-[0.9375rem]">
        {project.summary}
      </p>

      <ul
        aria-label={t("stack")}
        className="mt-5 flex flex-wrap gap-1.5 font-mono text-xs text-foreground"
      >
        {project.tags.map((tag) => (
          <li
            key={tag}
            translate="no"
            className="rounded border border-border bg-background/60 px-2 py-0.5"
          >
            {tag}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-center justify-between gap-4 pt-6 font-mono text-sm">
        <span className="inline-flex items-center gap-1.5 text-foreground transition-colors duration-200 group-hover:text-phosphor">
          {t("details")}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
          />
        </span>
        {project.links.repo ? (
          <a
            href={project.links.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex min-h-11 items-center gap-1 text-muted-foreground transition-colors duration-200 hover:text-phosphor"
          >
            GitHub
            <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only">
              {" "}
              {project.title} {t("opensInNewTab")}
            </span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
