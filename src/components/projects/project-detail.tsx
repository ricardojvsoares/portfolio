import Link from "next/link";
import { useTranslations } from "next-intl";

import { ProjectLinks } from "@/components/projects/project-links";
import type { Project } from "@/lib/content";

const heading = "text-2xl font-semibold tracking-[-0.02em] wide:text-[1.75rem]";

/** The whole story of one project, beside the system that stands for it. */
export function ProjectDetail({ project }: { project: Project }) {
  const t = useTranslations("Project");
  const paragraphs = project.body?.split(/\n\n+/) ?? [];

  return (
    <article className="curtain curtain-side mt-[44svh] flex-1 pt-10 pb-16 wide:mt-0 wide:pt-[22svh]">
      <div className="site-container">
        <div className="max-w-[38rem] wide:max-w-[min(38rem,44vw)]">
          <header>
            <h1 className="type-title">{project.title}</h1>
            <p className="type-lead mt-6 text-muted-foreground">{project.summary}</p>
            <p translate="no" className="mt-6 text-[0.9375rem] leading-relaxed">
              <span className="sr-only">{t("stack")}: </span>
              {project.tags.join(", ")}
            </p>
            <ProjectLinks project={project} className="mt-6" />
          </header>

          <section aria-labelledby="overview" className="mt-20">
            <h2 id="overview" className={heading}>
              {t("overview")}
            </h2>
            <div className="mt-5 space-y-5 text-[1.0625rem] leading-relaxed text-muted-foreground">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          {project.highlights?.length ? (
            <section aria-labelledby="highlights" className="mt-16">
              <h2 id="highlights" className={heading}>
                {t("highlights")}
              </h2>
              <ul className="mt-5 border-t text-[1.0625rem] leading-relaxed">
                {project.highlights.map((item) => (
                  <li key={item} className="border-b py-3.5">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.architecture?.length ? (
            <section aria-labelledby="architecture" className="mt-16">
              <h2 id="architecture" className={heading}>
                {t("architecture")}
              </h2>
              <dl className="mt-5 border-t text-[1.0625rem] leading-relaxed">
                {project.architecture.map((layer) => (
                  <div key={layer.label} className="border-b py-3.5 sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-5">
                    <dt translate="no">{layer.label}</dt>
                    <dd className="text-muted-foreground">{layer.detail}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <p className="mt-14">
            <Link href="/#projects" className="link-line inline-flex min-h-11 items-center text-[1.0625rem] font-medium">
              {t("back")}
            </Link>
          </p>
        </div>
      </div>
    </article>
  );
}
