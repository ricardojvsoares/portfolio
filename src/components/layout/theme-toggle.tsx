"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Theme");
  // The theme is only known in the browser; until hydration, render what the server rendered.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const isLight = mounted && resolvedTheme === "light";
  const label = !mounted ? t("label") : isLight ? t("toDark") : t("toLight");
  const Icon = isLight ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-ink-2 transition-colors duration-[var(--dur-short)] ease-out hover:bg-paper-2 hover:text-ink"
    >
      <Icon aria-hidden="true" className="size-4" strokeWidth={1.5} />
    </button>
  );
}
