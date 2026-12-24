import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { Universe } from "@/components/universe/universe";
import { htmlLang, resolveLocale } from "@/i18n/config";
import { getProfile } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#050507", colorScheme: "dark" };

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const locale = resolveLocale(await getLocale());
  const title = `${profile.name} — ${profile.role}`;
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${profile.name}`,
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
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={htmlLang(resolveLocale(locale))} className={cn("dark h-full", inter.variable)}>
      <body className="flex min-h-full flex-col">
        <Universe />
        <NextIntlClientProvider messages={messages}>
          <SkipLink />
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
