# Glowing House Numbers launch checks

Keep LIVE_CHECKOUT disabled until a sample order has passed the full process. Use separate staging D1, Stripe test credentials, a test carrier account and controlled email addresses. The preview deployment deliberately disables checkout and strips payment and carrier credentials.

## Existing Cloudflare targets

- Production CI uses Alchemy stage `production` with remote state on `ghn-production-state`. The original local stage was `newrgm`. Never destroy the old state against live resources. Worker `ghn-web` serves the apex and www domains. Worker `ghn-server` serves api.glowinghousenumbers.com. Both bind DB to `ghn-database-newrgm` (b8bfbd45-5c89-4180-ad66-5f15d1ff3032). Keep the original Alchemy state and password. The explicit name and adoption setting let Alchemy reconnect by name if state is missing. Confirm the account and UUID before deployment. The deletion guard applies to Alchemy, not direct API operations.
- Preview uses `GHN_STAGE=preview bun run --cwd packages/infra deploy --stage preview` with preview-only secrets. Its Workers are `ghn-web-preview` and `ghn-server-preview`. Both bind DB to `ghn-preview`. Never copy customer records or production secrets here.
- Promote the reviewed code to the existing production targets, keeping the production bindings and domains. Migrations 0000 to 0003 are applied on production (0002 and 0003 were confirmed applied in December 2026). Check migrations and back up D1 before every production deploy.

## Deployment workflow

Same-repository pull requests into master run tests and create or update `pr-N` with two Workers, a separate D1 database and no payment credentials. The Actions deployment links to `https://ghn-web-pr-N.rocktown-labs.workers.dev`. Keep PR code outside the production cookie domain. Closing or merging destroys that PR stage only. The shared preview state service persists. The older fixed preview can be retired separately once PR deployments are working.

A push to master or a manual run on master verifies and deploys production in place. The production environment accepts only master. Set CLOUDFLARE_API_TOKEN in GitHub Actions, with Workers Scripts and D1 edit for the account and Workers Routes edit and Zone read for the GHN zone. Use separate preview and production environment credentials where possible. Keep the preview and production state tokens and passwords separate. Check the deployment job and URL checks before promoting the store. LIVE_CHECKOUT defaults to disabled. To open ordering, set the GitHub Actions variable `LIVE_CHECKOUT` to `enabled` (Settings, Secrets and variables, Actions, Variables) and re-run the production deploy on master; set it back to `disabled` and re-run to close ordering again. The production deploy refuses to enable checkout without STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. The storefront remains browsable without collecting shipping details.

## Rehearsal

1. Run `bun test apps/server/orders.test.ts`. This uses SQLite with a D1 adapter, signed local events and simulated email delivery. Migrations 0002 and 0003 are already applied on production; for any new migration, check existing D1 columns first, back up existing data and confirm both mail triggers still exist afterwards.
2. Audit existing admin roles. Verify the intended operator independently and assign the admin role by user ID in D1. Sign in again and check access with both an ordinary and an operator account.
3. Configure STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the API Worker. Subscribe /api/webhook to checkout.session.completed and checkout.session.async_payment_succeeded. Confirm a test 102A medium glow bundle charges $59.96 and a single medium glow character charges $21.98 including $6.99 shipping (orders under $50 pay a $6.99 flat rate; $50 and up ship free). Test cancellation, delayed webhook, duplicate delivery, guest and signed-in checkout. Reconcile failed events before checkout drafts expire after seven days.
4. Verify the Cloudflare sending domain. Set EMAIL_ACCOUNT_ID, EMAIL_FROM and a scoped EMAIL_TOKEN. Check receipt, printing, label and completion emails in order. The scheduled Worker claims 20 jobs per minute with a five-minute retry lease. Investigate order_mail rows with attempts >= 8. Confirm delivery history before retrying. Delivery may repeat after a crash.
5. Set SHIP_FROM to a JSON Shippo address and SHIPPO_API_KEY to the carrier credential. Confirm recipient, actual packed weight and dimensions. Start printing in admin, download the specification, pack, then purchase one label. A pendingRate reservation blocks duplicate purchase. Reconcile with Shippo before clearing a failed reservation. Label creation currently records shipped. Carrier acceptance and delivery are separate future events.
6. Load test webhook bursts, monitor oldest queued email and D1 latency, and check cache headers on deployed assets and private responses. Add checkout rate limits and alerts. Move mail delivery to Cloudflare Queues if sustained demand exceeds the scheduled batch capacity.

## Before accepting money

- Qualify one typeface and size first. Version each glyph model and its mounting pattern. Check narrow strokes, hole alignment, mounting strength, material exposure and afterglow on physical prints. Store approved files privately in R2 and resolve every ordered character to a specific revision. Block unavailable variants. A JSON order specification alone cannot drive a printer.
- Confirm shipping prices, supported destinations, tax collection, refund handling, support contact, privacy, returns and lead times. Publish policies and remove remaining unsupported product claims. Validate address handling and carrier rate ownership. Add separate packing and carrier handoff states.
- Exercise recovery for delayed payments, duplicate checkouts, refunds, lost labels, suppressed email and interrupted production. Keep staging orders and emails separate from customers.
