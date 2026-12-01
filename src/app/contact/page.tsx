import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/layout/page-header";
import { getProfile, getSocials } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  const meta = await getTranslations("Meta");
  return {
    title: t("title"),
    description: meta("contactDescription"),
    alternates: { canonical: "/contact" },
    openGraph: { title: t("title"), description: meta("contactDescription"), url: "/contact" },
  };
}

export default async function ContactPage() {
  const profile = await getProfile();
  const socials = (await getSocials()).filter((social) => social.external);
  const t = await getTranslations("Contact");
  const work = await getTranslations("Work");

  return (
    <div className="site-container py-10 sm:py-16">
      <PageHeader eyebrow="~/contact" title={t("title")} intro={t("intro")} />

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <div className="rounded-xl border border-border bg-card/70 p-5 backdrop-blur-sm sm:p-8">
          <ContactForm email={profile.email} />
        </div>

        <aside className="h-fit space-y-6">
          <p className="font-mono text-sm text-phosphor">{t("direct")}</p>
          <ul className="space-y-1">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex min-h-11 max-w-full items-center gap-3 text-foreground transition-colors duration-200 hover:text-phosphor"
              >
                <Mail aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-phosphor" />
                <span className="break-all">{profile.email}</span>
              </a>
            </li>
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-3 text-foreground transition-colors duration-200 hover:text-phosphor"
                >
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-phosphor" />
                  <span translate="no">{social.label}</span>
                  <span className="sr-only">{work("opensInNewTab")}</span>
                </a>
              </li>
            ))}
            <li className="inline-flex min-h-11 items-center gap-3 text-foreground/90">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              {profile.location}
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
