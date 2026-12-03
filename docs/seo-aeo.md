# Resume search content

Resumely's public knowledge library is served by TanStack Start at `/resume-questions`. The Next-style `src/app` folder contains shared legacy code, not the active file router. No new backend service or generated-at-request-time AI answers are needed.

## Skills and reference decisions

Used the find-skills workflow to discover [programmatic-seo](https://skills.sh/coreyhaines31/marketingskills/programmatic-seo) and [ai-seo](https://skills.sh/coreyhaines31/marketingskills/ai-seo), both from Corey Haines's marketing skills. The skills CLI could not reach the npm registry in the sandbox, so discovery and the core SKILL.md instructions were read through the web instead. No skill dependency was added to the application.

- [Programmatic SEO instructions](https://github.com/coreyhaines31/marketingskills/blob/main/skills/programmatic-seo/SKILL.md)
- [AI SEO instructions](https://github.com/coreyhaines31/marketingskills/blob/main/skills/ai-seo/SKILL.md)
- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: optimizing for generative AI](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)

Official engine documentation takes precedence over speculative skill tactics. Useful, crawlable content supports both SEO and answer-engine retrieval. There is no ranking, citation, or indexing guarantee. Special AI text files and special AI schema are not Google inclusion requirements.

## Content model and coverage

`src/content/resume-questions/questions.ts` contains an explicit, finite catalogue of 120 original answers in 12 topics: basics, formatting, ATS, experience, education, skills, career changes, personal information, applications, review, international conventions, and profession-specific examples. This is broad initial coverage, not a claim that every possible resume question has been answered. No keyword-volume research or existing search-performance data was available; the topics are based on user needs, not invented traffic forecasts.

Each record has one canonical intent, a stable slug, a direct answer, specific practical advice, an illustrative example, a caution, and a content date. Similar wording variants belong on the same answer page. Do not generate a role × country × keyword Cartesian product. Do not publish a record that only swaps nouns from another answer.

The hub links every question in its server-rendered HTML; every topic links its members; every answer links the hub, its topic, related answers, sources, editorial policy, and relevant product tools. Search runs locally over catalogue summaries without generating indexable query-string pages. Full answer content stays in server modules; the browser receives only the current answer or the smaller catalogue it needs.

## Structured data and crawl policy

Answer pages expose `Article`, a nested `Question` with `acceptedAnswer`, and `BreadcrumbList`. The complete answer text matches visible article content. Collection pages expose `CollectionPage` and `ItemList`. These are descriptive semantics, not claims of Google rich-result eligibility. `QAPage` is not used because there are no user-submitted competing answers. FAQ rich results are not promised for this commercial resume library.

Titles, descriptions, canonical URLs, Open Graph, and Twitter metadata are specific to the page. The canonical public origin is fixed in `src/lib/seo.ts`, independent of local app URLs and untrusted request hosts. JSON-LD serialization escapes HTML script terminators. Unknown slugs and topics return HTTP 404 and noindex. Private application pages have noindex directives; robots rules preserve the private paths while allowing `/resume-questions` (a plain `/resume` disallow would block it). Robots is not authorization; existing authentication remains responsible for access control.

The XML sitemap is driven by the same content records as the routes. Content dates are explicit and are not refreshed on each build. Existing `llms.txt` links the human-readable library and policy; it is supplemental navigation, not a ranking mechanism. Keep signed-in HTML responses private rather than adding shared CDN caches to session-bearing pages.

## Publishing and maintenance

1. Add a genuinely distinct question to the relevant group with an accurate, descriptive slug. Do not change existing slugs casually.
2. Write the answer, practical advice, example, and caution. Verify factual claims, retain employer-specific caveats, and never invent measurements or credentials.
3. Check background sources. For country-specific, government, or licensed roles, consult the current official employer or regulator rather than embedding volatile requirements.
4. Update that record's date only when its content changes, using the optional final tuple field. The original publication date stays fixed. The sitemap derives answer dates and each topic's latest modification from its records.
5. Keep AI assistance, publisher identity, and limits transparent in the editorial policy. Do not add fictional reviewers, credentials, testimonials, or review dates.
6. Run `npm run build`, `npm run test:seo`, and `npm run lint` before release. `npm run test:seo -- --content-only` checks the content and crawl configuration without a built server.

Before an eventual user-authorized production release, obtain editorial review of the AI-assisted library, especially country-specific and regulated-profession content. No deployment, push, sitemap submission, indexing API notification, external analytics configuration, or publication is part of this implementation.

After a future release, verify representative URLs in Google Search Console and Bing Webmaster Tools, submit the sitemap, inspect indexing exclusions and crawl errors, and track impressions, clicks, referrals, and resume-tool conversions. Establish a small portfolio of priority questions and record actual engine citations over time rather than treating one AI response as a stable ranking. Refresh content when employer conventions or official references change; requests for missing questions can go through the existing support channel.

## Local verification limits

The regression script crawls the built application without executing JavaScript and checks all answer pages, topic membership, metadata, schema/visible-answer agreement, private-page directives, sitemap entries, real 404s, homepage FAQ parity, and search normalization. A local in-app browser preview was attempted but its webview failed to attach. Interactive browser, mobile viewport, and visual layout verification are therefore not claimed.

Validation on December 4, 2026: production client/server build and TypeScript passed; all 120 answer pages and 12 topic pages passed the HTTP regression checks; lint passed with 63 existing repository warnings and zero errors.
