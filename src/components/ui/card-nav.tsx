"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ViewTransition,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type CardNavLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type CardNavItem = {
  label: string;
  links: CardNavLink[];
};

export interface CardNavProps {
  /** The wordmark, rendered at the left edge. */
  brand: ReactNode;
  items: CardNavItem[];
  /** Language and theme toggles, at the right edge. */
  controls?: ReactNode;
  navLabel: string;
  openLabel: string;
  closeLabel: string;
  className?: string;
}

/**
 * An edge-aligned bar: the wordmark on the left, the site's pages and the two toggles on the
 * right. The orange mark under the current page slides to the next one on navigation. Under
 * 48rem the pages move into a full-height sheet.
 */
export default function CardNav({
  brand,
  items,
  controls,
  navLabel,
  openLabel,
  closeLabel,
  className,
}: CardNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // The wordmark already links home, so the bar lists the other internal pages.
  const pages = items
    .flatMap((group) => group.links)
    .filter((link) => !link.external && link.href !== "/");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  // While the sheet is open: Esc closes it, the page behind does not scroll, focus moves in.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      toggle?.focus();
    };
  }, [open]);

  // Close the sheet when the route changes or the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 48rem)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  let row = 0;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <nav aria-label={navLabel} className="site-container flex h-18 items-center justify-between gap-6">
        <div className="min-w-0">{brand}</div>

        <div className="flex items-center gap-1 md:gap-8">
          <ul className="hidden items-center gap-8 md:flex">
            {pages.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href} className="relative">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group/nav relative inline-flex min-h-11 items-center text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-[var(--dur-hover)] ease-out",
                      active ? "text-ink" : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {link.label}
                    {active ? (
                      <ViewTransition name="nav-mark" share="nav-mark" default="none">
                        <span aria-hidden="true" className="absolute inset-x-0 bottom-2 h-px bg-accent" />
                      </ViewTransition>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-ink-2 transition-transform duration-[var(--dur-hover)] ease-out group-hover/nav:scale-x-100"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {controls ? <div className="flex items-center">{controls}</div> : null}

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? closeLabel : openLabel}
            aria-expanded={open}
            aria-controls={panelId}
            className="press relative inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-ink hover:bg-paper-2 md:hidden"
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-px bg-current transition-transform duration-[var(--dur-short)] ease-out",
                  open && "translate-y-[5.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-[var(--dur-short)] ease-out",
                  open && "-translate-y-[5.5px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      {open ? (
        <div
          id={panelId}
          ref={panelRef}
          className="proof fixed inset-x-0 top-18 bottom-0 z-[var(--z-modal)] overflow-y-auto border-t border-ink bg-paper md:hidden"
        >
          <div className="site-container grid gap-12 py-10">
            {items.map((group) => (
              <div key={group.label}>
                <p className="menu-row text-sm text-muted" style={{ "--i": row++ } as CSSProperties}>
                  {group.label}
                </p>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li
                      key={link.href}
                      className="menu-row border-b border-rule"
                      style={{ "--i": row++ } as CSSProperties}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={!link.external && isActive(link.href) ? "page" : undefined}
                        {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="flex min-h-16 items-center justify-between gap-4 font-display text-[2.25rem] leading-none tracking-[-0.02em] text-ink"
                      >
                        <span translate={link.external ? "no" : undefined}>{link.label}</span>
                        {!link.external && isActive(link.href) ? (
                          <span aria-hidden="true" className="h-px w-10 bg-accent" />
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
