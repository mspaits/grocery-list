# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm**.

- `pnpm dev` — dev server (http://localhost:3000)
- `pnpm build` / `pnpm start` — production build / serve it
- `pnpm lint` / `pnpm lint:fix` — ESLint (next core-web-vitals + typescript configs)
- `pnpm format` / `pnpm format:check` — Prettier (tabs, single quotes, width 100, Tailwind class sorting)
- `pnpm typecheck` — `tsc --noEmit`
- `pnpm tasks` / `pnpm tasks:stop` — Tasks.md kanban board in Docker at http://localhost:8338

There is no test framework set up.

Git hooks (lefthook, installed via `pnpm install`): pre-commit runs Prettier + `eslint --fix` on staged files and re-stages fixes; pre-push runs `pnpm typecheck`. This repo is a personal fork of the Code Club repo; committing and pushing directly to `main` is fine here (the PR rule in CONTRIBUTING.md is the upstream club's convention).

Requires `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env` — the DB modules throw at import time without them.

## Architecture

Next.js 16 App Router, React 19, TypeScript, Tailwind v4, shadcn (base-ui primitives, `components/ui/`), lucide icons. Deployed to Vercel with a Turso (serverless SQLite) database.

**Data flow:** route `page.tsx` files are async server components that call `getUser()` and `fullList()`, then pass the rows as `initialList` to a `'use client'` component (`Home.tsx` for `/main-list`, `History.tsx` for `/history`). The client component holds the list in `useState`, updates it optimistically, and calls server actions to persist changes.

**Server actions / DB layer:** `app/components/TursoAuth.tsx` is a `'use server'` module holding all DB access (`fullList`, `addToDB`, `checkDB`, `setActiveStateDB`, `deleteFromDB`) plus cookie auth (`getUser`). Despite the name and location, it is not a component or auth-only. `app/api/all-groceries/route.ts` has its own separate connection and returns every row unfiltered.

**Single table `grocerylist`:** one row per item, shared by the active list and history:

- `active` = 1 → on the shopping list; `active` = 0 → in purchase history. "Move to history" sets `active = 0` and unchecks the item rather than moving rows.
- `isChecked` is stored as 0/1 and must be converted to boolean on read (`row.isChecked === 1`).
- The primary key column is `ID`; `fullList` maps it to `id`, and inserts use `RETURNING ID AS id`.
- Rows are scoped by `username`.

Types live in `app/components/TypeDefinitions.tsx` (`groceryObject`, and `userAddedGrocObj` = without `id`).

**Sorting:** lists are ordered by store, then section — implemented as two chained stable sorts (section first, then store). This logic is duplicated in `fullList` (server) and `Home.tsx` `addItem` (client); keep them in sync. `ToBuyList.tsx` renders one card per store and is shared by both pages.

**Auth:** there is no real auth. `LoginForm.tsx` sets a `userName` cookie client-side via `document.cookie`; `getUser()` reads it server-side and redirects to `/` if missing; `Navbar.tsx` logout clears it. `app/page.tsx` redirects logged-in users to `/main-list`.

**Loading screens:** `app/loading.tsx` uses `LoadingScreen.tsx` (CSS module animation). `LoadingScreenSpaits.tsx` is an alternate JS-driven version, previewed at `/loading-test`.

## Task board

Work items are markdown cards in `tasks/boards/<lane>/` (`backlog`, `active`, `complete`, `plan and resources`). Prettier ignores `tasks/`, so don't reformat those files.
