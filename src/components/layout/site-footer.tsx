import { getTranslations } from "next-intl/server";

import { getProfile, getSocials } from "@/lib/content";

export async function SiteFooter() {
  const profile = await getProfile();
  const socials = (await getSocials()).filter((social) => social.external);
  const t = await getTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card/80 backdrop-blur-sm">
      <div className="site-container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-foreground">
            © <span className="tabular-nums">{year}</span>{" "}
            <span translate="no">{profile.name}</span>
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            {t("built")}{" "}
            <a
              href="https://github.com/ricardojvsoares/portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 transition-colors duration-200 hover:text-phosphor"
            >
              {t("source")}
            </a>
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {socials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm text-foreground transition-colors duration-200 hover:text-phosphor"
              >
                <span translate="no">{social.label}</span>
              </a>
            </li>
          ))}
          <li>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-11 items-center text-sm break-all text-foreground transition-colors duration-200 hover:text-phosphor"
            >
              {profile.email}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
