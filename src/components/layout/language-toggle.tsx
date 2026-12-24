"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { htmlLang, localeCookieName, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

function setLocaleCookie(locale: Locale) {
  document.cookie = `${localeCookieName}=${locale};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
}

export function LanguageToggle({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Locale");
  const [pending, startTransition] = useTransition();

  const nextLocale: Locale = locale === "pt-PT" ? "en-EN" : "pt-PT";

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
      lang={htmlLang(nextLocale)}
      className={cn("cursor-pointer disabled:opacity-60", className)}
    >
      {t("switch")}
    </button>
  );
}
