import type { CareerId, SystemId } from "@/lib/universe/layout";

export type Technology = {
  name: string;
  /** Projects and jobs whose published description names it. Leave empty when nothing does. */
  usedIn: (SystemId | CareerId)[];
};

export type TechnologyGroup = {
  id: "languages" | "backend" | "frontend" | "data" | "cloud" | "quality";
  items: Technology[];
};

/** Each group is a constellation. A new entry finds its own place in the sky. The list follows the skills in the CV. */
export const technologies: TechnologyGroup[] = [
  {
    id: "languages",
    items: [
      { name: "C#", usedIn: ["distributed-dotnet-backend", "dotnet-web-api", "plex4it"] },
      { name: "TypeScript", usedIn: ["rustgres", "nextjs-auth-dashboard", "oddsgate"] },
      { name: "JavaScript", usedIn: [] },
      { name: "SQL", usedIn: ["rustgres", "distributed-dotnet-backend", "dotnet-web-api"] },
      { name: "Rust", usedIn: ["rustgres"] },
    ],
  },
  {
    id: "backend",
    items: [
      { name: "ASP.NET Core", usedIn: ["distributed-dotnet-backend", "dotnet-web-api", "plex4it"] },
      { name: "REST APIs", usedIn: ["distributed-dotnet-backend", "dotnet-web-api"] },
      { name: "EF Core", usedIn: ["dotnet-web-api"] },
      { name: "Dapper", usedIn: ["distributed-dotnet-backend", "dotnet-web-api"] },
      { name: "JWT", usedIn: ["distributed-dotnet-backend", "dotnet-web-api"] },
      { name: "Clean Architecture", usedIn: ["distributed-dotnet-backend", "dotnet-web-api"] },
    ],
  },
  {
    id: "frontend",
    items: [
      { name: "Next.js", usedIn: ["nextjs-auth-dashboard", "plex4it"] },
      { name: "React", usedIn: ["nextjs-auth-dashboard"] },
      { name: "Svelte", usedIn: ["rustgres", "oddsgate"] },
      { name: "Tailwind CSS", usedIn: ["nextjs-auth-dashboard"] },
      { name: "shadcn/ui", usedIn: ["nextjs-auth-dashboard"] },
      { name: "Pixi.js", usedIn: ["oddsgate"] },
    ],
  },
  {
    id: "data",
    items: [
      { name: "PostgreSQL", usedIn: ["rustgres", "distributed-dotnet-backend", "dotnet-web-api"] },
      { name: "SQL Server", usedIn: ["sunviauto"] },
      { name: "Redis", usedIn: ["distributed-dotnet-backend"] },
      { name: "RabbitMQ", usedIn: ["distributed-dotnet-backend"] },
      { name: "Power BI (DAX)", usedIn: ["sunviauto"] },
    ],
  },
  {
    id: "cloud",
    items: [
      { name: "Docker", usedIn: ["rustgres", "distributed-dotnet-backend", "dotnet-web-api"] },
      { name: "GitHub Actions", usedIn: ["rustgres", "dotnet-web-api"] },
      { name: "AWS (EC2, S3, RDS, Lambda)", usedIn: [] },
      { name: "OpenTelemetry", usedIn: ["distributed-dotnet-backend"] },
      { name: "Grafana", usedIn: [] },
      { name: "Sentry", usedIn: [] },
    ],
  },
  {
    id: "quality",
    items: [
      { name: "xUnit", usedIn: ["distributed-dotnet-backend"] },
      { name: "Testcontainers", usedIn: ["distributed-dotnet-backend"] },
      { name: "Vitest", usedIn: ["rustgres"] },
      { name: "Code review", usedIn: ["plex4it"] },
    ],
  },
];

const everything = technologies.flatMap((group) => group.items.map((item) => ({ ...item, group: group.id })));

/** Technologies used in the same project or job. When nothing uses it, the rest of its group. */
export function relatedTo(name: string | null): Set<string> {
  const chosen = everything.find((item) => item.name === name);
  if (!chosen) return new Set();
  const related = everything.filter((item) =>
    chosen.usedIn.length > 0 ? item.usedIn.some((id) => chosen.usedIn.includes(id)) : item.group === chosen.group,
  );
  return new Set([chosen.name, ...related.map((item) => item.name)]);
}
