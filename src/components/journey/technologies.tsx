"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { relatedTo, technologies } from "@/data/technologies";
import { signals } from "@/lib/universe/signals";
import { cn } from "@/lib/utils";

/**
 * Selecting a technology lights its star, everything used alongside it, and the projects that use it.
 * `places` maps project and job ids to their names.
 */
export function Technologies({ places }: { places: Record<string, string> }) {
  const t = useTranslations("Technologies");
  const format = useFormatter();
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const active = preview ?? selected;
  const related = relatedTo(active);
  const uses = technologies.flatMap((group) => group.items).find((item) => item.name === active)?.usedIn ?? [];

  useEffect(() => {
    signals.technology = active;
    return () => {
      signals.technology = null;
    };
  }, [active]);

  return (
    <section
      id="technologies"
      tabIndex={-1}
      data-stop="technologies"
      aria-labelledby="technologies-title"
      className="mt-[25svh] flex min-h-svh items-center pt-[60svh] outline-none wide:mt-[45svh] wide:py-24"
    >
      <div className="site-container">
        <div className="words [--words-end:9%] wide:max-w-[min(38rem,46vw)]">
          <h2 id="technologies-title" className="type-title">
            {t("title")}
          </h2>
          <div className="words-group mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {technologies.map((group) => (
              <div key={group.id}>
                <h3 className="text-[0.9375rem] text-muted-foreground">{t(`groups.${group.id}`)}</h3>
                <ul translate="no" className="mt-1 flex flex-wrap gap-x-4">
                  {group.items.map(({ name }) => (
                    <li key={name}>
                      <button
                        type="button"
                        aria-pressed={selected === name}
                        onClick={() => setSelected(selected === name ? null : name)}
                        onPointerEnter={(event) => event.pointerType === "mouse" && setPreview(name)}
                        onPointerLeave={() => setPreview(null)}
                        onFocus={() => setPreview(name)}
                        onBlur={() => setPreview(null)}
                        className={cn(
                          "min-h-11 cursor-pointer text-[1.0625rem] underline decoration-transparent underline-offset-[0.35em] transition-colors duration-200 wide:min-h-9",
                          active === name && "text-celestial",
                          active !== name && active && !related.has(name) && "text-faint",
                          selected === name && "decoration-current",
                        )}
                      >
                        {name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p
            aria-live="polite"
            className="words-keep soft-band sticky -bottom-10 mt-2 flex min-h-34 items-end pt-14 pb-16 text-[0.9375rem] leading-relaxed text-muted-foreground wide:static wide:mt-6 wide:min-h-16 wide:items-start wide:border-t wide:pt-5 wide:pb-0"
          >
            {!active
              ? t("hint")
              : uses.length > 0
                ? t("used", { technology: active, places: format.list(uses.map((id) => places[id] ?? id)) })
                : t("unused", { technology: active })}
          </p>
        </div>
      </div>
    </section>
  );
}
