import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ContactForm } from "@/components/contact/contact-form";
import { getProfile, getSocial } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  const meta = await getTranslations("Meta");
  return {
    title: t("page"),
    description: meta("contactDescription"),
    alternates: { canonical: "/contact" },
    openGraph: { title: t("page"), description: meta("contactDescription"), url: "/contact" },
  };
}

export default async function ContactPage() {
  const profile = await getProfile();
  const socials = [await getSocial("github"), await getSocial("linkedin")];
  const t = await getTranslations("Contact");
  const nav = await getTranslations("Nav");
  const row = "flex min-h-11 items-center";

  return (
    <div className="curtain mt-[26svh] flex-1 pt-10 pb-8 wide:mt-0 wide:pt-[17svh]">
      <div className="site-container grid gap-14 wide:grid-cols-2 wide:gap-[7vw]">
        <div>
          <h1 className="type-title max-w-[14ch]">{t("title")}</h1>
          <p className="type-lead mt-6 max-w-[28rem] text-muted-foreground">{t("intro")}</p>
          <dl className="mt-9 grid max-w-[30rem] grid-cols-[6rem_minmax(0,1fr)] text-[1.0625rem]">
            <dt className={`${row} text-[0.9375rem] text-muted-foreground`}>{t("email")}</dt>
            <dd className={row}>
              <a href={`mailto:${profile.email}`} className="link-line break-all">
                {profile.email}
              </a>
            </dd>
            {socials.map((social) => (
              <div key={social.id} className="contents">
                <dt translate="no" className={`${row} text-[0.9375rem] text-muted-foreground`}>
                  {social.label}
                </dt>
                <dd className={row}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer" className="link-line break-all">
                    {social.href.replace(/^https:\/\/(www\.)?/, "")}
                    <span className="sr-only"> {nav("opensInNewTab")}</span>
                  </a>
                </dd>
              </div>
            ))}
            <dt className={`${row} text-[0.9375rem] text-muted-foreground`}>{t("location")}</dt>
            <dd className={row}>{profile.location}.</dd>
          </dl>
        </div>
        <ContactForm email={profile.email} />
      </div>
    </div>
  );
}
