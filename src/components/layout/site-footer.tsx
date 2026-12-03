import { getTranslations } from "next-intl/server";

import { ContactBand } from "@/components/home/contact-band";
import { getProfile, getSocials } from "@/lib/content";

export async function SiteFooter() {
  const profile = await getProfile();
  const socials = (await getSocials()).filter((social) => social.external);
  const t = await getTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto">
      <ContactBand email={profile.email} location={profile.location} />
      <div className="band border-t border-band-rule">
        <div className="site-container flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="draw-line inline-flex min-h-11 items-center text-band-ink"
                >
                  <span translate="no">{social.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm text-band-muted">
            © <span className="tabular-nums">{year}</span> <span translate="no">{profile.name}</span>.{" "}
            {t("built")}{" "}
            <a
              href="https://github.com/ricardojvsoares/portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-band-ink underline decoration-band-rule underline-offset-4 hover:decoration-accent"
            >
              {t("source")}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
