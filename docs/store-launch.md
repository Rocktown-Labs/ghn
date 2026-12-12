# Glowing House Numbers launch checks

Keep LIVE_CHECKOUT disabled until a sample order has passed the full process. Use separate staging D1, Stripe test credentials, a test carrier account and controlled email addresses. The current Alchemy nonlocal target points at production domains. Configure separate staging targets before deploying a rehearsal.

## Rehearsal

1. Run `bun test apps/server/orders.test.ts`. This uses SQLite with a D1 adapter, signed local events and simulated email delivery. Check existing D1 columns against migrations 0002 and 0003 before applying them. Back up existing data. Check that both mail triggers exist after migration.
2. Audit existing admin roles. Verify the intended operator independently and assign the admin role by user ID in D1. Sign in again and check access with both an ordinary and an operator account.
3. Configure STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the API Worker. Subscribe /api/webhook to checkout.session.completed and checkout.session.async_payment_succeeded. Confirm a test 102A medium glow bundle charges $59.96 and a single medium glow character charges $19.98 including shipping. Test cancellation, delayed webhook, duplicate delivery, guest and signed-in checkout. Reconcile failed events before checkout drafts expire after seven days.
4. Verify the Cloudflare sending domain. Set EMAIL_ACCOUNT_ID, EMAIL_FROM and a scoped EMAIL_TOKEN. Check receipt, printing, label and completion emails in order. The scheduled Worker claims 20 jobs per minute with a five-minute retry lease. Investigate order_mail rows with attempts >= 8. Confirm delivery history before retrying. Delivery may repeat after a crash.
5. Set SHIP_FROM to a JSON Shippo address and SHIPPO_API_KEY to the carrier credential. Confirm recipient, actual packed weight and dimensions. Start printing in admin, download the specification, pack, then purchase one label. A pendingRate reservation blocks duplicate purchase. Reconcile with Shippo before clearing a failed reservation. Label creation currently records shipped. Carrier acceptance and delivery are separate future events.
6. Load test webhook bursts, monitor oldest queued email and D1 latency, and check cache headers on deployed assets and private responses. Add checkout rate limits and alerts. Move mail delivery to Cloudflare Queues if sustained demand exceeds the scheduled batch capacity.

## Before accepting money

- Qualify one typeface and size first. Version each glyph model and its mounting pattern. Check narrow strokes, hole alignment, mounting strength, material exposure and afterglow on physical prints. Store approved files privately in R2 and resolve every ordered character to a specific revision. Block unavailable variants. A JSON order specification alone cannot drive a printer.
- Confirm shipping prices, supported destinations, tax collection, refund handling, support contact, privacy, returns and lead times. Publish policies and remove remaining unsupported product claims. Validate address handling and carrier rate ownership. Add separate packing and carrier handoff states.
- Exercise recovery for delayed payments, duplicate checkouts, refunds, lost labels, suppressed email and interrupted production. Keep staging orders and emails separate from customers.
