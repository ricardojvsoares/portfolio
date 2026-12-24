import { getTranslations } from "next-intl/server";

export async function SkipLink() {
  const t = await getTranslations("Nav");

  return (
    <a
      href="#main"
      className="absolute top-3 left-3 z-50 -translate-y-16 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-transform duration-200 focus:translate-y-0"
    >
      {t("skip")}
    </a>
  );
}
