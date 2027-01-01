# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

The Team Despond website. The client's requirements are in `context/Team_Despond_Website_Development_Brief_*.pdf`. Read it before building features.

Current state: the public site (home, about, services, work, project pages, contact) is built and runs on the client's real projects, stored in code. Not built yet: the admin dashboard, which is the brief's key requirement (the client adds, edits and removes projects without a developer), enquiry email delivery and analytics. Auth and the database are still untouched scaffold from `create-tsrouter-app`, and no page uses them.

## Commands

- `npm run dev`: dev server on port 3000 (SSR runs inside workerd through the Cloudflare Vite plugin)
- `npm run build`: production build. It also regenerates `src/routeTree.gen.ts`.
- `npm run preview`: preview the built app
- `npm run deploy`: build, then `wrangler deploy` (worker name `team-despond`)
- `npm run db:generate | db:migrate | db:push | db:pull | db:studio`: drizzle-kit. Reads `DATABASE_URL` from `.env.local`. Migrations are written to `./drizzle`.
- Type-check: `npx tsc --noEmit`. One error is known: `drizzle.config.ts` passes a possibly undefined `DATABASE_URL`. Any other error is new.

There is no test runner and no linter configured yet. The project uses npm (see `.cta.json`). A stray `bun.lock` also exists; don't let lockfiles diverge.

## Architecture

- **Routing**: TanStack Router file-based routing in `src/routes/`. `src/routeTree.gen.ts` is generated, so never edit it (it is read-only in VS Code settings). `__root.tsx` is the HTML shell (`shellComponent`). It loads `styles.css?url` and mounts TanStack devtools (dev only). The public pages sit under the pathless layout `_site.tsx` (nav and footer from `src/components/Chrome.tsx`), so their route ids are `/_site/...` while their URLs are `/`, `/work` and so on. The router is built in `src/router.tsx` (`getRouter`, preload on intent).
- **Content**: all content and its types live in `src/content/site.ts`, shaped like the D1 rows the admin will manage. Route loaders read it through the server functions in `src/server/content.ts`, the intended place to swap in D1 queries. That seam leaks: `EnquiryForm.tsx` and several routes import `services`, `serviceBySlug`, `photos` or `contact` straight from `site.ts`, so moving services to the database means changing those too.
- **Real work and placeholders**: all projects are the client's own, from the shared Drive folder and video links they sent. There is no real estate work yet, so that filter shows its empty state. Two photos (`bondi`, `cameraCrew`) are still stand-ins hotlinked from Wikimedia Commons, credited in the footer. So is the night car (`filmNight`) that opens the home hero, but the client asked to keep that one. Never invent client facts: unknown `contact` fields stay `null` and render as a marked gap through `<Fill>` (`Chrome.tsx`).
- **Photos**: render them with `<Photo>`. Client photos live at `public/photos/<key>/<width>px-<key>.jpg` in 960, 1280 and 1920 (none wider than the original, and 960 and 1280 must exist). `srcSet()` and the two three.js scenes derive other sizes by replacing `/1280px-` in the URL, so a photo named differently gets no `srcset`. A project's `posters` are shown whole, and the first one is its card on the Work page. Photos drawn to WebGL need a host that sends CORS headers. In `base.css`, any `[data-slot]` element that contains an `<img>` hides its other direct children unless they carry `data-keep`.
- **Video**: `<VideoEmbed>` handles YouTube, Vimeo, self-hosted files in `public/videos` and Facebook. Facebook refuses to embed the client's two films there, so those link out. Cloudflare limits a static asset to 25 MiB: encode to 1080p H.264 with `-movflags +faststart` and stay under that.
- **Enquiries**: `src/server/enquiry.ts` holds `checkEnquiry`, the validation shared by the form and the server. `sendEnquiry` always returns `not-connected` for valid input, and the form tells the visitor nothing was sent. Keep that honest until email delivery works.
- **Brand**: the client's logo is `public/logo.png` (500×500 with padding); the nav and footer use the tightly cropped `public/logo-wordmark.png` (437×53). It is a raster, so it is never shown wider than 437px. The accent token (`--color-accent` in `src/tokens.css`) matches the logo red `#ef3536`.
- **Motion**: `src/components/motion.tsx` (`motion` package): `<Reveal>` for spring arrivals and `<RiseWords>` for headline reveals (`trigger="onLoad"` is CSS-only so the first paint never waits for JS). Elements Motion hides carry `data-m`; a `<noscript>` rule in `__root.tsx` shows them without JS. Page changes use native View Transitions (`defaultViewTransition` in `src/router.tsx`); a `vt` prop on `<Photo>` names a photo so it morphs between pages, and each name must be unique per page. Two WebGL set pieces share one lazy three.js chunk: the Work page's 3D reel (`src/components/Reel.tsx`) and the home page's dolly (`src/components/Dolly.tsx`, the statement section as a scroll-driven camera push through the photos, words lit by a `--t` CSS variable). Both are gated by `useCinema()` in `motion.tsx` (desktop, fine pointer, WebGL2, no reduced motion) and render only while on screen; the dolly takes a `fallback` that is the plain statement section. The home hero has its own raw WebGL focus pull (`src/components/rack-focus.ts`, no three.js), which falls back to a CSS crossfade.
- **Server code**: use `createServerFn` from `@tanstack/react-start` for RPC-style calls. For HTTP endpoints, put a `server.handlers` object in a route file (for example, `src/routes/api/auth/$.ts`).
- **Runtime**: the app deploys to Cloudflare Workers (`main: @tanstack/react-start/server-entry`, `nodejs_compat`). Bindings (D1/KV/R2) and public vars go in `wrangler.jsonc`. Secrets are set with `wrangler secret put`.
- **Auth**: Better Auth with email/password (`src/lib/auth.ts`). The catch-all `/api/auth/$` route serves it, with the `tanstackStartCookies()` plugin. On the client, use `authClient` from `src/lib/auth-client.ts`. Auth has **no database adapter configured yet**, so it is stateless. Env vars: `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`.
- **DB**: Drizzle + `better-sqlite3` (`src/db/index.ts`, schema in `src/db/schema.ts`, which still holds the demo `todos` table). Caveat: `better-sqlite3` is a native Node module and won't run inside the Workers runtime. A real deployed DB needs a different driver (for example, Cloudflare D1 with `drizzle-orm/d1`).
- **Styling**: the public site uses hand-written semantic classes (`.section`, `.btn`, `.bento`) in `src/styles.css`, not Tailwind utilities. Design tokens are in `src/tokens.css` (dark only) and element defaults in `src/base.css`. The rules in `styles.css` are unlayered, so they override Tailwind utilities on the same element. The comments at the top of `styles.css` record the design direction and waivers from the Hallmark design skill; keep them.
- **shadcn**: configured in `components.json` (new-york, zinc, lucide), but no components are installed and its theme variables (`--background`, `--primary` and so on) are not defined, so the first component needs them mapped to the site's tokens. Add components with `pnpm dlx shadcn@latest add <component>` (from `.cursorrules`); they go into `src/components/ui`. Use `cn()` from `src/lib/utils.ts` for class merging.
- **Import aliases**: `#/*` → `src/*` (package.json `imports`, used by shadcn config) and `@/*` → `src/*`. Prefer `#/`.
- TS is strict, with `noUnusedLocals`/`noUnusedParameters` and `verbatimModuleSyntax` (use `import type` for type-only imports).
