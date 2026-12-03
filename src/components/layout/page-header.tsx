import type { ReactNode } from "react";

/** The opening of an inner page: the title on the left, its one line and actions on the right. */
export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="proof proof-fade pt-14 pb-16 lg:pt-20 lg:pb-24">
      <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-8 lg:grid-cols-12 lg:items-end">
        <h1 className="lg:col-span-6">{title}</h1>
        {intro || children ? (
          <div className="min-w-0 lg:col-span-5 lg:col-start-8">
            {intro ? <div className="lead text-ink-2">{intro}</div> : null}
            {children ? <div className={intro ? "mt-8" : undefined}>{children}</div> : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}
