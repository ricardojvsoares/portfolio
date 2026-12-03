import Link from "next/link";
import { useTranslations } from "next-intl";

import { InView } from "@/components/motion/in-view";
import type { Profile } from "@/lib/content";

/** "How I build": the three promises from the bio set as a statement, beside the short bio. */
export function AboutTeaser({ profile }: { profile: Profile }) {
  const t = useTranslations("Home");
  const work = useTranslations("Work");
  const principles = t.raw("principles") as string[];

  return (
    <section aria-labelledby="about-teaser" className="bg-paper-2 py-24 lg:py-36">
      <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-16 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h2 id="about-teaser" className="text-title text-muted">
            {t("howIBuild")}
          </h2>
          <ol className="mt-10">
            {principles.map((line, index) => (
              <InView
                as="li"
                key={line}
                index={index}
                className="flex items-baseline gap-6 border-t border-ink py-5 first:border-t-0 first:pt-0"
              >
                <span className="w-6 shrink-0 text-sm text-muted tabular-nums">{index + 1}</span>
                <span className="font-display text-[clamp(2.4rem,4.6vw,4.75rem)] leading-[1] tracking-[-0.03em] text-ink">
                  {line}
                </span>
              </InView>
            ))}
          </ol>
        </div>

        <div className="min-w-0 lg:col-span-4 lg:col-start-9 lg:self-end">
          <p className="text-lead leading-[1.5] text-ink-2">{profile.shortBio}</p>
          <h3 className="mt-10 font-body text-sm font-medium tracking-normal text-muted">{work("stack")}</h3>
          <ul translate="no" className="comma-list mt-2 text-ink">
            {profile.focus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link href="/about" className="draw-line mt-10 inline-block pb-0.5 font-medium text-ink">
            {t("readMore")}
          </Link>
        </div>
      </div>
    </section>
  );
}
