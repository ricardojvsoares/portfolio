import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";

import { Schematic } from "@/components/schematic/schematic";
import { Button } from "@/components/ui/button";
import type { Diagram } from "@/data/diagrams";
import type { Profile, Project } from "@/lib/content";

/** Splits a word into characters that rise once into place, continuing the stagger index. */
function RiseWord({ word, start }: { word: string; start: number }) {
  return (
    <span aria-hidden="true" className="rise-line">
      {[...word].map((char, i) => (
        <span key={i} className="rise-char" style={{ "--i": start + i } as CSSProperties}>
          {char}
        </span>
      ))}
    </span>
  );
}

// One column of the twelve, plus its gap: the indent everything after the first name hangs from.
const INDENT = "calc((100% - 4 * var(--gap-columns)) / 5 + var(--gap-columns))";

export function Hero({
  profile,
  project,
  diagram,
}: {
  profile: Profile;
  project?: Project;
  diagram?: Diagram;
}) {
  const t = useTranslations("Hero");
  const work = useTranslations("Work");
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  return (
    <section
      aria-labelledby="hero-title"
      className="proof proof-fade relative flex items-center overflow-x-clip pt-8 pb-20 lg:min-h-[calc(100svh-4.5rem)] lg:py-12"
    >
      <div className="site-container grid items-center gap-y-16 lg:grid-cols-12 lg:gap-x-[var(--gap-columns)]">
        <div className="relative min-w-0 lg:col-span-5">
          {/* The construction line "Soares", the headline and the actions hang from. */}
          <span
            aria-hidden="true"
            className="guide-y pointer-events-none absolute -bottom-32 hidden lg:block"
            style={{ left: `calc(${INDENT} - 20px)`, top: "calc(var(--text-hero) * 0.95)" }}
          />
          <h1
            id="hero-title"
            className="max-w-none text-[length:var(--text-hero)] leading-[0.9] tracking-[-0.035em]"
          >
            <span className="sr-only">{profile.name}</span>
            <RiseWord word={first} start={0} />
            <span className="block pl-[0.6em] lg:pl-[var(--indent)]" style={{ "--indent": INDENT } as CSSProperties}>
              <RiseWord word={last} start={first.length} />
            </span>
          </h1>

          <div className="lg:pl-[var(--indent)]" style={{ "--indent": INDENT } as CSSProperties}>
            <p className="lead mt-8 text-ink-2">{profile.headline}</p>
            <div className="mt-9 flex flex-col gap-3 min-[26rem]:flex-row min-[26rem]:flex-wrap">
              <Button render={<Link href="/projects" />}>{t("viewWork")}</Button>
              <Button render={<Link href="/contact" />} variant="outline">
                {t("contact")}
              </Button>
            </div>
            <p className="mt-8 text-sm text-muted">
              {profile.role}, {profile.location}
            </p>
          </div>
        </div>

        {project && diagram ? (
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <div className="crop sheet px-5 pt-6 pb-3 sm:px-8 sm:pt-7">
              <div className="mb-6 flex items-baseline justify-between gap-6 border-b border-ink pb-4">
                <h2 className="max-w-none text-[1.0625rem] leading-tight sm:text-title">
                  <Link href={`/projects/${project.slug}`} className="draw-line">
                    {project.title}
                  </Link>
                </h2>
                <p className="shrink-0 text-sm text-muted tabular-nums">{project.year}</p>
              </div>
              <Schematic
                diagram={diagram}
                title={work("schematicOf", { title: project.title })}
                traceLabel={t("trace")}
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
