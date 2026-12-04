# Credit-pack checkout

The paid landing-page cards link to `/checkout?plan=starter`, `/checkout?plan=active`,
and `/checkout?plan=pro`. Signed-out visitors see a Google login prompt; its callback
returns to the selected pack. Signed-in visitors review the pack and choose
**Continue to payment**, which posts the pack ID to `/api/checkout` and opens
Dodo's hosted checkout. The free Starter Trial goes through signup and does not
create a payment.

`src/lib/credit-packs.ts` holds public prices and credit quantities, shared by the
landing page, checkout page, credit-purchase dialog, structured data, and server
credit metadata. The configured live products were read without making a payment:
Starter Pack ₹99 / 100 credits, Active Seeker ₹298 / 400 credits, and Pro Scale
₹599 / 1,000 credits. Update the catalog alongside Dodo product-price changes.

Product IDs and the API key remain server-side: `STARTER_PLAN`, `ACTIVE_PLAN`,
`PRO_PLAN`, and `DODO_PAYMENTS_API_KEY`. `DODO_PAYMENTS_ENVIRONMENT=live_mode`
selects live checkout; other environments use test mode. The server requires a
verified session, validates the pack, rejects cross-origin requests, and derives
customer identity and credits itself. Provider errors do not expose private details.

Checkout returns to the same origin at `/checkout?plan=…&returned=1`, replacing
the legacy `DODO_PAYMENTS_RETURN_URL` destination. Return query parameters only
control the confirmation screen. They never grant credits or start another
purchase; the existing signed `payment.succeeded` webhook remains responsible
for credit fulfillment. Failed/cancelled/expired returns offer another attempt.

The live Resumely webhook points directly to
`https://resumely.tech/api/webhooks/dodo-payments` and subscribes to
`payment.succeeded`. Its existing signing secret was retained.

Validation uses a mocked Dodo session creator and a browser auth fixture, so it
does not charge a card, create a live checkout session, or write test users:

```sh
npm run test:checkout
npm run build
npm start
# In another terminal; BROWSER_BASE_URL can select another local server:
node scripts/check-checkout.mjs
```

Tests cover login-before-payment, the login callback and selected pack, all pack
payloads, metadata ownership, invalid packs, missing configuration, hosted redirects,
expired sessions, provider failures and retries, duplicate clicks, and untrusted
return parameters. A real paid transaction is not part of this automated suite.
