import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

const line = "link-line inline-flex min-h-11 items-center text-[1.0625rem] font-medium";

/** Text links to whatever a project really has: a repository, a live site, its own page. */
export function ProjectLinks({
  project,
  withDetails = false,
  className,
}: {
  project: Project;
  withDetails?: boolean;
  className?: string;
}) {
  const t = useTranslations("Project");
  const nav = useTranslations("Nav");
  const { repo, live } = project.links;
  const details = withDetails && project.body;
  if (!repo && !live && !details) return null;

  return (
    <p className={cn("flex flex-wrap gap-x-8", className)}>
      {repo ? (
        <a href={repo} target="_blank" rel="noopener noreferrer" className={line}>
          {t("repo")}
          <span className="sr-only">
            : {project.title} {nav("opensInNewTab")}
          </span>
        </a>
      ) : null}
      {live ? (
        <a href={live} target="_blank" rel="noopener noreferrer" className={line}>
          {t("live")}
          <span className="sr-only">
            : {project.title} {nav("opensInNewTab")}
          </span>
        </a>
      ) : null}
      {details ? (
        <Link href={`/projects/${project.slug}`} className={line}>
          {t("details")}
          <span className="sr-only">: {project.title}</span>
        </Link>
      ) : null}
    </p>
  );
}
