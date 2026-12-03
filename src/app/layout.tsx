import type { Metadata } from "next";
import { Geist, Hedvig_Letters_Serif } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Providers } from "@/components/layout/providers";
import { JsFlag } from "@/components/motion/js-flag";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { htmlLang, resolveLocale } from "@/i18n/config";
import { getProfile } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

import "./globals.css";

const hedvig = Hedvig_Letters_Serif({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-hedvig",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const locale = resolveLocale(await getLocale());
  const title = `${profile.name}, ${profile.role.toLowerCase()}`;
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${profile.name}`,
    },
    description: profile.headline,
    applicationName: profile.name,
    authors: [{ name: profile.name, url: siteUrl }],
    creator: profile.name,
    openGraph: {
      type: "website",
      siteName: profile.name,
      title,
      description: profile.headline,
      locale: locale === "pt-PT" ? "pt_PT" : "en_GB",
      alternateLocale: locale === "pt-PT" ? "en_GB" : "pt_PT",
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: profile.headline,
    },
    // ThemeColorMeta (providers.tsx) keeps this in sync with the chosen theme.
    other: { "theme-color": "#f3f7f8" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={htmlLang(resolveLocale(locale))}
      suppressHydrationWarning
      className={cn(
        "h-full",
        hedvig.variable,
        geist.variable,
      )}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <JsFlag />
            <SkipLink />
            <SiteHeader
              controls={
                <>
                  <LanguageToggle />
                  <ThemeToggle />
                </>
              }
            />
            <main id="main" className="flex flex-1 flex-col">
              {children}
            </main>
            <SiteFooter />
          </Providers>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
