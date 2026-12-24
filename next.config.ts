import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Projects and About used to be pages of their own. They are places on the home page now.
  redirects: async () =>
    ["projects", "about"].map((place) => ({ source: `/${place}`, destination: `/#${place}`, permanent: true })),
};

export default withNextIntl(nextConfig);
