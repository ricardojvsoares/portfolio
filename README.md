# Portfolio

Personal portfolio of Ricardo Soares — https://ricardosoares.dev

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui (Base UI)
- Three.js + React Three Fiber (the galaxy behind every page)
- next-intl (pt-PT / en-EN, cookie-based locale)
- Resend (contact form, sent from a server action)
- Vitest

## Setup

```bash
pnpm install
cp .env.example .env   # then fill in RESEND_API
pnpm dev
```

## Environment

| Variable     | Required | Purpose                                                              |
| ------------ | -------- | -------------------------------------------------------------------- |
| `RESEND_API` | Yes      | Resend API key used server-side by the contact form. Never exposed. |

Messages are sent from `contact@ricardosoares.dev` (domain verified in Resend) to the
address in `src/lib/contact.ts`, with `reply_to` set to the visitor's email.
Without `RESEND_API`, the form shows a "temporarily unavailable" message and links to email.

## Content

- UI strings: `messages/{pt-PT,en-EN}.json`
- Profile, projects and social links: `src/data/{pt-PT,en-EN}/*.json`
- Technologies and where each one is used: `src/data/technologies.ts`
- CVs: `public/CV_Ricardo_Soares_{PT,EN}.pdf`
- Icons: `src/app/icon.svg` (source), `favicon.ico`, `apple-icon.png`, `public/icon-{192,512}.png`

`pnpm test` checks that both languages have the same keys and project data.

## The galaxy

One scene and one camera live in the root layout and stay mounted while pages change. Scrolling moves the
camera along a single smooth path; nothing is swapped or rebuilt.

- `src/lib/universe/layout.ts`: where every planet, star and camera view is
- `src/lib/universe/journey.ts`: turns the scroll position into a point on the camera path
- `src/components/universe/`: the renderer (`engine.ts`), shaders and quality levels
- `public/universe/galaxy-{wide,tall}.webp`: the picture shown until the scene is ready, with reduced motion and without WebGL

Blocks marked `data-stop="<view>"` are the places the camera passes, in page order.

To add a project, add it to both `projects.json` files, then give its slug a planet in `systems` and a view in
`poses`, both in `layout.ts`. A job or degree works the same way with `profile.json` and `career`. To add a
technology, add one line to `technologies.ts`; it finds its own place in its constellation.

## Scripts

| Script                      | Purpose                   |
| --------------------------- | ------------------------- |
| `pnpm dev`                  | Local development         |
| `pnpm build` / `pnpm start` | Production build / server |
| `pnpm lint`                 | ESLint                    |
| `pnpm typecheck`            | TypeScript (`tsc`)        |
| `pnpm test`                 | Unit tests (Vitest)       |

## Deploy

Deploy as a standard Next.js app (e.g. Vercel) and set `RESEND_API` in the project's environment variables.
