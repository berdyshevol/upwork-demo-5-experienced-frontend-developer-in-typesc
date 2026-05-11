# GitHub Repo Explorer

## Live demo

https://upwork-demo-5-experienced-frontend-developer-in-type-da527jclx.vercel.app


A fast, typed Next.js (App Router) dashboard for searching public GitHub repositories.
Built as a deployable demo of an experienced TypeScript / React frontend.

## What it demonstrates

- **App Router + RSC** — initial repo detail page renders on the server with cache headers.
- **Edge runtime API proxy** at `/api/search` keeps the GitHub call off the client and
  caches responses with `s-maxage` + `stale-while-revalidate`.
- **Debounced search (300ms)** with TanStack Query cancellation and `keepPreviousData`
  for flicker-free pagination.
- **URL is the source of truth** — `?q=&sort=&page=` reflect every state change so back
  / forward / share / refresh all do the right thing.
- **Sortable, paginated results** by stars, forks, or recency.
- **Repo detail route** at `/repo/[owner]/[name]` with stats and a markdown-rendered
  README (relative image and link rewriting included).
- **Loading skeletons, empty state, error / 429 toasts, offline detection.**
- **Light / dark theme** with no-flash bootstrap script.
- **Strict TypeScript**, Tailwind, accessible focus states, semantic markup.

## Run locally

```bash
pnpm install
pnpm dev
# open http://localhost:3000
```

Build:

```bash
pnpm build
pnpm start
```

No environment variables required. The app uses GitHub's public REST API
(unauthenticated quota: ~60 search requests / hour / IP). Hitting the limit triggers
a visible toast.

## Deploy

Deploys cleanly to Vercel as-is. The `/api/search` route runs on the edge runtime;
the repo detail page uses `revalidate = 120` for ISR.

Live URL: _to be filled in after deploy_

## Tech stack

- Next.js (latest, App Router) · React 19 · TypeScript (strict)
- Tailwind CSS
- @tanstack/react-query
- react-markdown + remark-gfm
