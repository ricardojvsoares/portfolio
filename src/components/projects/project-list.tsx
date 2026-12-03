import { RevealSheet, type SheetLayout } from "@/components/projects/project-card";
import type { Project } from "@/lib/content";

// Three compositions in turn so no two neighbouring sheets share a layout.
const LAYOUTS: SheetLayout[] = ["left", "right", "wide"];

/** The projects as a run of drawing sheets, the most recent first. */
export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ol className="grid gap-y-28 lg:gap-y-40">
      {projects.map((project, index) => (
        <li key={project.slug}>
          <RevealSheet project={project} layout={LAYOUTS[index % LAYOUTS.length]} />
        </li>
      ))}
    </ol>
  );
}
