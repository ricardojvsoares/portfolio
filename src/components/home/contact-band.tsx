"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

/**
 * The close of every page: one ink field with the address set large, a copy button and the way
 * to the form. Hidden on /contact, where the form itself is the close.
 */
export function ContactBand({ email, location }: { email: string; location: string }) {
  const t = useTranslations("Contact");
  const hero = useTranslations("Hero");
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (pathname === "/contact") return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <section aria-labelledby="contact-band" className="band relative overflow-x-clip">
      <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-12 py-20 lg:grid-cols-12 lg:py-30">
        <div className="min-w-0 lg:col-span-12">
          <h2 id="contact-band" className="max-w-[24ch] text-section text-band-ink">
            {t("closeTitle")}
          </h2>
        </div>

        <div className="min-w-0 lg:col-span-12">
          <a
            href={`mailto:${email}`}
            className="band-email block max-w-full font-display text-[clamp(1.25rem,5.9vw,6.25rem)] leading-[1] tracking-[-0.03em] break-words text-band-ink"
          >
            {email}
          </a>
          <span aria-hidden="true" className="guide-x mt-5 block" />
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-center lg:col-span-8">
          <button
            type="button"
            onClick={copy}
            className="press band-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-band-ink px-6 text-[0.9375rem] font-medium text-band-ink"
          >
            {copied ? t("copied") : t("copy")}
          </button>
          <Link
            href="/contact"
            className="press inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-accent bg-accent px-6 text-[0.9375rem] font-medium text-accent-ink hover:bg-accent-hover"
          >
            {hero("contact")}
          </Link>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? t("copied") : ""}
          </span>
        </div>
        <p className="self-end text-sm text-band-muted lg:col-span-4 lg:text-right">{location}</p>
      </div>
    </section>
  );
}
