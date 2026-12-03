import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function SkipLink() {
  const t = await getTranslations("Nav");

  return (
    <a
      href="#main"
      className="absolute top-3 left-3 z-[var(--z-modal)] -translate-y-24 rounded-[var(--radius-control)] bg-ink px-4 py-3 text-sm font-medium text-paper focus:translate-y-0"
    >
      {t("skip")}
    </a>
  );
}

export function BrandLink({ name, label }: { name: string; label: string }) {
  return (
    <Link
      href="/"
      translate="no"
      aria-label={label}
      className="inline-flex min-h-11 items-center font-display text-[1.375rem] tracking-[-0.01em] whitespace-nowrap text-ink decoration-accent decoration-1 underline-offset-4 hover:underline"
    >
      {name}
    </Link>
  );
}
