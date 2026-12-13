import { createAuth } from "@ghn/auth";
// Import all tables directly from the shared @ghn/db workspace package entrypoint
import * as schema from "@ghn/db";
import { inArray, isNull, and, eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import Stripe from "stripe";
import { z } from "zod";

import { checkout, totals } from "../checkout";

interface Bindings {
  DB: D1Database;
  BUNDLE_LIMIT?: string;
  LIVE_CHECKOUT: string;
  SHIP_FROM: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  CORS_ORIGIN: string;
  SHIPPO_API_KEY: string;
}

const storeRouter = new Hono<{ Bindings: Bindings }>();

// ==========================================
// 1. Zod Schemas for Request Validation
// ==========================================

const AbandonCartPayloadSchema = z.object({
  cartItemsJson: z.string().max(32_000),
  email: z.string().email().optional().nullable(),
  id: z.string(),
  userId: z.string().optional().nullable(),
});

// A merchandising threshold. Honor sessions already in Stripe when the offer closes.
const bundlesOpen = async (env: Bindings) => {
  const limit = Number(env.BUNDLE_LIMIT ?? 100);
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    return false;
  }
  const sales = await env.DB.prepare(
    "SELECT coalesce(sum(i.quantity),0) AS sold FROM order_items i JOIN custom_prints p ON p.id=i.custom_print_id WHERE p.type='bundle'"
  ).first<{ sold: number }>();
  return sales !== null && sales.sold < limit;
};
storeRouter.get("/launch", async (c) =>
  c.json({ bundles: await bundlesOpen(c.env) })
);

storeRouter.get("/receipts/:id", async (c) => {
  const [order] = await drizzle(c.env.DB)
    .select({ status: schema.orders.status })
    .from(schema.orders)
    .where(eq(schema.orders.id, c.req.param("id")));
  return c.json({ status: order?.status ?? null });
});

storeRouter.post("/checkout", async (c) => {
  try {
    const body = await c.req.json();

    const result = checkout.safeParse(body);
    if (!result.success) {
      return c.json(
        {
          details: result.error.issues,
          error: "Invalid checkout request details",
        },
        400
      );
    }

    const { cart, email } = result.data;
    if (
      cart.some((item) => item.config.type === "bundle") &&
      !(await bundlesOpen(c.env))
    ) {
      return c.json(
        {
          error:
            "Launch bundles have ended. Remove the bundle and choose individual characters in the shop.",
        },
        409
      );
    }
    const { shipping, total } = totals(cart);
    const validatedLineItems = cart.map((item) => {
      const correctUnitPrice = item.config.price;
      return {
        price_data: {
          currency: "usd",
          product_data: {
            description: `Size: ${item.config.size} (${item.config.font}) • Color: ${item.config.color}`,
            name: `${item.config.line === "envision3d" ? "Envision3D Solid" : "GHN Glowing"} Number "${item.config.digits}"`,
          },
          unit_amount: Math.round(correctUnitPrice * 100),
        },
        quantity: item.quantity,
      };
    });

    if (shipping > 0) {
      validatedLineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            description: "Shipping & Handling rate via carrier service",
            name: "Shipping & Handling",
          },
          unit_amount: shipping,
        },
        quantity: 1,
      });
    }

    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json(
        { error: "Server checkout variables are not configured" },
        500
      );
    }

    if (
      !c.env.STRIPE_SECRET_KEY.startsWith("sk_test_") &&
      c.env.LIVE_CHECKOUT !== "enabled"
    ) {
      return c.json({ error: "Ordering is not open yet." }, 503);
    }
    const stripe = new Stripe(c.env.STRIPE_SECRET_KEY);
    const user = await createAuth().api.getSession({
      headers: c.req.raw.headers,
    });
    const id = crypto.randomUUID();
    await drizzle(c.env.DB)
      .insert(schema.checkouts)
      .values({
        expires: Date.now() + 7 * 86_400_000,
        id,
        payload: JSON.stringify({
          ...result.data,
          shipping,
          total,
          userId: user?.user.id,
        }),
      });
    const session = await stripe.checkout.sessions.create({
      cancel_url: `${c.env.CORS_ORIGIN || "http://localhost:3001"}/cart?checkout_canceled=true`,
      customer_email: email,
      line_items: validatedLineItems,
      metadata: { checkoutId: id },
      mode: "payment",
      success_url: `${c.env.CORS_ORIGIN || "http://localhost:3001"}/cart?receipt=ord-${id}`,
    });

    return c.json({
      receipt: `ord-${id}`,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Server Checkout Session Error:", err);
    return c.json({ error: "Failed to create checkout session" }, 500);
  }
});

