# TanStack Start migration and local performance

The website runs on TanStack Start, TanStack Router, and Vite. The existing screen components remain in `src/app`; `src/routes` owns routing, SSR metadata, and server endpoint registration. There is no Next.js runtime.

## Run locally

Use Node.js 24 and the existing `.env.local` file:

```sh
npm install
npm run dev
```

For the production build locally:

```sh
npm run build
npm start
```

Both commands serve port 3000. Stop the running server before rebuilding, then restart it: Vite replaces the hashed server chunks during a build. No deployment command is involved.

Existing `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_CONVEX_SITE_URL`, Google credentials, `NEXTAUTH_SECRET` (or `AUTH_SECRET`), and OAuth/payment environment variables continue to work. Only public URLs are exposed to the browser. `VITE_CONVEX_URL` and `VITE_APP_URL` can override the browser URLs. Keep the Google callback registered as `http://localhost:3000/api/auth/callback/google` when browsing localhost; the request origin determines the callback and cookie scope.

The configured Convex deployment is reused. This migration does not deploy or modify backend functions. Use an existing development deployment for local data isolation; `npx convex dev` changes the selected backend and should be run deliberately.

## Vercel production

`vercel.json` selects TanStack Start. On Vercel, the build enables Nitro's `vercel` preset to emit `.vercel/output`, including the Node 24 server function, dynamic routing, and static assets. A build check rejects missing server routing so a static-only deployment cannot silently return platform 404s. Ordinary local builds keep the existing `dist` output and `npm start` workflow.

Deploy with `vercel deploy --prod` only when a production deployment is intended. Production uses the existing Vercel project environment variables; local `.env` files and generated output are excluded from source uploads.

## What changed

- The root loader sends a verified session and profile with the HTML. Hydration uses that profile immediately while a Convex subscription connects, and live updates remain authoritative. Account changes, deletion, and sign-out cannot reuse a previous user's initial profile.
- Auth.js stores the Convex user ID in the signed JWT at sign-in. Session reads no longer query Convex; legacy JWTs resolve their ID once and save the upgraded token. The initial profile still requires one Convex read per full page load, plus the live subscription. Navigation reuses the root loader until invalidated.
- Routes split their screen bundles automatically. Static page metadata is separated from screen code so legal/marketing pages do not become eager imports. PDF code stays outside the homepage's initial assets.
- Only the current desktop/mobile editor layout mounts. The hidden layout no longer creates another editor, chat subscription, and PDF render. Preview effects ignore stale asynchronous results and revoke their own blob URLs.
- PDF.js workers and Geist fonts are served locally. The decorative WebGL reveal caps device pixel ratio, respects reduced motion, pauses when hidden, and stops drawing after two seconds.
- Tailwind scans application source explicitly, avoiding classes from generated bundles, extension output, and documentation.

## Verification

```sh
npm run build          # client/server bundles and TypeScript
npm run lint           # web application and local scripts
npm run test:start     # isolated auth/profile regression checks
npm run test:oauth     # 18 existing OAuth protocol tests
npm run check:local    # run with npm start already listening
```

`check:local` targets localhost only. It reads 20 page/API routes, checks protected POST guards, generates the Google authorization URL without completing login, and checks real Auth.js session decoding using a synthetic signed token kept in memory. It does not create users, register OAuth clients, charge credits, or deploy anything.

Local signed-session endpoint samples after migration were 10–16 ms. These are loopback HTTP measurements, not end-to-end authenticated profile-load or browser Core Web Vitals results. Initial route module imports take longer than warm requests. There is no measured production baseline, so no percentage speedup is claimed.

Lighthouse commands and measurement conditions are documented in [Lighthouse verification](lighthouse.md). The public homepage has also been checked in Chrome for keyboard navigation, menu focus restoration, FAQ controls, both color themes, and horizontal overflow at 320px, 768px, and 1440px. A full-page axe check includes offscreen sections with deferred rendering disabled. Interactive Google sign-in, editing, PDF export, checkout, and authenticated flows still require separate browser verification. Auth/profile behavior is covered with isolated tests, and routes/session handling are covered over local HTTP.
