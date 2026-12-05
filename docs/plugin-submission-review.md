# Resumely plugin review

On 5 December 2026, the owner reported that the walkthrough was uploaded to
YouTube, the plugin was submitted for review, and Resend showed the reviewer
sign-in email as **Delivered**. These are owner-reported portal and delivery
results. Review approval has not been reported. The YouTube URL was not supplied
in this chat, so no URL has been invented or added to the local package.

The preserved public submission package is version 0.2.1. Do not replace the
submitted draft, publish a new release, or deploy changes as part of local cleanup.

## Implemented capabilities

- All 25 Resumely MCP tools at `https://resumely.tech/api/mcp`.
- OAuth authorization with S256 PKCE, expiring access tokens, rotating refresh
  tokens and revocation through `/oauth/connections`.
- Correct destructive annotations for tools that overwrite existing data.
- Existing monospace `re.` branding, website, support, privacy and terms links.
- Five positive and three negative review cases in the public package.
- Availability in all countries supported by OpenAI, as requested by the owner.

## Reviewer access

Login URL: `https://resumely.tech/reviewer-login`.
The sign-in method is an email code sent only to the designated OpenAI review
address. The dedicated account contains one synthetic master resume, three
fictional job applications and 25 initial credits. No Google account setup or
purchase is required for reviewers.

Codes expire after 10 minutes, work once, allow five verification attempts, and
are limited to five sends per hour with at least one minute between sends.
Only keyed hashes are stored through the signed server bridge. Normal users
continue to sign in with Google.

The owner confirmed **Delivered** in Resend. Automated tests cover code
verification, Auth.js session creation and returning to OAuth consent with mocked
email delivery. An actual reviewer mailbox sign-in has not been observed here.
Keep reviewer instructions in the portal's secure fields, outside the plugin ZIP.

## Verification and walkthrough

The authentication suite has 23 tests. A live ChatGPT web connection named
**Resumely Test** demonstrated five positive workflow variants and three negative
boundaries using the owner's account with explicit permission:

- Read pipeline counts, stages and upcoming deadlines.
- Create a clearly fictional Cedar Review Labs job and mark it Applied.
- Create a separate tailored resume linked to that demo job.
- Update and verify only the new version's summary.
- Render a classic PDF: one page, 71,941 bytes. The host returned metadata
  without a downloadable attachment and accurately reported that limitation.
- Decline employer submission, access to another account, and in-chat payment.

The master resume was reported unchanged after read-back verification. The demo
job and new tailored version remain in the account; neither was deleted.
These demonstrations do not establish that the exact synthetic reviewer-fixture
cases were run against the saved portal draft.

The completed walkthrough is 2 minutes 46 seconds, 1920x1080 H.264 with captions
and no audio. The entire file decoded successfully and frames from each section
were checked. Real interactions were used; waiting and navigation were shortened.
No contact details or simulated tool results were inserted into the edited video.

Final local copies are retained outside version control:

- `artifacts/resumely-demo/resumely-walkthrough.mp4`
- `artifacts/resumely-demo/resumely-walkthrough.srt`

Temporary captures, intermediate clips, inspection images and the one-off render
script were removed after the owner uploaded the finished recording to YouTube.
No walkthrough was published to the Resumely website.

## Review follow-up

Wait for the review decision and respond to specific findings. Preserve the
reviewer's account, sample data, credits and email delivery for later reviews.
The source checkout cannot independently verify the portal's legal attestations
or existing contractual claims about AI retention and backup deletion. Approval
and subsequent public publication remain separate from submission for review.