// ==========================================
// Confirm payment and queue fulfillment
// ==========================================
storeRouter.post("/webhook", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const signature = c.req.header("stripe-signature");

  if (!signature || !c.env.STRIPE_SECRET_KEY || !c.env.STRIPE_WEBHOOK_SECRET) {
    return c.text("Bad Request: Missing verification keys", 400);
  }

  const stripe = new Stripe(c.env.STRIPE_SECRET_KEY);
  let event: Stripe.Event;

  try {
    const rawBody = await c.req.text();
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      c.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error: unknown) {
    console.error("Stripe Webhook Signature Verification Failed:", error);
    return c.text("Invalid signature", 400);
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.payment_status !== "paid") {
      return c.text("Waiting for payment");
    }
    const id = session.metadata?.checkoutId;
    if (!id) {
      return c.text("Unknown checkout", 400);
    }
    try {
      const orderId = `ord-${id}`;
      const [draft] = await db
        .select()
        .from(schema.checkouts)
        .where(eq(schema.checkouts.id, id));
      if (!draft) {
        const existing = await db
          .select({ id: schema.orders.id })
          .from(schema.orders)
          .where(eq(schema.orders.id, orderId));
        return existing.length
          ? c.text("Already processed")
          : c.text("Missing checkout", 500);
      }
      const { cart, email, shippingAddress, userId, total, shipping } =
        JSON.parse(draft.payload) as z.infer<typeof checkout> & {
          userId?: string;
          total: number;
          shipping: number;
        };
      if (
        session.amount_total !== total ||
        session.currency !== "usd" ||
        typeof session.payment_intent !== "string"
      ) {
        return c.text("Payment mismatch", 400);
      }
      await db.batch([
        db
          .insert(schema.orders)
          .values({
            email,
            id: orderId,
            shippingAddress,
            shippingCost: shipping / 100,
            stripePaymentIntentId: session.payment_intent,
            totalPrice: total / 100,
            userId,
          })
          .onConflictDoNothing(),
        db
          .insert(schema.customPrints)
          .values(
            cart.map(({ config }, i) => ({ ...config, id: `${orderId}-${i}` }))
          )
          .onConflictDoNothing(),
        db
          .insert(schema.orderItems)
          .values(
            cart.map(({ config, quantity }, i) => ({
              customPrintId: `${orderId}-${i}`,
              id: `${orderId}-${i}`,
              orderId,
              quantity,
              unitPrice: config.price,
            }))
          )
          .onConflictDoNothing(),
        db
          .update(schema.abandonedCarts)
          .set({ recovered: true })
          .where(eq(schema.abandonedCarts.email, email)),
        db.delete(schema.checkouts).where(eq(schema.checkouts.id, id)),
      ]);
      console.log(`Order ${orderId} successfully logged to D1 database!`);
      return c.text("Webhook complete: Order written successfully", 200);
    } catch (error: unknown) {
      console.error(
        "Failed to commit order transaction inside Webhook:",
        error
      );
      return c.text("Order processing failed", 500);
    }
  }

  return c.text("Received event", 200);
});

// ==========================================
// 4. ENDPOINT: Abandoned Cart Log Sync
// ==========================================

storeRouter.post("/cart/abandon", async (c) => {
  try {
    const db = drizzle(c.env.DB, { schema });
    const body = await c.req.json();

    const result = AbandonCartPayloadSchema.safeParse(body);
    if (!result.success) {
      return c.json({ error: "Invalid cart abandonment payload" }, 400);
    }

    const { id, email, cartItemsJson } = result.data;
    const owner = await createAuth().api.getSession({
      headers: c.req.raw.headers,
    });
    const userId = owner?.user.id ?? null;

    await db
      .insert(schema.abandonedCarts)
      .values({ cartItemsJson, email, id, recovered: false, userId })
      .onConflictDoUpdate({
        set: { cartItemsJson, email, lastActiveAt: new Date(), userId },
        target: schema.abandonedCarts.id,
      });
    return c.json({ success: true });
  } catch (error: unknown) {
    console.error("Cart Abandonment Logging Error:", error);
    return c.json({ error: "Failed to record cart abandonment" }, 500);
  }
});

