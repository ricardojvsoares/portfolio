import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/content";

export function Hero({
  profile,
  githubUrl,
}: {
  profile: Profile;
  githubUrl?: string;
}) {
  const t = useTranslations("Hero");

  return (
    <section className="site-container grid items-center gap-12 pt-6 pb-16 sm:pt-10 sm:pb-24 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:py-16">
      <div className="min-w-0">
        <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-phosphor/30 bg-phosphor/10 px-3 py-1 font-mono text-xs text-foreground">
          <span className="status-dot" aria-hidden="true" />
          {t("eyebrow")}
        </p>
        <h1
          translate="no"
          className="font-display animate-rise mt-6 text-[clamp(3rem,13vw,7.5rem)] leading-[0.92] font-semibold tracking-tight text-foreground"
        >
          {profile.name}
        </h1>
        <p className="animate-rise-delay mt-5 font-mono text-sm tracking-wide text-phosphor sm:text-base">
          <span aria-hidden="true" className="text-muted-foreground">
            {"> "}
          </span>
          {profile.role}
        </p>
        <p className="animate-rise-delay-2 mt-4 max-w-xl text-lg leading-relaxed text-foreground/90 sm:text-xl">
          {profile.headline}
        </p>
        <div className="animate-rise-delay-3 mt-9 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
          <Button
            render={<Link href="/projects" />}
            size="lg"
            className="group/cta h-11 rounded-md px-5"
          >
            {t("viewWork")}
            <ArrowRight
              aria-hidden="true"
              className="transition-transform duration-200 group-hover/cta:translate-x-0.5"
            />
          </Button>
          <Button
            render={<Link href="/contact" />}
            variant="outline"
            size="lg"
            className="h-11 rounded-md border-foreground/20 bg-card/60 px-5 backdrop-blur-sm"
          >
            {t("contact")}
          </Button>
        </div>
      </div>

      <div className="animate-rise-delay-2 min-w-0">
        <div className="terminal-panel overflow-hidden rounded-xl border border-border bg-card/80 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.6)] backdrop-blur-md">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <span className="size-2.5 rounded-full bg-foreground/15" aria-hidden="true" />
            <span className="size-2.5 rounded-full bg-foreground/15" aria-hidden="true" />
            <span className="size-2.5 rounded-full bg-phosphor/70" aria-hidden="true" />
            <span className="ml-2 truncate font-mono text-xs text-muted-foreground">
              ~/ricardo — {t("panelTitle")}
            </span>
          </div>
          <dl className="space-y-4 p-5 font-mono text-sm sm:p-6">
            <Row label={t("role")}>{profile.role}</Row>
            <Row label={t("location")}>{profile.location}</Row>
            <Row label={t("stack")}>
              <ul className="flex flex-wrap gap-1.5">
                {profile.focus.map((item) => (
                  <li
                    key={item}
                    translate="no"
                    className="rounded border border-border bg-background/60 px-2 py-0.5 text-xs"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Row>
            {githubUrl ? (
              <Row label={t("code")}>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  translate="no"
                  className="break-all text-phosphor underline-offset-4 transition-colors duration-200 hover:underline"
                >
                  {githubUrl.replace(/^https:\/\//, "")}
                </a>
              </Row>
            ) : null}
            <div className="pt-1 text-muted-foreground" aria-hidden="true">
              $ <span className="cursor-blink" />
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-foreground">{children}</dd>
    </div>
  );
}
