import { Reveal } from "@/components/motion/reveal";
import { ProjectCard } from "@/components/projects/project-card";
import type { Project } from "@/lib/content";

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {projects.map((project, index) => (
        <Reveal key={project.slug} as="li" delayMs={index * 80} className="min-w-0">
          <ProjectCard project={project} index={index} />
        </Reveal>
      ))}
    </ul>
  );
}
