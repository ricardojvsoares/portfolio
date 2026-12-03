import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getTranslations("Meta");
  return { title: meta("notFound"), robots: { index: false } };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <div className="proof proof-fade flex flex-1 items-center py-20 lg:py-30">
      <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-10 lg:grid-cols-12 lg:items-end">
        <div aria-hidden="true" className="lg:col-span-6">
          <p className="font-display text-[clamp(7rem,18vw,15rem)] leading-[0.8] tracking-[-0.03em] text-ink tabular-nums">
            404
          </p>
        </div>
        <div className="min-w-0 lg:col-span-5 lg:col-start-8">
          <h1 className="text-display-s leading-[1.02]">{t("title")}</h1>
          <p className="mt-6 max-w-[48ch] text-ink-2">{t("body")}</p>
          <div className="mt-10 flex flex-col gap-3 min-[26rem]:flex-row min-[26rem]:flex-wrap">
            <Button render={<Link href="/" />}>{t("home")}</Button>
            <Button render={<Link href="/projects" />} variant="outline">
              {t("work")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
