"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { localeCookieName, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

function setLocaleCookie(locale: Locale) {
  document.cookie = `${localeCookieName}=${locale};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
}

export function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Locale");
  const [pending, startTransition] = useTransition();

  const nextLocale: Locale = locale === "pt-PT" ? "en-EN" : "pt-PT";
  const label = nextLocale === "en-EN" ? t("switchToEn") : t("switchToPt");
  const short = nextLocale === "en-EN" ? "en" : "pt";

  function switchLocale() {
    setLocaleCookie(nextLocale);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      disabled={pending}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-sm font-medium text-ink-2 transition-[color,background-color,opacity] duration-[var(--dur-short)] ease-out hover:bg-paper-2 hover:text-ink disabled:cursor-not-allowed",
        pending && "opacity-60",
      )}
    >
      <span lang={nextLocale === "en-EN" ? "en" : "pt"}>{short}</span>
    </button>
  );
}
