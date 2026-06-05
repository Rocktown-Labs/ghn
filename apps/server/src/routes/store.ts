import { createAuth } from "@ghn/auth";
// Import all tables directly from the shared @ghn/db workspace package entrypoint
import * as schema from "@ghn/db";
import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import Stripe from "stripe";
import { z } from "zod";

interface Bindings {
  DB: D1Database;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  CORS_ORIGIN: string;
  SHIPPO_API_KEY: string;
}

const storeRouter = new Hono<{ Bindings: Bindings }>();

// ==========================================
// 1. Zod Schemas for Request Validation
// ==========================================

const CartItemSchema = z.object({
  config: z.object({
    color: z.string(),
    digits: z.string().min(1).max(5),
    font: z.enum(["modern", "serif", "stencil", "script"]),
    line: z.enum(["ghn", "envision3d"]).default("ghn"),
    price: z.number(),
    size: z.enum(["small", "medium", "large"]),
    type: z.enum(["individual", "bundle"]),
  }),
  id: z.string(),
  quantity: z.number().int().min(1).max(50),
});

const CheckoutPayloadSchema = z.object({
  cart: z.array(CartItemSchema),
  email: z.string().email(),
  shippingAddress: z.string().min(5),
  shippingCost: z.number().nonnegative().optional(),
  shippingOptionName: z.string().optional(),
  userId: z.string().optional(),
});

const AbandonCartPayloadSchema = z.object({
  cartItemsJson: z.string(),
  email: z.string().email().optional().nullable(),
  id: z.string(),
  userId: z.string().optional().nullable(),
});

const SIZE_PRICES = {
  large: 19.99,
  medium: 14.99,
  small: 9.99,
};

const SOLID_SIZE_PRICES = {
  large: 15.99,
  medium: 11.99,
  small: 7.99,
};

export type CartItemType = z.infer<typeof CartItemSchema>;

// ==========================================
// 2. ENDPOINT: Secure Checkout Session
// ==========================================

