"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ContactLink({ label }: { label: string }) {
  const current = usePathname() === "/contact";
  return (
    <Link
      href="/contact"
      aria-current={current ? "page" : undefined}
      className="inline-flex min-h-11 items-center px-2 text-[0.8125rem] font-medium tracking-[0.04em] uppercase transition-colors duration-200 hover:text-celestial aria-[current]:text-celestial"
    >
      {label}
    </Link>
  );
}
