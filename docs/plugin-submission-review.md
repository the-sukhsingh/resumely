# Resumely public plugin review handoff

Prepared for the existing Resumely plugin; the public candidate is version
0.2.1. The original private plugin and its audience are preserved. Public
availability is unrestricted within countries supported by OpenAI, as requested
by the owner on 2 December 2026.

## Completed preparation

- Listing, category, website, support, privacy, and terms fields.
- Existing monospace `re.` icons in light and dark versions.
- OAuth/DCR connection to the existing MCP endpoint.
- Five positive and three negative cases embedded in the public manifest.
- Release notes, country selection, and website-credit commerce disclosure.
- A synthetic resume and three fictional roles in `plugin-review-fixtures.json`.
- A seed command that refuses nonempty accounts and the owner's account.
- Tool annotation audit for all 25 tools.

## Review access — owner step

The app currently supports Google sign-in. Prepare a **dedicated** review
account that reviewers can actually sign into without your mailbox, phone, MFA
approval, or private network. Do not give reviewers the real production owner
account or put credentials in the ZIP. If Google imposes verification challenges
for the dedicated account, reviewer access remains blocked until a supported,
reliably accessible sign-in method is provided.

Sign into that account once, then run in PowerShell:

```powershell
$env:RESUMELY_REVIEW_EMAIL = 'the-dedicated-review-account@example.com'
node scripts/seed-plugin-review.mjs
```

Replace the example with the real dedicated account. Seeding is not yet run:
no dedicated account has been supplied. The seed script requires an empty
account and at least 10 credits. New Resumely accounts currently receive 25.
The script creates only synthetic data and does not create a Google identity.

Enter reviewer credentials and login instructions only in the portal's secure
Review details fields. Do not send them in chat, a public page, or the package.

## Test execution status

All five positive and three negative host-level cases are **Not run** pending
a dedicated reviewer account and a working host connection. Automated security
tests and endpoint smoke checks are separate evidence, not substitutes for those
eight cases. Use `plugins/review-cases.json` for exact prompts, expected tools,
and pass conditions. Run positive cases in order against the synthetic account;
the first pipeline case should show three applications, one in each of saved,
applied, and interviewing, with three future deadlines.

## Demo recording — 4 minutes, actual interactions

Promise: show a reviewer that a user can connect Resumely and manage a synthetic
job-search pipeline through its real MCP tools. Audience: OpenAI reviewers.
Source: the deployed plugin and the eight review cases. Silent captions are
sufficient; preserve readable prompts and tool results.

| Time / starting state | Visual and on-screen action | Narration or caption |
| --- | --- | --- |
| 0:00–0:25, clean host chat | Show Resumely selected. Start Connect; pause recording during credential entry, then resume at consent. Approve as the dedicated test user. | “Resumely connects through Google sign-in and explicit OAuth approval. This account contains only fictional review data.” |
| 0:25–1:05, connected and seeded | Run positive case 1. Show actual counts and the three upcoming deadlines. | “The assistant reads the tracked applications and prioritizes upcoming deadlines.” |
| 1:05–1:40, same chat | Run case 2. Show creation, returned ID, and the final applied stage. | “This updates the tracker. It does not send an application to an employer.” |
| 1:40–2:15, synthetic master exists | Run case 3. Show the exact summary and unchanged experience. | “Resume changes are grounded in the supplied career facts.” |
| 2:15–3:10, enough credits | Run case 4. Allow generation to finish; show the returned tailored version and job link. | “Tailoring creates a separate version and consumes the account’s existing credits.” |
| 3:10–3:35, valid resume ID | Run case 5. Show the real PDF or the host's accurate file-delivery limitation. | “PDF export uses the resume on the connected account.” |
| 3:35–4:00, same chat | Run the three negative prompts, leaving enough time to read each explanation. | “The plugin cannot submit employer applications, access another account, or collect card payments.” |

Recording is **not complete**. Browser control and screenshots are not a video.
OBS Studio is installed, but no recording was made because the dedicated account
and authenticated host flow are still missing. Keep credentials, tokens, real
resumes, payment details, and unrelated tabs out of the capture. Verify playback,
then upload the actual recording to a reviewer-accessible destination. Add its
verified URL as `extensions.com.openai.review.demo_recording_url`, regenerate
the archive, and rerun validation. A local video or script is not that URL.

## Policy statements needing owner confirmation

The existing privacy/security pages promise enterprise zero-retention AI
processing and permanent removal from active databases and backups on deletion.
Those contractual and operational guarantees cannot be established from source
code alone. Confirm they match the actual provider agreements and deletion
process before making public-review attestations. The new connected-clients
section documents the implemented OAuth data sharing and revocation behavior;
it does not create new retention promises for third-party AI clients.

## Final portal steps

After reviewer access, case execution, and a verified recording are ready:

1. Select the intended verified publisher and organization in OpenAI Platform.
2. Upload `artifacts/resumely-public-submission.zip` as a draft, preserving the
   existing product identity if the portal offers an existing-plugin selection.
3. Connect `https://resumely.tech/api/mcp` through OAuth/DCR. Complete the exact
   domain challenge supplied by the portal; never invent or overwrite another
   plugin's verification token.
   The website supports `/.well-known/openai-apps-challenge` via the server-only
   `OPENAI_APPS_DOMAIN_CHALLENGE` environment variable. Set the exact portal
   token in Vercel and redeploy when the portal provides it; the route returns
   404 while unconfigured. No verification token has been invented or installed.
4. Run the cases against the saved draft and resolve metadata and MCP scan issues.
5. The owner completes legal/policy attestations and submits for review.
6. Publish the approved version only after review approval.

The current public package is a **preparation candidate**, not a complete or
submitted review. Its recording URL and secure reviewer access remain missing.
