import { ArrowRight, Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/layout/page-header";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  const meta = await getTranslations("Meta");
  return {
    title: t("title"),
    description: meta("aboutDescription"),
    alternates: { canonical: "/about" },
    openGraph: { title: t("title"), description: meta("aboutDescription"), url: "/about" },
  };
}

export default async function AboutPage() {
  const profile = await getProfile();
  const t = await getTranslations("About");
  const paragraphs = profile.bio.split(/\n\n+/).filter(Boolean);

  return (
    <div className="site-container py-10 sm:py-16">
      <PageHeader eyebrow="~/about" title={t("title")} />

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p className="font-mono text-sm text-phosphor">
            {profile.role} · {profile.location}
          </p>
          <div className="mt-5 max-w-2xl space-y-5 text-base leading-relaxed text-foreground/90 sm:text-lg">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
            <Button
              render={<Link href="/contact" />}
              size="lg"
              className="group/cta h-11 rounded-md px-5"
            >
              {t("contact")}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform duration-200 group-hover/cta:translate-x-0.5"
              />
            </Button>
            {profile.resumeUrl ? (
              <Button
                render={<a href={profile.resumeUrl} download />}
                variant="outline"
                size="lg"
                className="h-11 rounded-md border-foreground/20 bg-card/60 px-5"
              >
                <Download aria-hidden="true" />
                {t("resume")}
              </Button>
            ) : null}
          </div>
        </div>

        <section
          aria-labelledby="skills"
          className="h-fit rounded-xl border border-border bg-card/70 p-5 backdrop-blur-sm sm:p-6"
        >
          <h2 id="skills" className="font-mono text-sm tracking-wide text-phosphor">
            {t("skills")}
          </h2>
          <dl className="mt-5 space-y-4">
            {profile.skills.map((group) => (
              <div key={group.label}>
                <dt className="font-mono text-xs text-muted-foreground">
                  {group.label}
                </dt>
                <dd className="mt-1.5">
                  <ul className="flex flex-wrap gap-1.5 font-mono text-xs text-foreground">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        translate="no"
                        className="rounded border border-border bg-background/60 px-2 py-0.5"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="experience" className="mt-20 border-t border-border pt-12">
        <h2
          id="experience"
          className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
        >
          {t("experience")}
        </h2>
        <ol className="mt-8 space-y-4">
          {profile.experience.map((job, index) => (
            <Reveal
              as="li"
              key={`${job.company}-${job.period}`}
              delayMs={index * 60}
              className="grid gap-2 rounded-xl border border-border bg-card/70 p-5 backdrop-blur-sm sm:p-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8"
            >
              <p className="font-mono text-xs text-muted-foreground tabular-nums sm:text-sm">
                {job.period}
              </p>
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                  {job.role}{" "}
                  <span className="text-phosphor">
                    @ <span translate="no">{job.company}</span>
                  </span>
                </h3>
                <p className="font-mono text-xs text-muted-foreground">{job.place}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90 marker:text-phosphor/70">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="education" className="mt-16">
        <h2
          id="education"
          className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
        >
          {t("education")}
        </h2>
        <div className="mt-6 grid gap-2 rounded-xl border border-border bg-card/70 p-5 backdrop-blur-sm sm:p-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
          <p className="font-mono text-xs text-muted-foreground tabular-nums sm:text-sm">
            {profile.education.period}
          </p>
          <div>
            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {profile.education.degree}
            </h3>
            <p className="mt-1 text-sm text-foreground/90" translate="no">
              {profile.education.school}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
