# Lighthouse verification

Measured December 4, 2026, on the anonymous **local production homepage**, using
Lighthouse 13.7.0, Chrome 158, and Node.js 24, with live vector illustrations and visible
landing-page animations enabled. These results do not claim a deployment.

The four-run baseline below was recorded at `a4834bb`, before restoring the original
feature compositions. The restoration passed build, TypeScript, lint, browser,
accessibility, and motion checks. Its local mobile spot check scored 93 performance,
100 accessibility, and 100 best practices; report:
[original artwork](../artifacts/lighthouse/original-art-mobile-1.report.html).

## Performance

| Run | Mobile | Desktop |
| --- | ---: | ---: |
| 1 | 99 | 100 |
| 2 | 97 | — |
| 3 | 100 | — |

Mobile uses the default simulated mobile network and 4x CPU slowdown. Across the three
runs, LCP was 0.91–1.26 seconds, CLS was 0, and blocking time was 46–205 ms. Desktop used
the standard desktop preset and recorded 0.26-second LCP, 0 CLS, and 35 ms blocking time.

Reports: [mobile 1](../artifacts/lighthouse/motion-final-mobile-1.report.html),
[mobile 2](../artifacts/lighthouse/motion-final-mobile-2.report.html),
[mobile 3](../artifacts/lighthouse/motion-final-mobile-3.report.html),
[desktop](../artifacts/lighthouse/motion-final-desktop-1.report.html).

## Accessibility

All four Lighthouse runs scored **100**. Full-page axe checks found no violations in
the checked WCAG rules in light or dark mode, with deferred rendering disabled.
Browser checks cover the skip link, keyboard navigation, hero actions, theme switching,
headline control, all 12 live illustration scenes, and widths of 320, 768, and 1440px. Motion
checks cover actual shader/SVG/pixel movement, pause controls, offscreen pausing,
reduced motion, rapid FAQ reversals, no-JavaScript rendering, and hydrated navigation.
A manual screen-reader walkthrough was not performed.

## Best practices

All four Lighthouse runs scored **100**. This UI change passed production build,
TypeScript, targeted lint, browser regressions, and the landing-motion checks.
Sign-in browser tests mock the authentication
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
script for sign-in, theme switching, the headline, scrolling, and landing-page motion.
Its header keeps the logo and theme toggle; resume actions live in the hero. It uses
system fonts with no font download dependency. Its head
retains route metadata and CSS while excluding unused application script and font
preloads. Its server route renders the same route tree without app hydration data.
Requests carrying a session cookie fall through to the existing SSR handler. Signed-in
visitors and the rest of the app keep
TanStack Start's normal hydration and routing. Returning home through the running app
also keeps normal hydration. Authentication actions are shared between both paths.
Account changes in another tab reload the anonymous page with a verified session.

Feature previews render the original HTML layouts with duotone SVG icons and vector
connectors, with no raster preview requests. Workflow
illustrations use the original isometric vector paths. Fixed viewboxes preserve their
space; headings and descriptions remain selectable HTML. CSS transform/opacity animations
bring the shader, vector scenes, and pricing pixels to life. Section-boundary observers
defer painting vector canvases and creating their animations until first view, reserving
their aspect ratios. Scene observers pause motion outside a small viewport buffer;
document visibility pauses background tabs, and a hero control
lets visitors pause ambient motion. Reduced-motion preferences suppress ambient movement.
Both anonymous HTML and hydrated navigation share the same small motion controller.

FAQ panels keep native details semantics and work without JavaScript. Pointer activation
uses a 220ms opening / 180ms closing Web Animations transition with measured panel height;
rapid toggles reverse from the current position. Keyboard activation and reduced-motion
preferences change the panel immediately. There is no delayed content entrance or audit
override. Verify the motion, fallback, interruption, and both rendering paths with:

```sh
npm run build
# With the production server running (BROWSER_BASE_URL overrides the default port):
node scripts/check-landing-motion.mjs
node scripts/check-browser.mjs
```

Latin webfonts use hashed Vite asset URLs, early preload hints, optional display, and
full-font fallbacks for other characters. A slow first visit can retain the system font
instead of swapping after paint. To regenerate the subsets after changing source fonts:

```sh
python -m pip install fonttools brotli
python scripts/subset-webfonts.py
```

The font license is included in `src/assets/Geist-LICENSE.txt`.
