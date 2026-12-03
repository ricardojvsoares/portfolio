import type { CSSProperties, ReactNode } from "react";

import type { ArchitectureLayer } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * A project's layers drawn as a printed construction sheet: crop marks at the corners, an ink
 * rule under the title, one row per layer with an orange guide drawn in along its baseline.
 * `compact` shows the layer names only (the hero); the full sheet adds what each layer does.
 */
export function ArchitectureSheet({
  layers,
  heading,
  caption,
  compact = false,
  labelledBy,
  className,
}: {
  layers: ArchitectureLayer[];
  heading: ReactNode;
  caption?: ReactNode;
  compact?: boolean;
  labelledBy?: string;
  className?: string;
}) {
  if (layers.length === 0) return null;

  return (
    <figure
      aria-labelledby={labelledBy}
      className={cn("crop sheet min-w-0 px-6 py-8 sm:px-10 sm:py-10", className)}
    >
      <div className="flex items-baseline justify-between gap-6 border-b border-ink pb-5">
        {heading}
      </div>

      <ol className="relative">
        {/* The construction line the rows hang from. */}
        <span
          aria-hidden="true"
          className="guide-y absolute top-0 bottom-0 left-[1.0625rem]"
        />
        {layers.map((layer, index) => (
          <li
            key={layer.label}
            style={{ "--i": index } as CSSProperties}
            className={cn(
              "relative grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-rule last:border-b-0",
              compact ? "py-3.5" : "py-6 md:grid-cols-[2.25rem_minmax(0,14rem)_minmax(0,1fr)] md:gap-x-8",
            )}
          >
            <span className="relative bg-paper-hi text-center text-sm text-muted tabular-nums">
              {index + 1}
            </span>
            <span className="flex min-w-0 items-baseline gap-4">
              <span
                translate="no"
                className={cn(
                  "font-display text-ink",
                  compact ? "text-[1.375rem] leading-tight" : "text-title leading-tight",
                )}
              >
                {layer.label}
              </span>
              {compact ? (
                <span aria-hidden="true" className="guide-x min-w-6 flex-1 self-baseline" />
              ) : null}
            </span>
            {compact ? null : (
              <p className="col-start-2 mt-2 max-w-[60ch] text-ink-2 md:col-start-3 md:mt-0">
                {layer.detail}
              </p>
            )}
          </li>
        ))}
      </ol>

      {caption ? (
        <figcaption className="mt-6 border-t border-ink pt-4 text-sm text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
