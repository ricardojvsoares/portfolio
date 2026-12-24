import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { GitHubIcon, Mark } from "@/components/layout/brand";
import { ContactLink } from "@/components/layout/contact-link";
import { getProfile, getSocial } from "@/lib/content";

/** The same three elements on every page: the brand, Contact and GitHub. */
export async function SiteHeader() {
  const profile = await getProfile();
  const github = await getSocial("github");
  const t = await getTranslations("Nav");

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div aria-hidden="true" className="veil absolute inset-x-0 top-0 -bottom-14" />
      <nav aria-label={t("primary")} className="site-container relative flex h-16 items-center justify-between wide:h-18">
        <Link
          href="/"
          translate="no"
          aria-label={t("home")}
          className="inline-flex min-h-11 items-center gap-2.5 text-xs font-semibold tracking-[0.04em] uppercase transition-colors duration-200 hover:text-celestial min-[360px]:gap-3 min-[360px]:text-[0.8125rem] min-[360px]:tracking-[0.06em]"
        >
          <Mark className="h-5 w-auto shrink-0" />
          {profile.name}
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <ContactLink label={t("contact")} />
          <a
            href={github.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("github")} ${t("opensInNewTab")}`}
            className="-mr-3 inline-flex size-11 items-center justify-center transition-colors duration-200 hover:text-celestial"
          >
            <GitHubIcon className="size-5" />
          </a>
        </div>
      </nav>
    </header>
  );
}
