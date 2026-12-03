import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";

import { Timeline, type TimelineEntry } from "@/components/about/timeline";
import { InView } from "@/components/motion/in-view";

import { PageHeader } from "@/components/layout/page-header";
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
  const entries: TimelineEntry[] = [
    ...profile.experience.map((job) => ({
      key: `${job.company}-${job.start}`,
      label: job.company,
      sub: job.role,
      period: job.period,
      start: job.start,
      end: job.end,
    })),
    {
      key: "education",
      label: profile.education.school,
      sub: profile.education.degree,
      period: profile.education.period,
      start: profile.education.start,
      end: profile.education.end,
    },
  ];

  return (
    <ViewTransition enter="page" exit="page" default="none">
    <div>
      <PageHeader
        title={t("title")}
        intro={
          <p>
            {profile.role}, {profile.location}
          </p>
        }
      />

      <section aria-label={t("title")} className="pb-24 lg:pb-32">
        <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {paragraphs.map((paragraph, index) => (
              <p
                key={paragraph.slice(0, 32)}
                className={
                  index === 0
                    ? "font-display text-[clamp(1.5rem,1.2vw+1rem,2.15rem)] leading-[1.22] tracking-[-0.012em] text-ink"
                    : "max-w-[62ch] text-[1.0625rem] leading-[1.65] text-ink-2"
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
          <div className="flex flex-col gap-3 min-[26rem]:flex-row min-[26rem]:flex-wrap lg:col-span-4 lg:col-start-9 lg:flex-col lg:items-start">
            <Button render={<Link href="/contact" />}>{t("contact")}</Button>
            {profile.resumeUrl ? (
              <Button render={<a href={profile.resumeUrl} download />} variant="outline">
                {t("resume")}
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="experience" className="border-t border-rule py-24 lg:py-36">
        <div className="site-container">
          <h2 id="experience">{t("experience")}</h2>
          <div className="mt-14">
            <Timeline entries={entries} label={t("timeline")} now={new Date()} />
          </div>
          <ol className="set mt-24">
            {profile.experience.map((job) => (
              <li
                key={`${job.company}-${job.period}`}
                className="grid gap-x-[var(--gap-columns)] gap-y-4 py-10 lg:grid-cols-12"
              >
                <p className="text-sm text-muted tabular-nums lg:col-span-3">{job.period}</p>
                <div className="min-w-0 lg:col-span-4">
                  <h3>
                    <span translate="no">{job.company}</span>
                  </h3>
                  <p className="mt-2 text-ink-2">{job.role}</p>
                  <p className="text-sm text-muted">{job.place}</p>
                </div>
                <ul className="min-w-0 space-y-3 text-ink-2 lg:col-span-5">
                  {job.points.map((point) => (
                    <li key={point} className="max-w-[60ch]">
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li className="grid gap-x-[var(--gap-columns)] gap-y-4 py-10 lg:grid-cols-12">
              <p className="text-sm text-muted tabular-nums lg:col-span-3">{profile.education.period}</p>
              <div className="min-w-0 lg:col-span-9">
                <h3 id="education">
                  <span className="sr-only">{t("education")}: </span>
                  <span translate="no">{profile.education.school}</span>
                </h3>
                <p className="mt-2 text-ink-2">{profile.education.degree}</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section aria-labelledby="skills" className="bg-paper-2 py-20 lg:py-30">
        <div className="site-container">
          <h2 id="skills">{t("skills")}</h2>
          <dl className="set mt-14">
            {profile.skills.map((group, index) => (
              <InView
                key={group.label}
                index={index}
                className="grid gap-x-[var(--gap-columns)] gap-y-1 py-6 md:grid-cols-12 md:items-baseline"
              >
                <dt className="font-display text-title leading-tight text-ink md:col-span-4">{group.label}</dt>
                <dd className="text-lead text-ink-2 md:col-span-8">
                  <ul translate="no" className="comma-list">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </InView>
            ))}
          </dl>
        </div>
      </section>
    </div>
    </ViewTransition>
  );
}
