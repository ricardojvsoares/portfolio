import { getTranslations } from "next-intl/server";

import { LanguageToggle } from "@/components/layout/language-toggle";
import { getProfile } from "@/lib/content";

const link = "inline-flex min-h-11 items-center transition-colors duration-200 hover:text-foreground";

export async function SiteFooter() {
  const profile = await getProfile();
  const t = await getTranslations("Footer");

  return (
    <footer className="site-container flex flex-wrap items-center gap-x-7 pt-6 pb-6 text-sm text-muted-foreground">
      <p className="mr-auto pr-4">
        © {new Date().getFullYear()} <span translate="no">{profile.name}</span>
      </p>
      <a href={profile.resumeUrl} className={link}>
        {t("resume")}
      </a>
      <a href="https://github.com/ricardojvsoares/portfolio" target="_blank" rel="noopener noreferrer" className={link}>
        {t("source")}
      </a>
      <LanguageToggle className={link} />
    </footer>
  );
}
