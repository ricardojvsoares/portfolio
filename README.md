# Portfolio

Personal portfolio of Ricardo Soares — https://ricardosoares.dev

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui (Base UI)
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
- Profile, projects, navigation and social links: `src/data/{pt-PT,en-EN}/*.json`
- CVs: `public/CV_Ricardo_Soares_{PT,EN}.pdf`
- Icons: `src/app/icon.svg` (source), `favicon.ico`, `apple-icon.png`, `public/icon-{192,512}.png`

`pnpm test` checks that both languages have the same keys and project data.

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
