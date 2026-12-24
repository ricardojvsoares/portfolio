import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getTranslations("Meta");
  return { title: meta("notFound"), robots: { index: false } };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <div className="site-container flex flex-1 flex-col justify-end pt-[44svh] pb-16 wide:justify-start wide:pt-[24svh]">
      <h1 className="type-title">{t("title")}</h1>
      <p className="type-lead mt-6 max-w-[28rem] text-muted-foreground">{t("body")}</p>
      <p className="mt-6">
        <Link href="/" className="link-line inline-flex min-h-11 items-center text-[1.0625rem] font-medium">
          {t("home")}
        </Link>
      </p>
    </div>
  );
}
