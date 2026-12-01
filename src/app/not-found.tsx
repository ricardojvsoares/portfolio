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
    <div className="site-container flex flex-1 flex-col items-start justify-center py-24">
      <p className="font-mono text-sm text-phosphor">
        <span className="text-muted-foreground">$ </span>
        HTTP 404
      </p>
      <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
        {t("title")}
      </h1>
      <p className="mt-5 max-w-md text-lg text-foreground/90">{t("body")}</p>
      <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
        <Button render={<Link href="/" />} size="lg" className="h-11 rounded-md px-5">
          {t("home")}
        </Button>
        <Button
          render={<Link href="/projects" />}
          variant="outline"
          size="lg"
          className="h-11 rounded-md border-foreground/20 bg-card/60 px-5"
        >
          {t("work")}
        </Button>
      </div>
    </div>
  );
}
