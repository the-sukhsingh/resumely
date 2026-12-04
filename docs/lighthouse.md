# Lighthouse verification

Measured December 4, 2026, on the anonymous **local production homepage**, using
Lighthouse 13.7.0, Chrome 158, and Node.js 24. These results do not claim a deployment.

## Performance

| Run | Mobile | Desktop |
| --- | ---: | ---: |
| 1 | 99 | 100 |
| 2 | 100 | — |
| 3 | 100 | — |

Mobile uses the default simulated mobile network and 4x CPU slowdown. Across the three
runs, LCP was 0.91–0.92 seconds, CLS was 0, and blocking time was 28–142 ms. Desktop used
the standard desktop preset and recorded 0.26-second LCP, 0 CLS, and 6 ms blocking time.

Reports: [mobile 1](../artifacts/lighthouse/final-mobile-1.report.html),
[mobile 2](../artifacts/lighthouse/final-mobile-2.report.html),
[mobile 3](../artifacts/lighthouse/final-mobile-3.report.html),
[desktop](../artifacts/lighthouse/final-desktop-1.report.html).

## Accessibility

All four Lighthouse runs scored **100**. Full-page axe checks found no violations in
the checked WCAG rules in light or dark mode, with deferred rendering disabled.
Browser checks cover the skip link, keyboard navigation, menu focus restoration, theme
switching, headline control, FAQ, all preview images, and widths of 320, 768, and 1440px.
A manual screen-reader walkthrough was not performed.

## Best practices

All four Lighthouse runs scored **100**. Production build, TypeScript, auth/profile
regressions, all 18 OAuth tests, SEO checks for 120 answer pages and 12 topics, HTTP guards,
compression, anonymous/authenticated rendering boundaries, and browser regressions passed.
Lint completed with 0 errors and 62 warnings. Sign-in browser tests mock the authentication
responses; real Google sign-in, editing, PDF export, checkout, and authenticated browser
flows still need their own end-to-end verification.

## Repeat the checks

Use Node.js 24 and Chrome. Build and serve the production app:

```sh
npm ci
npm run build
npm start
```

In another terminal, run the standard mobile audit three times:

```sh
npm run audit:lighthouse -- --runs=3 --label=final
npm run audit:lighthouse -- --desktop --runs=1 --label=final
npm run test:browser
```

An optional first argument selects another URL, including the deployed site:

```sh
npm run audit:lighthouse -- https://resumely.tech --runs=3 --label=production
```

The command saves HTML and JSON reports and a summary under `artifacts/lighthouse/`.
It fails if any run has a performance score of 95 or lower, accessibility below 100,
best practices below 100, or a Lighthouse runtime error. Mobile runs retain Lighthouse's
default network and CPU throttling. Run audits sequentially with builds and other
browser tests stopped to reduce measurement noise. Local production results do not
measure hosting latency or confirm a production deployment.

The optimizations preserve server-rendered content. CSS gradients replace the full-screen
WebGL backdrop, and `content-visibility` defers offscreen rendering. The headline changes
only on explicit activation. The homepage loads a smaller stylesheet; other routes keep
the complete app styles.

An anonymous, direct homepage visit uses server-rendered HTML and a separate browser
script for sign-in, theme switching, the headline, and scrolling. Its navigation menu
uses the native Popover API and system fonts with no font download dependency. Its head
retains route metadata and CSS while excluding unused application script and font
preloads. Its server route renders the same route tree without app hydration data.
Requests carrying a session cookie fall through to the existing SSR handler. Signed-in
visitors and the rest of the app keep
TanStack Start's normal hydration and routing. Returning home through the running app
also keeps normal hydration. Authentication actions are shared between both paths.
Account changes in another tab reload the anonymous page with a verified session.

Decorative feature previews are prerendered at 2x resolution in both themes and lazy
loaded with explicit dimensions. Their headings and descriptions remain selectable HTML.
The background grid uses a static painted layer instead of animated SVG cells. Text
contrast was checked in both themes, including offscreen sections with deferred rendering
disabled during the audit. Recreate previews after changing their source components:

```sh
npm run build
npm run render:previews
npm run build
```

Latin webfonts use hashed Vite asset URLs, early preload hints, optional display, and
full-font fallbacks for other characters. A slow first visit can retain the system font
instead of swapping after paint. To regenerate the subsets after changing source fonts:

```sh
python -m pip install fonttools brotli
python scripts/subset-webfonts.py
```

The font license is included in `src/assets/Geist-LICENSE.txt`.