// ==========================================
// 5. ADMIN MIDDLEWARE & ENDPOINT: Relational Orders CRUD
// ==========================================

storeRouter.use("/admin/*", async (c, next) => {
  try {
    const auth = createAuth();
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session || session.user.role !== "admin") {
      return c.json({ error: "Unauthorized: Admin role required" }, 401);
    }
    await next();
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Admin Auth Error:", err);
    return c.json({ error: "Unauthorized: Admin check failed" }, 401);
  }
});

storeRouter.get("/admin/orders", async (c) => {
  try {
    const db = drizzle(c.env.DB, { schema });

    const id = c.req.query("id");
    const allOrders = await db
      .select()
      .from(schema.orders)
      .where(id ? eq(schema.orders.id, id) : undefined)
      .orderBy(desc(schema.orders.createdAt), desc(schema.orders.id))
      .limit(75)
      .offset(
        Math.max(0, Number.parseInt(c.req.query("offset") || "0", 10) || 0)
      );
    if (!allOrders.length) {
      return c.json({ orders: [] });
    }
    const items = await db
      .select({
        color: schema.customPrints.color,
        digits: schema.customPrints.digits,
        font: schema.customPrints.font,
        id: schema.orderItems.id,
        line: schema.customPrints.line,
        orderId: schema.orderItems.orderId,
        quantity: schema.orderItems.quantity,
        size: schema.customPrints.size,
        type: schema.customPrints.type,
        unitPrice: schema.orderItems.unitPrice,
      })
      .from(schema.orderItems)
      .innerJoin(
        schema.customPrints,
        eq(schema.orderItems.customPrintId, schema.customPrints.id)
      )
      .where(
        inArray(
          schema.orderItems.orderId,
          allOrders.map((o) => o.id)
        )
      );
    const detailedOrders = allOrders.map((order) => ({
      ...order,
      items: items.filter((item) => item.orderId === order.id),
    }));
    return c.json({ orders: detailedOrders });
  } catch {
    return c.json({ error: "Failed to load admin orders catalog" }, 500);
  }
});

// ==========================================
// 6. ADMIN ENDPOINT: Transition Order Status & Mock Shippo Labels
// ==========================================

storeRouter.put("/admin/orders/:id/status", async (c) => {
  try {
    const db = drizzle(c.env.DB, { schema });
    const orderId = c.req.param("id");
    const body = await c.req.json();

    const { status } = body;
    if (status !== "printing" && status !== "completed") {
      return c.json({ error: "Use fulfillment for shipping" }, 400);
    }
    const changed = await db
      .update(schema.orders)
      .set({ status })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(
            schema.orders.status,
            status === "printing" ? "pending" : "shipped"
          )
        )
      )
      .returning();
    if (!changed.length) {
      return c.json({ error: "Invalid order transition" }, 409);
    }
    return c.json({
      orderId,
      status,
      success: true,
      trackingNumber: changed[0]?.trackingNumber || null,
    });
  } catch {
    return c.json({ error: "Failed to update order status state" }, 500);
  }
});

// ==========================================
// 7. ADMIN ENDPOINT: Query Abandoned Cart Analytics
// ==========================================

storeRouter.get("/admin/abandoned", async (c) => {
  try {
    const db = drizzle(c.env.DB, { schema });

    const list = await db
      .select()
      .from(schema.abandonedCarts)
      .orderBy(desc(schema.abandonedCarts.lastActiveAt));

    const totalCount = list.length;
    const recoveredCount = list.filter((item) => item.recovered).length;
    const activeCount = totalCount - recoveredCount;

    return c.json({
      analytics: {
        active: activeCount,
        recovered: recoveredCount,
        recoveryRate: totalCount > 0 ? (recoveredCount / totalCount) * 100 : 0,
        total: totalCount,
      },
      carts: list,
    });
  } catch {
    return c.json({ error: "Failed to load cart abandonment analytics" }, 500);
  }
});

