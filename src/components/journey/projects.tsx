import { getTranslations } from "next-intl/server";

import { ProjectIndex } from "@/components/journey/project-index";
import { Stop } from "@/components/journey/stop";
import { ProjectLinks } from "@/components/projects/project-links";
import type { Project } from "@/lib/content";

export async function Projects({ projects }: { projects: Project[] }) {
  const t = await getTranslations("Journey");
  const project = await getTranslations("Project");

  return (
    <section aria-labelledby="projects-title">
      <Stop view="projects" id="projects">
        <h2 id="projects-title" className="type-title">
          {t("projects")}
        </h2>
        <p className="type-lead mt-5 text-muted-foreground">{t("projectsIntro")}</p>
        <ProjectIndex projects={projects.map(({ slug, title, kind }) => ({ slug, title, kind }))} />
      </Stop>

      {projects.map((item) => (
        <Stop key={item.slug} view={item.slug} id={item.slug} role="article" aria-labelledby={`${item.slug}-title`}>
          <h3 id={`${item.slug}-title`} className="type-name">
            {item.title}
          </h3>
          <p className="type-lead mt-5 text-muted-foreground">{item.summary}</p>
          <p translate="no" className="mt-6 text-[0.9375rem] leading-relaxed">
            <span className="sr-only">{project("stack")}: </span>
            {item.tags.join(", ")}
          </p>
          <ProjectLinks project={item} withDetails className="mt-6" />
        </Stop>
      ))}
    </section>
  );
}
