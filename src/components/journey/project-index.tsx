"use client";

import type { Project } from "@/lib/content";
import { highlightProject } from "@/lib/universe/signals";

/** The projects as a plain list of links. Pointing at one makes its system stand out in the galaxy. */
export function ProjectIndex({ projects }: { projects: Pick<Project, "slug" | "title" | "kind">[] }) {
  return (
    <ul className="@container mt-9 border-t" onPointerLeave={() => highlightProject(null)}>
      {projects.map(({ slug, title, kind }) => (
        <li key={slug} className="border-b">
          <a
            href={`#${slug}`}
            onPointerEnter={(event) => event.pointerType === "mouse" && highlightProject(slug)}
            onFocus={() => highlightProject(slug)}
            onBlur={() => highlightProject(null)}
            onClick={() => highlightProject(null)}
            className="flex min-h-13 items-center justify-between gap-6 py-2.5 transition-colors duration-200 hover:text-celestial"
          >
            <span className="text-[1.0625rem] font-medium wide:text-lg">{title}</span>
            <span className="hidden text-right text-[0.9375rem] text-muted-foreground @md:block">{kind}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
