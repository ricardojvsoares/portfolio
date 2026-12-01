import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/content";

export function AboutTeaser({ profile }: { profile: Profile }) {
  const t = useTranslations("Home");

  return (
    <section aria-labelledby="about-teaser" className="border-t border-border">
      <Reveal className="site-container grid gap-8 py-16 sm:py-24 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-phosphor">{"// 02"}</p>
          <h2
            id="about-teaser"
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            {t("about")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-foreground/90 sm:text-lg">
            {profile.shortBio}
          </p>
        </div>
        <Button
          render={<Link href="/about" />}
          variant="outline"
          size="lg"
          className="group/cta h-11 w-fit rounded-md border-foreground/20 bg-card/60 px-5"
        >
          {t("readMore")}
          <ArrowRight
            aria-hidden="true"
            className="transition-transform duration-200 group-hover/cta:translate-x-0.5"
          />
        </Button>
      </Reveal>
    </section>
  );
}
