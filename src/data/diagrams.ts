import type { Locale } from "@/i18n/config";

/**
 * System drawings for each project. Every node and edge is taken from the project's own text in
 * src/data/<locale>/projects.json: nothing here is drawn that the write-up does not state.
 * Coordinates are in the drawing's own units (a 720 x 440 sheet); edges are explicit
 * orthogonal polylines so the drawing reads like a hand-routed schematic.
 */

export type NodeKind = "client" | "service" | "worker" | "store" | "queue" | "telemetry";

export type DiagramNode = {
  id: string;
  label: string;
  sub: string;
  kind: NodeKind;
  x: number;
  y: number;
  detail: Record<Locale, string>;
};

export type DiagramEdge = {
  id: string;
  from: string;
  to: string;
  points: [number, number][];
  async?: boolean;
};

export type Diagram = {
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** Edge ids in the order a request travels them. */
  trace: string[];
};

export const NODE_W = 136;
export const NODE_H = 60;

// Column and row origins on the 720 x 440 sheet.
const C = [16, 200, 384, 568] as const;
const R = [32, 190, 348] as const;
// Mid lines of each row, and the centre of each column.
const RM = [62, 220, 378] as const;
const CM = [84, 268, 452, 636] as const;
// Right and left box edges of each column.
const RE = [152, 336, 520, 704] as const;
const LE = C;

