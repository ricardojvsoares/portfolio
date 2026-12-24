import { getLocale } from "next-intl/server";

import enProfile from "@/data/en-EN/profile.json";
import enProjects from "@/data/en-EN/projects.json";
import enSocials from "@/data/en-EN/socials.json";
import ptProfile from "@/data/pt-PT/profile.json";
import ptProjects from "@/data/pt-PT/projects.json";
import ptSocials from "@/data/pt-PT/socials.json";
import { defaultLocale, type Locale, resolveLocale } from "@/i18n/config";

export type Profile = typeof enProfile;

export type SocialLink = {
  id: "github" | "linkedin" | "email";
  label: string;
  href: string;
  external: boolean;
};

export type ProjectLinks = {
  live?: string;
  repo?: string;
};

export type ArchitectureLayer = {
  label: string;
  detail: string;
};

export type Project = {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  tags: string[];
  links: ProjectLinks;
  /** A project with a body has its own page. */
  body?: string;
  year?: number;
  highlights?: string[];
  architecture?: ArchitectureLayer[];
};

const catalog = {
  "en-EN": {
    profile: enProfile,
    projects: enProjects as Project[],
    socials: enSocials as SocialLink[],
  },
  "pt-PT": {
    profile: ptProfile,
    projects: ptProjects as Project[],
    socials: ptSocials as SocialLink[],
  },
} as const;

async function localeOr(locale?: Locale): Promise<Locale> {
  if (locale) return locale;
  return resolveLocale(await getLocale());
}

export async function getProfile(locale?: Locale): Promise<Profile> {
  const resolved = await localeOr(locale);
  return catalog[resolved].profile;
}

export async function getSocial(id: SocialLink["id"], locale?: Locale): Promise<SocialLink> {
  const resolved = await localeOr(locale);
  const social = catalog[resolved].socials.find((link) => link.id === id);
  if (!social) throw new Error(`Missing social link "${id}" in socials.json`);
  return social;
}

export async function getProjects(locale?: Locale): Promise<Project[]> {
  const resolved = await localeOr(locale);
  return catalog[resolved].projects;
}

export async function getProjectBySlug(
  slug: string,
  locale?: Locale,
): Promise<Project | undefined> {
  const projects = await getProjects(locale);
  return projects.find((project) => project.slug === slug && project.body);
}

export function getProjectSlugs(): string[] {
  return catalog[defaultLocale].projects.filter((project) => project.body).map((project) => project.slug);
}
