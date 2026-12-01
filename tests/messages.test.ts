import { describe, expect, it } from "vitest";

import en from "../messages/en-EN.json";
import pt from "../messages/pt-PT.json";
import enProfile from "../src/data/en-EN/profile.json";
import enProjects from "../src/data/en-EN/projects.json";
import ptProfile from "../src/data/pt-PT/profile.json";
import ptProjects from "../src/data/pt-PT/projects.json";

function keys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  if (Array.isArray(value)) return [`${prefix}[${value.length}]`, ...value.flatMap((item, i) => keys(item, `${prefix}[${i}]`))];
  return Object.entries(value).flatMap(([key, child]) => keys(child, prefix ? `${prefix}.${key}` : key));
}

describe("translations", () => {
  it("UI messages have the same keys in both languages", () => {
    expect(keys(pt)).toEqual(keys(en));
  });

  it("profile and projects have the same shape in both languages", () => {
    expect(keys(ptProfile)).toEqual(keys(enProfile));
    expect(keys(ptProjects)).toEqual(keys(enProjects));
  });

  it("projects use the same slugs and links in both languages", () => {
    expect(ptProjects.map((p) => [p.slug, p.links])).toEqual(enProjects.map((p) => [p.slug, p.links]));
  });

  it("no Portuguese string uses common Brazilian forms", () => {
    const text = JSON.stringify([pt, ptProfile, ptProjects]);
    for (const word of [/\bvocê\b/i, /\bcontato\b/i, /\busuário/i, /\barquivo/i, /\btela\b/i, /\bcelular\b/i, /\bsenha\b/i, /\bequipe\b/i]) {
      expect(text).not.toMatch(word);
    }
  });
});