const diagrams: Record<string, Diagram> = {
  "distributed-dotnet-backend": {
    width: 720,
    height: 440,
    nodes: [
      { id: "client", label: "Client", sub: "HTTP", kind: "client", x: C[0], y: R[1], detail: { "en-EN": "Calls the versioned REST API.", "pt-PT": "Chama a API REST versionada." } },
      { id: "api", label: "Web API", sub: "Carter", kind: "service", x: C[1], y: R[1], detail: { "en-EN": "ASP.NET Core with Carter modules, API versioning, Scalar docs and Redis rate limiting.", "pt-PT": "ASP.NET Core com módulos Carter, versionamento, documentação Scalar e rate limiting em Redis." } },
      { id: "app", label: "Application", sub: "Wolverine", kind: "service", x: C[2], y: R[1], detail: { "en-EN": "Commands and handlers for auth, users and files, dispatched through Wolverine.", "pt-PT": "Comandos e handlers de autenticação, utilizadores e ficheiros, despachados pelo Wolverine." } },
      { id: "db", label: "PostgreSQL", sub: "Dapper, DbUp", kind: "store", x: C[3], y: R[1], detail: { "en-EN": "Dapper queries over Npgsql; DbUp applies migrations from a migrator container.", "pt-PT": "Queries Dapper sobre Npgsql; o DbUp aplica as migrações a partir de um contentor próprio." } },
      { id: "redis", label: "Redis", sub: "cache, rate limit", kind: "store", x: C[1], y: R[0], detail: { "en-EN": "Caching and rate limiting.", "pt-PT": "Cache e rate limiting." } },
      { id: "minio", label: "MinIO", sub: "S3 storage", kind: "store", x: C[2], y: R[0], detail: { "en-EN": "S3-compatible object storage for uploaded files.", "pt-PT": "Armazenamento de objetos compatível com S3 para os ficheiros." } },
      { id: "aspire", label: "Aspire", sub: "OpenTelemetry", kind: "telemetry", x: C[0], y: R[0], detail: { "en-EN": "Traces and logs from Serilog and OpenTelemetry, in the Aspire dashboard.", "pt-PT": "Traces e logs do Serilog e OpenTelemetry, no dashboard Aspire." } },
      { id: "mq", label: "RabbitMQ", sub: "messages", kind: "queue", x: C[1], y: R[2], detail: { "en-EN": "The Web API publishes work here instead of doing it in the request.", "pt-PT": "A Web API publica aqui o trabalho em vez de o fazer no pedido." } },
      { id: "fp", label: "FileProcessor", sub: "worker", kind: "worker", x: C[2], y: R[2], detail: { "en-EN": "Consumes upload messages and processes files asynchronously.", "pt-PT": "Consome as mensagens de upload e processa os ficheiros de forma assíncrona." } },
      { id: "sched", label: "Scheduler", sub: "cron", kind: "worker", x: C[3], y: R[2], detail: { "en-EN": "Runs recurring jobs, such as purging expired refresh tokens.", "pt-PT": "Corre tarefas recorrentes, como apagar refresh tokens expirados." } },
    ],
    edges: [
      { id: "client-api", from: "client", to: "api", points: [[RE[0], RM[1]], [LE[1], RM[1]]] },
      { id: "api-app", from: "api", to: "app", points: [[RE[1], RM[1]], [LE[2], RM[1]]] },
      { id: "app-db", from: "app", to: "db", points: [[RE[2], RM[1]], [LE[3], RM[1]]] },
      { id: "api-redis", from: "api", to: "redis", points: [[CM[1], R[1]], [CM[1], R[0] + NODE_H]] },
      { id: "app-minio", from: "app", to: "minio", points: [[CM[2], R[1]], [CM[2], R[0] + NODE_H]] },
      { id: "api-aspire", from: "api", to: "aspire", async: true, points: [[230, R[1]], [230, 140], [CM[0], 140], [CM[0], R[0] + NODE_H]] },
      { id: "api-mq", from: "api", to: "mq", async: true, points: [[CM[1], R[1] + NODE_H], [CM[1], R[2]]] },
      { id: "mq-fp", from: "mq", to: "fp", async: true, points: [[RE[1], RM[2]], [LE[2], RM[2]]] },
      { id: "sched-db", from: "sched", to: "db", points: [[CM[3], R[2]], [CM[3], R[1] + NODE_H]] },
    ],
    trace: ["client-api", "api-app", "app-db", "api-mq", "mq-fp"],
  },

  "dotnet-web-api": {
    width: 720,
    height: 440,
    nodes: [
      { id: "client", label: "Client", sub: "bearer token", kind: "client", x: C[0], y: R[1], detail: { "en-EN": "Sends an access token that carries action:resource permission claims.", "pt-PT": "Envia um access token com claims de permissão action:resource." } },
      { id: "endpoints", label: "Endpoints", sub: "Carter", kind: "service", x: C[1], y: R[1], detail: { "en-EN": "Each endpoint declares the permission it needs, such as read:todo.", "pt-PT": "Cada endpoint declara a permissão de que precisa, como read:todo." } },
      { id: "handlers", label: "Handlers", sub: "Wolverine", kind: "service", x: C[2], y: R[1], detail: { "en-EN": "Commands and queries, dispatched in process by Wolverine.", "pt-PT": "Comandos e queries, despachados em processo pelo Wolverine." } },
      { id: "db", label: "PostgreSQL", sub: "Dapper", kind: "store", x: C[3], y: R[1], detail: { "en-EN": "Runtime reads and writes go through Dapper to keep queries explicit.", "pt-PT": "As leituras e escritas passam pelo Dapper para manter as queries explícitas." } },
      { id: "tokens", label: "Tokens", sub: "refresh rotation", kind: "service", x: C[1], y: R[0], detail: { "en-EN": "Refresh tokens rotate on use; replaying a revoked one invalidates the whole family.", "pt-PT": "Os refresh tokens rodam a cada uso; reutilizar um revogado invalida toda a família." } },
      { id: "validation", label: "Validation", sub: "FluentValidation", kind: "service", x: C[2], y: R[0], detail: { "en-EN": "Input is validated before a handler runs.", "pt-PT": "Os dados são validados antes de o handler correr." } },
      { id: "docs", label: "Scalar", sub: "API docs", kind: "client", x: C[1], y: R[2], detail: { "en-EN": "Interactive API documentation.", "pt-PT": "Documentação interativa da API." } },
      { id: "efcore", label: "EF Core", sub: "schema, migrations", kind: "worker", x: C[3], y: R[2], detail: { "en-EN": "Owns the schema and the migrations; it is not used for runtime queries.", "pt-PT": "Define o esquema e as migrações; não é usado nas queries em runtime." } },
    ],
    edges: [
      { id: "client-endpoints", from: "client", to: "endpoints", points: [[RE[0], RM[1]], [LE[1], RM[1]]] },
      { id: "endpoints-tokens", from: "endpoints", to: "tokens", points: [[CM[1], R[1]], [CM[1], R[0] + NODE_H]] },
      { id: "endpoints-handlers", from: "endpoints", to: "handlers", points: [[RE[1], RM[1]], [LE[2], RM[1]]] },
      { id: "handlers-validation", from: "handlers", to: "validation", points: [[CM[2], R[1]], [CM[2], R[0] + NODE_H]] },
      { id: "handlers-db", from: "handlers", to: "db", points: [[RE[2], RM[1]], [LE[3], RM[1]]] },
      { id: "endpoints-docs", from: "endpoints", to: "docs", points: [[CM[1], R[1] + NODE_H], [CM[1], R[2]]] },
      { id: "efcore-db", from: "efcore", to: "db", async: true, points: [[CM[3], R[2]], [CM[3], R[1] + NODE_H]] },
    ],
    trace: ["client-endpoints", "endpoints-tokens", "endpoints-handlers", "handlers-validation", "handlers-db"],
  },

  "nextjs-auth-dashboard": {
    width: 720,
    height: 440,
    nodes: [
      { id: "browser", label: "Browser", sub: "login form", kind: "client", x: C[0], y: R[1], detail: { "en-EN": "The form submits to a server action; no token ever reaches client JavaScript.", "pt-PT": "O formulário submete para uma server action; nenhum token chega ao JavaScript do cliente." } },
      { id: "proxy", label: "Next.js proxy", sub: "token refresh", kind: "service", x: C[1], y: R[1], detail: { "en-EN": "Refreshes an expired access token before the request reaches the page.", "pt-PT": "Renova um access token expirado antes de o pedido chegar à página." } },
      { id: "action", label: "Server action", sub: "Zod", kind: "service", x: C[2], y: R[1], detail: { "en-EN": "Login and logout run on the server, with Zod-validated input.", "pt-PT": "O login e o logout correm no servidor, com dados validados por Zod." } },
      { id: "client", label: "API client", sub: "typed fetch", kind: "service", x: C[3], y: R[1], detail: { "en-EN": "Typed wrappers for the auth and user endpoints, with Zod response schemas.", "pt-PT": "Funções tipadas para os endpoints de autenticação e utilizador, com esquemas Zod." } },
      { id: "api", label: "REST API", sub: ".NET", kind: "store", x: C[3], y: R[0], detail: { "en-EN": "The .NET API behind it: login, registration, refresh, logout and the current user.", "pt-PT": "A API .NET por trás: login, registo, refresh, logout e o utilizador atual." } },
      { id: "cookie", label: "Cookie", sub: "httpOnly, __Host-", kind: "store", x: C[0], y: R[2], detail: { "en-EN": "Tokens live in httpOnly cookies, with the __Host- prefix in production.", "pt-PT": "Os tokens ficam em cookies httpOnly, com o prefixo __Host- em produção." } },
      { id: "shell", label: "App shell", sub: "shadcn/ui", kind: "client", x: C[2], y: R[2], detail: { "en-EN": "Sidebar, breadcrumbs, profile menu and a language switcher, ready for new pages.", "pt-PT": "Barra lateral, breadcrumbs, menu de perfil e seletor de idioma, prontos para novas páginas." } },
    ],
    edges: [
      { id: "browser-proxy", from: "browser", to: "proxy", points: [[RE[0], RM[1]], [LE[1], RM[1]]] },
      { id: "proxy-cookie", from: "proxy", to: "cookie", points: [[230, R[1] + NODE_H], [230, RM[2]], [RE[0], RM[2]]] },
      { id: "proxy-action", from: "proxy", to: "action", points: [[RE[1], RM[1]], [LE[2], RM[1]]] },
      { id: "action-client", from: "action", to: "client", points: [[RE[2], RM[1]], [LE[3], RM[1]]] },
      { id: "client-api", from: "client", to: "api", points: [[CM[3], R[1]], [CM[3], R[0] + NODE_H]] },
      { id: "proxy-shell", from: "proxy", to: "shell", async: true, points: [[306, R[1] + NODE_H], [306, RM[2]], [LE[2], RM[2]]] },
    ],
    trace: ["browser-proxy", "proxy-cookie", "proxy-action", "action-client", "client-api"],
  },
};

export function getDiagram(slug: string): Diagram | undefined {
  return diagrams[slug];
}
