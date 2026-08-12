# Apex Bank — Modern Banking Portal (Next.js 15)

A full-stack banking demo — send money, add money, deposits, loans,
virtual/physical Visa cards, bill pay, a transactions dashboard, and an
admin control panel — converted to **Next.js 15 (App Router)**,
**TypeScript**, and **Tailwind CSS v4**.

This is a straight architectural port of an existing Vite + Express
project: every API endpoint, the database layer, and every view/component
were carried over with the same behavior. Nothing was redesigned.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Login

- Admin: `admin@apexbank.com` / `admin`
- Demo user: `piyasreza244@gmail.com` / `piyas`
- Demo user: `sarah@bank.com` / `sarah`
- Or register a new account from the landing page.

## Environment variables

Copy `.env.example` to `.env` and fill in `DATABASE_URL` if you have a
Neon Postgres database:

```bash
cp .env.example .env
```

If `DATABASE_URL` is left blank, the app automatically falls back to a
local JSON file database (`banking-data.json`, created on first run) —
no setup required, works immediately after `npm install && npm run dev`.

If you do set `DATABASE_URL`, the app auto-creates its tables and seeds
demo data into Neon on first request.

> **Security note:** if you're reusing an old `.env` from a prior version
> of this project, make sure any database credentials in it haven't been
> shared or committed anywhere. Rotate the password in your Neon
> dashboard if you're unsure.

## Project structure

```
app/
  layout.tsx          Root layout, loads global styles/fonts
  globals.css          Tailwind v4 + custom theme/scrollbar styles
  page.tsx             Client-side app shell (session state + view router)
  api/                 Route handlers — one-to-one with the original
                        Express endpoints (auth, users, transactions,
                        cards, bills, deposits, loans, stats)
components/             All UI views (Navbar, Dashboard, SendMoney, etc.)
lib/
  types.ts              Shared TypeScript types
  session.ts            In-memory "current user" session helper
  db/
    schema.ts            Drizzle ORM schema (Postgres)
    db-service.ts         Data access layer — Postgres via Neon, or a
                          local JSON file fallback
```

## Notes on the port

- **Routing model**: the original app is a single-page app that switches
  "views" by client-side state rather than URL routes (`currentView` in
  `page.tsx`). That's preserved as-is — `app/page.tsx` is a single client
  component, and there's intentionally no `/dashboard`, `/loans`, etc.
  URL segments. If you'd like real URL-based routing (e.g.
  `app/dashboard/page.tsx`, `app/loans/page.tsx`) so pages are
  bookmarkable/shareable, that's a follow-up refactor, not part of this
  conversion.
- **Session handling**: like the original Express server, the "current
  logged-in user" is tracked with a single in-memory variable
  (`lib/session.ts`) rather than real cookie/JWT auth. This works
  correctly for local dev (`npm run dev`) and for a single-instance
  production deployment (`npm run build && npm run start`), but will
  **not** work correctly if deployed across multiple serverless function
  instances (e.g. Vercel's default scaling), since each instance has its
  own memory. For a real multi-user production deployment, replace this
  with proper session cookies or JWTs.
- **Card balances** are only tracked in the local JSON file store (this
  matches the original server's behavior — card creation/loading isn't
  wired into the Neon/Drizzle schema).

## Build for production

```bash
npm run build
npm run start
```

## A note on verification

`npm install` could not be run in the sandbox this project was built in
(no network access), so the install/build/dev steps haven't been executed
end-to-end here. Every import path was checked by hand to resolve to a
real file, and all API endpoints were checked against every `fetch()`
call in the UI components. Please run `npm install && npm run dev`
yourself and let me know if anything doesn't come up cleanly — happy to
fix it.
admin@apexbank.com - admin