storeRouter.post("/checkout", async (c) => {
  try {
    const body = await c.req.json();

    const result = CheckoutPayloadSchema.safeParse(body);
    if (!result.success) {
      return c.json(
        {
          details: result.error.issues,
          error: "Invalid checkout request details",
        },
        400
      );
    }

    const { cart, email, shippingAddress, userId, shippingCost, shippingOptionName } = result.data;

    if (cart.length === 0) {
      return c.json({ error: "Your shopping cart is empty" }, 400);
    }

    let calculatedSubtotal = 0;
    const validatedLineItems = cart.map((item) => {
      const isSolid = item.config.line === "envision3d";
      const correctUnitPrice = isSolid
        ? SOLID_SIZE_PRICES[item.config.size]
        : SIZE_PRICES[item.config.size];
      calculatedSubtotal += correctUnitPrice * item.quantity;

      item.config.price = correctUnitPrice;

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

    const SHIPPING_THRESHOLD = 50;
    const calculatedShipping =
      shippingCost === undefined
        ? (calculatedSubtotal >= SHIPPING_THRESHOLD ? 0 : 4.99)
        : shippingCost;
    const calculatedTotal = calculatedSubtotal + calculatedShipping;

    // Append shipping cost as a line item if greater than 0
    if (calculatedShipping > 0) {
      validatedLineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            description: "Shipping & Handling rate via carrier service",
            name: shippingOptionName || "Shipping & Handling",
          },
          unit_amount: Math.round(calculatedShipping * 100),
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

    const stripe = new Stripe(c.env.STRIPE_SECRET_KEY, {
      apiVersion: "2023-10-16" as any,
    });

    const session = await stripe.checkout.sessions.create({
      cancel_url: `${c.env.CORS_ORIGIN || "http://localhost:3001"}/cart?checkout_canceled=true`,
      customer_email: email,
      line_items: validatedLineItems,
      metadata: {
        cartJson: JSON.stringify(
          cart.map((item) => ({
            config: item.config,
            id: item.id,
            quantity: item.quantity,
          }))
        ),
        email,
        shippingAddress,
        shippingCost: calculatedShipping.toString(),
        totalPrice: calculatedTotal.toString(),
        userId: userId || "",
      },
      mode: "payment",
      payment_method_types: ["card"],
      success_url: `${c.env.CORS_ORIGIN || "http://localhost:3001"}/dashboard?checkout_success=true`,
    });

    return c.json({ sessionId: session.id, url: session.url });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Server Checkout Session Error:", err);
    return c.json(
      { error: err.message || "Failed to create checkout session" },
      500
    );
  }
});

// ==========================================
// 2b. ENDPOINT: Public Live Shipping Rates for Checkout
// ==========================================
storeRouter.post("/checkout/rates", async (c) => {
  try {
    const body = await c.req.json();
    const { address_to, weight } = body;

    if (!address_to || !address_to.zip) {
      return c.json({ error: "Missing shipping address details" }, 400);
    }

    const parsedWeight = Number(weight) || 6; // default 6 oz
    const apiKey = c.env.SHIPPO_API_KEY;

    const address_from = {
      city: "Austin",
      country: "US",
      email: "camstewart7@gmail.com",
      name: "Glowing House Numbers",
      phone: "+1 555 341 9393",
      state: "TX",
      street1: "100 Main St",
      zip: "78701",
    };

    if (!apiKey || apiKey === "shippo_test_mocktoken") {
      return c.json({
        rates: [
          {
            amount: "3.90",
            currency: "USD",
            duration_terms: "2-5 business days",
            object_id: "rate_mock_ground_123",
            provider: "USPS",
            servicelevel: {
              name: "Ground Advantage",
              token: "usps_ground_advantage",
            },
          },
          {
            amount: "8.45",
            currency: "USD",
            duration_terms: "1-3 business days",
            object_id: "rate_mock_priority_456",
            provider: "USPS",
            servicelevel: {
              name: "Priority Mail",
              token: "usps_priority",
            },
          },
        ],
      });
    }

    const response = await fetch("https://api.goshippo.com/shipments", {
      body: JSON.stringify({
        address_from,
        address_to,
        async: false,
        parcels: [
          {
            distance_unit: "in",
            height: "2",
            length: "6",
            mass_unit: "oz",
            weight: parsedWeight.toString(),
            width: "6",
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
      return c.json({ error: `Shippo rates query failed: ${errText}` }, 400);
    }

    const shipment = (await response.json()) as { rates?: any[] };
    const allRates = shipment.rates || [];
    const uspsRates = allRates.filter((r: any) => r.provider === "USPS");
    const otherRates = allRates.filter((r: any) => r.provider !== "USPS");

    const sortedRates = [...uspsRates, ...otherRates].toSorted(
      (a, b) => Number(a.amount) - Number(b.amount)
    );

    return c.json({
      rates: sortedRates,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Checkout Rates Error:", err);
    return c.json(
      { error: err.message || "Failed to query shipping rates" },
      500
    );
  }
});

// ==========================================
// 3. ENDPOINT: Verified Stripe Webhook Callback
// ==========================================

storeRouter.post("/webhook", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const signature = c.req.header("stripe-signature");

  if (!signature || !c.env.STRIPE_SECRET_KEY || !c.env.STRIPE_WEBHOOK_SECRET) {
    return c.text("Bad Request: Missing verification keys", 400);
  }

  const stripe = new Stripe(c.env.STRIPE_SECRET_KEY, {
    apiVersion: "2023-10-16" as any,
  });

  let event: Stripe.Event;

  try {
    const rawBody = await c.req.text();
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      c.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error: any) {
    console.error("Stripe Webhook Signature Verification Failed:", error);
    return c.text(`Signature Verification Failed: ${error.message}`, 400);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const { metadata } = session;
    if (!metadata || !metadata.cartJson) {
      return c.text("Webhook complete but missing cart metadata", 400);
    }

    try {
      const email = metadata.email || "";
      const shippingAddress = metadata.shippingAddress || "";
      const userId = metadata.userId || null;
      const totalPrice = Number.parseFloat(metadata.totalPrice || "0");
      const shippingCost = Number.parseFloat(metadata.shippingCost || "0");
      const stripePaymentIntentId = (session.payment_intent as string) || null;
      const cartItems: CartItemType[] = JSON.parse(metadata.cartJson);

      const orderId = `ord-${session.id.slice(-12)}`;

      await db.transaction(async (tx) => {
        await tx.insert(schema.orders).values({
          email,
          id: orderId,
          shippingAddress,
          shippingCost,
          status: "pending",
          stripePaymentIntentId,
          totalPrice,
          userId,
        });

        for (const item of cartItems) {
          const existingPrints = await tx
            .select()
            .from(schema.customPrints)
            .where(eq(schema.customPrints.id, item.id));

          if (existingPrints.length === 0) {
            await tx.insert(schema.customPrints).values({
              color: item.config.color,
              digits: item.config.digits,
              font: item.config.font,
              id: item.id,
              price: item.config.price,
              size: item.config.size,
              type: item.config.type,
            });
          }

          await tx.insert(schema.orderItems).values({
            customPrintId: item.id,
            id: `item-${orderId}-${item.id.slice(-6)}`,
            orderId,
            quantity: item.quantity,
            unitPrice: item.config.price,
          });
        }

        if (email) {
          await tx
            .update(schema.abandonedCarts)
            .set({ recovered: true })
            .where(eq(schema.abandonedCarts.email, email));
        }
      });

      console.log(`Order ${orderId} successfully logged to D1 database!`);
      return c.text("Webhook complete: Order written successfully", 200);
    } catch (error: any) {
      console.error(
        "Failed to commit order transaction inside Webhook:",
        error
      );
      return c.text(`Internal Order Write Failure: ${error.message}`, 500);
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

    const { id, email, userId, cartItemsJson } = result.data;

    const existing = await db
      .select()
      .from(schema.abandonedCarts)
      .where(eq(schema.abandonedCarts.id, id));

    const firstCart = existing[0];

    if (firstCart) {
      await db
        .update(schema.abandonedCarts)
        .set({
          cartItemsJson,
          email: email || firstCart.email,
          lastActiveAt: new Date(),
          userId: userId || firstCart.userId,
        })
        .where(eq(schema.abandonedCarts.id, id));
    } else {
      await db.insert(schema.abandonedCarts).values({
        cartItemsJson,
        email: email || null,
        id,
        recovered: false,
        userId: userId || null,
      });
    }

    return c.json({ success: true });
  } catch (error: any) {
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

    const allOrders = await db
      .select()
      .from(schema.orders)
      .orderBy(desc(schema.orders.createdAt));

    const detailedOrders = [];

    for (const order of allOrders) {
      const items = await db
        .select({
          color: schema.customPrints.color,
          digits: schema.customPrints.digits,
          font: schema.customPrints.font,
          id: schema.orderItems.id,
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
        .where(eq(schema.orderItems.orderId, order.id));

      detailedOrders.push({
        ...order,
        items,
      });
    }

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
    if (!["pending", "printing", "shipped", "completed"].includes(status)) {
      return c.json({ error: "Invalid status value selection" }, 400);
    }

    const updates: Partial<typeof schema.orders.$inferInsert> = {
      status,
      updatedAt: new Date(),
    };

    if (status === "shipped") {
      updates.shippoLabelId = `lbl_shippo_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
      updates.trackingNumber = `USPS-9400100${Math.floor(1_000_000_000_000 + Math.random() * 9_000_000_000_000)}`;
    }

    await db
      .update(schema.orders)
      .set(updates)
      .where(eq(schema.orders.id, orderId));

    return c.json({
      orderId,
      status,
      success: true,
      trackingNumber: updates.trackingNumber || null,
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

    const parsedWeight = Number(weight) || 8; // default to 8 oz
    const parsedLength = Number(dimensions?.length) || 6;
    const parsedWidth = Number(dimensions?.width) || 6;
    const parsedHeight = Number(dimensions?.height) || 2;

    const apiKey = c.env.SHIPPO_API_KEY;

    const address_from = {
      city: "Austin",
      country: "US",
      email: "camstewart7@gmail.com",
      name: "Glowing House Numbers",
      phone: "+1 555 341 9393",
      state: "TX",
      street1: "100 Main St",
      zip: "78701",
    };

    if (!apiKey || apiKey === "shippo_test_mocktoken") {
      return c.json({
        mock: true,
        rates: [
          {
            amount: "3.90",
            currency: "USD",
            duration_terms: "2-5 business days",
            object_id: "rate_mock_ground_123",
            provider: "USPS",
            servicelevel: {
              name: "Ground Advantage",
              token: "usps_ground_advantage",
            },
          },
          {
            amount: "8.45",
            currency: "USD",
            duration_terms: "1-3 business days",
            object_id: "rate_mock_priority_456",
            provider: "USPS",
            servicelevel: { name: "Priority Mail", token: "usps_priority" },
          },
          {
            amount: "22.50",
            currency: "USD",
            duration_terms: "Next business day",
            object_id: "rate_mock_dhl_789",
            provider: "DHL Express",
            servicelevel: {
              name: "Express Worldwide",
              token: "dhl_express_worldwide",
            },
          },
        ],
      });
    }

    const response = await fetch("https://api.goshippo.com/shipments", {
      body: JSON.stringify({
        address_from,
        address_to,
        async: false,
        parcels: [
          {
            length: parsedLength.toString(),
            width: parsedWidth.toString(),
            height: parsedHeight.toString(),
            distance_unit: "in",
            weight: parsedWeight.toString(),
            mass_unit: "oz",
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

    const shipment = (await response.json()) as { object_id?: string; rates?: any[] };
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
      const trackingNumber = `USPS-9400100${Math.floor(1_000_000_000_000 + Math.random() * 9_000_000_000_000)}`;
      const mockLabelUrl =
        "https://shippo-delivery-east-pdfs.s3.amazonaws.com/label_mock.pdf";
      const mockLabelId = `lbl_shippo_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;

      await db
        .update(schema.orders)
        .set({
          shippoLabelId: JSON.stringify({
            labelId: mockLabelId,
            labelUrl: mockLabelUrl,
          }),
          status: "shipped",
          trackingNumber,
          updatedAt: new Date(),
        })
        .where(eq(schema.orders.id, orderId));

      return c.json({
        labelId: mockLabelId,
        labelUrl: mockLabelUrl,
        success: true,
        trackingNumber,
      });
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
      messages?: any[];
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
