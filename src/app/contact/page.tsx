import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";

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
    <ViewTransition enter="page" exit="page" default="none">
    <div>
      <PageHeader title={t("title")} intro={t("intro")} />

      <div className="site-container grid gap-x-[var(--gap-columns)] gap-y-20 pb-24 lg:grid-cols-12 lg:pb-36">
        <div className="min-w-0 lg:col-span-7">
          <ContactForm email={profile.email} />
        </div>

        <aside aria-labelledby="contact-direct" className="min-w-0 lg:col-span-4 lg:col-start-9">
          <p id="contact-direct" className="text-sm font-medium text-muted">
            {t("direct")}
          </p>
          <ul className="set mt-3">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="link flex min-h-14 items-center break-all text-ink"
              >
                {profile.email}
              </a>
            </li>
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link flex min-h-14 items-center text-ink"
                >
                  <span translate="no">{social.label}</span>
                  <span className="sr-only">{work("opensInNewTab")}</span>
                </a>
              </li>
            ))}
            <li className="flex min-h-14 items-center text-ink-2">{profile.location}</li>
          </ul>
        </aside>
      </div>
    </div>
    </ViewTransition>
  );
}
