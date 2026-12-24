import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * One screen of the journey. The camera passes the view called `view` (see src/lib/universe/layout.ts)
 * while this block is in its reading place: beside the landmark on wide screens, below it on tall ones.
 */
export function Stop({
  view,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { view: string }) {
  return (
    <div
      data-stop={view}
      tabIndex={-1}
      className={cn("mt-[25svh] flex min-h-svh items-end pt-[44svh] pb-[8svh] outline-none wide:mt-[45svh] wide:items-center wide:py-24", className)}
      {...props}
    >
      <div className="site-container">
        <div className="words max-w-[34rem] wide:max-w-[min(34rem,42vw)]">{children}</div>
      </div>
    </div>
  );
}