// ==========================================
// 8. ADMIN SHIPPO ENDPOINT: Get Shipment Rates
// ==========================================
storeRouter.post("/admin/orders/:id/rates", async (c) => {
  try {
    const body = await c.req.json();
    const { address_to, weight, dimensions } = body;

    // default to 8 oz
    const parsedWeight = Number(weight) || 8;
    const parsedLength = Number(dimensions?.length) || 6;
    const parsedWidth = Number(dimensions?.width) || 6;
    const parsedHeight = Number(dimensions?.height) || 2;

    const apiKey = c.env.SHIPPO_API_KEY;

    if (!apiKey || !c.env.SHIP_FROM) {
      return c.json({ error: "Shipping is not configured" }, 503);
    }
    const address_from = JSON.parse(c.env.SHIP_FROM);
    const response = await fetch("https://api.goshippo.com/shipments", {
      body: JSON.stringify({
        address_from,
        address_to,
        async: false,
        parcels: [
          {
            distance_unit: "in",
            height: parsedHeight.toString(),
            length: parsedLength.toString(),
            mass_unit: "oz",
            weight: parsedWeight.toString(),
            width: parsedWidth.toString(),
          },
        ],
      }),
      headers: {
        Authorization: `ShippoToken ${apiKey}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const errText = await response.text();
      return c.json(
        { error: `Shippo shipment creation failed: ${errText}` },
        400
      );
    }

    const shipment = (await response.json()) as {
      object_id?: string;
      rates?: unknown[];
    };
    return c.json({
      rates: shipment.rates || [],
      shipment_id: shipment.object_id,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Shippo Rates Error:", err);
    return c.json(
      { error: err.message || "Failed to query shipping rates" },
      500
    );
  }
});

// ==========================================
// 9. ADMIN SHIPPO ENDPOINT: Purchase Label & Fulfill
// ==========================================
storeRouter.post("/admin/orders/:id/fulfill", async (c) => {
  try {
    const db = drizzle(c.env.DB, { schema });
    const orderId = c.req.param("id");
    const body = await c.req.json();
    const { rate_id } = body;

    if (!rate_id) {
      return c.json({ error: "Missing rate selection" }, 400);
    }

    const apiKey = c.env.SHIPPO_API_KEY;

    if (
      !apiKey ||
      apiKey === "shippo_test_mocktoken" ||
      rate_id.startsWith("rate_mock_")
    ) {
      return c.json({ error: "Live carrier rate required" }, 400);
    }
    // Reserve before buying. Ambiguous carrier failures require reconciliation.
    const [order] = await db
      .update(schema.orders)
      .set({ shippoLabelId: JSON.stringify({ pendingRate: rate_id }) })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.status, "printing"),
          isNull(schema.orders.shippoLabelId)
        )
      )
      .returning();
    if (!order) {
      return c.json(
        { error: "Order not ready or label already requested" },
        409
      );
    }
    const response = await fetch("https://api.goshippo.com/transactions", {
      body: JSON.stringify({
        async: false,
        label_file_type: "PDF",
        rate: rate_id,
      }),
      headers: {
        Authorization: `ShippoToken ${apiKey}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const errText = await response.text();
      return c.json(
        { error: `Shippo transaction label purchase failed: ${errText}` },
        400
      );
    }

    const transaction = (await response.json()) as {
      messages?: unknown[];
      object_id?: string;
      status?: string;
      tracking_number?: string;
      label_url?: string;
    };

    if (transaction.status !== "SUCCESS") {
      return c.json(
        {
          error: "Shippo label purchase status returned not successful",
          messages: transaction.messages,
        },
        400
      );
    }

    const trackingNumber = transaction.tracking_number;
    const labelUrl = transaction.label_url;
    const labelId = transaction.object_id;

    await db
      .update(schema.orders)
      .set({
        shippoLabelId: JSON.stringify({ labelId, labelUrl }),
        status: "shipped",
        trackingNumber,
        updatedAt: new Date(),
      })
      .where(eq(schema.orders.id, orderId));

    return c.json({
      labelId,
      labelUrl,
      success: true,
      trackingNumber,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Shippo Fulfill Error:", err);
    return c.json(
      { error: err.message || "Failed to purchase shipping label" },
      500
    );
  }
});

export default storeRouter;
