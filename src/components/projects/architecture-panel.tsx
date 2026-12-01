import { useTranslations } from "next-intl";

import type { ArchitectureLayer } from "@/lib/content";

export function ArchitecturePanel({ layers }: { layers: ArchitectureLayer[] }) {
  const t = useTranslations("Work");

  if (layers.length === 0) return null;

  return (
    <section aria-labelledby="architecture" className="mt-16 border-t border-border pt-12">
      <h2
        id="architecture"
        className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
      >
        {t("architecture")}
      </h2>
      <ol className="relative mt-8 space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[1.1rem] before:w-px before:bg-phosphor/30 before:content-['']">
        {layers.map((layer, index) => (
          <li
            key={layer.label}
            className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 sm:gap-4"
          >
            <span
              aria-hidden="true"
              className="relative z-10 grid size-9 place-items-center rounded-md border border-phosphor/40 bg-background font-mono text-xs text-phosphor"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="rounded-lg border border-border bg-card/70 px-4 py-3 backdrop-blur-sm sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
              <p translate="no" className="font-mono text-sm text-phosphor">
                {layer.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90 sm:mt-0">
                {layer.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
