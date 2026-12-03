import type { CSSProperties } from "react";

import { InView } from "@/components/motion/in-view";
import { cn } from "@/lib/utils";

export type TimelineEntry = {
  key: string;
  label: string;
  sub: string;
  period: string;
  start: string;
  end: string | null;
};

/** "2026-01" → 2026.0, "2021" → 2021.0; a year-only end runs to the end of that year. */
function toYear(value: string, isEnd: boolean) {
  const [year, month] = value.split("-").map(Number);
  if (!month) return isEnd ? year + 1 : year;
  return year + (month - 1) / 12 + (isEnd ? 1 / 12 : 0);
}

/**
 * Experience and education drawn to scale: one dimension line per entry on a shared year axis.
 * The current role runs open-ended to today in the accent colour.
 */
export function Timeline({ entries, label, now }: { entries: TimelineEntry[]; label: string; now: Date }) {
  const today = now.getFullYear() + now.getMonth() / 12;
  const spans = entries.map((entry) => ({
    ...entry,
    from: toYear(entry.start, false),
    to: entry.end ? toYear(entry.end, true) : today,
    current: entry.end === null,
  }));
  const min = Math.floor(Math.min(...spans.map((span) => span.from)));
  const max = Math.ceil(today);
  const range = max - min;
  const years = Array.from({ length: range + 1 }, (_, i) => min + i);
  const pct = (value: number) => `${((value - min) / range) * 100}%`;

  return (
    <InView as="figure" className="timeline">
      <figcaption className="sr-only">{label}</figcaption>
      <ol className="grid gap-y-1">
        {spans.map((span, index) => (
          <li
            key={span.key}
            className="grid gap-x-[var(--gap-columns)] gap-y-2 border-b border-rule py-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:items-center"
          >
            <div className="min-w-0">
              <p className="font-display text-[1.375rem] leading-tight text-ink" translate="no">
                {span.label}
              </p>
              <p className="text-sm text-muted tabular-nums">{span.period}</p>
            </div>
            <div className="relative h-6" aria-hidden="true">
              <span
                className={cn("tl-bar", span.current && "is-current")}
                style={
                  {
                    left: pct(span.from),
                    width: `calc(${pct(span.to)} - ${pct(span.from)})`,
                    "--i": index,
                  } as CSSProperties
                }
              />
            </div>
          </li>
        ))}
      </ol>
      <div className="grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-x-[var(--gap-columns)]" aria-hidden="true">
        <span className="hidden md:block" />
        <div className="relative mt-3 h-6">
          {years.map((year) => (
            <span
              key={year}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1 text-xs text-muted tabular-nums"
              style={{ left: pct(year) }}
            >
              <span className="h-2 w-px bg-ink" />
              {year}
            </span>
          ))}
        </div>
      </div>
    </InView>
  );
}

