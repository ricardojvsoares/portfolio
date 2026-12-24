import type { MetadataRoute } from "next";

import { getProjectSlugs } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/contact", ...getProjectSlugs().map((slug) => `/projects/${slug}`)];
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
