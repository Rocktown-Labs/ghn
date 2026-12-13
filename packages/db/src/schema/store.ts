import { relations, sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  real,
  index,
} from "drizzle-orm/sqlite-core";

import { user } from "./auth";

// 1. Custom Prints Specifications Table
export const customPrints = sqliteTable("custom_prints", {
  // Slices both glowing and solid color hashes
  color: text("color").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  // e.g. "7" or "102B"
  digits: text("digits").notNull(),
  font: text("font")
    .$type<"modern" | "serif" | "stencil" | "script">()
    .notNull(),
  // Deterministic hash ID based on customization variables
  id: text("id").primaryKey(),
  // Brand line: glowing vs solid
  line: text("line").$type<"ghn" | "envision3d">().default("ghn").notNull(),
  // Unit price at the time of print definition
  price: real("price").notNull(),
  size: text("size").$type<"small" | "medium" | "large">().notNull(),
  type: text("type").$type<"individual" | "bundle">().notNull(),
});

// 2. Orders Table (handles Stripe metadata, Shippo rates, tracking numbers, and guest checkouts)
export const orders = sqliteTable(
  "orders",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    email: text("email").notNull(),
    id: text("id").primaryKey(),
    // JSON string representing target address
    shippingAddress: text("shipping_address").notNull(),
    shippingCost: real("shipping_cost").notNull(),
    shippoLabelId: text("shippo_label_id"),
    status: text("status")
      .$type<"pending" | "printing" | "shipped" | "completed">()
      .default("pending")
      .notNull(),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    totalPrice: real("total_price").notNull(),
    trackingNumber: text("tracking_number"),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
    // Nullable for Guest Checkout,
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  },
  (table) => [
    index("orders_userId_idx").on(table.userId),
    index("orders_stripePaymentIntentId_idx").on(table.stripePaymentIntentId),
  ]
);

// 3. Order Items Table
export const orderItems = sqliteTable(
  "order_items",
  {
    customPrintId: text("custom_print_id")
      .notNull()
      .references(() => customPrints.id),
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    // Sourced price for backup auditing
    unitPrice: real("unit_price").notNull(),
  },
  (table) => [
    index("orderItems_orderId_idx").on(table.orderId),
    index("orderItems_customPrintId_idx").on(table.customPrintId),
  ]
);

// 4. Abandoned Carts Table (tracks visitor interactions before checkout completion)
export const abandonedCarts = sqliteTable(
  "abandoned_carts",
  {
    // Stringified CartItem[] list
    cartItemsJson: text("cart_items_json").notNull(),
    // Keystroke caching during guest checks
    email: text("email"),
    // Session key or cookie identifier
    id: text("id").primaryKey(),
    lastActiveAt: integer("last_active_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    recovered: integer("recovered", { mode: "boolean" })
      .default(false)
      .notNull(),
    // Optional mapping if signed-in,
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("abandonedCarts_userId_idx").on(table.userId)]
);

// ==========================================
// 5. Relations Declarations
// ==========================================

export const customPrintsRelations = relations(customPrints, ({ many }) => ({
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  orderItems: many(orderItems),
  user: one(user, {
    fields: [orders.userId],
    references: [user.id],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  customPrint: one(customPrints, {
    fields: [orderItems.customPrintId],
    references: [customPrints.id],
  }),
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));

export const abandonedCartsRelations = relations(abandonedCarts, ({ one }) => ({
  user: one(user, {
    fields: [abandonedCarts.userId],
    references: [user.id],
  }),
}));

export const checkouts = sqliteTable(
  "checkouts",
  {
    expires: integer("expires").notNull(),
    id: text("id").primaryKey(),
    payload: text("payload").notNull(),
  },
  (t) => [index("checkout_expiry").on(t.expires)]
);
export const orderMail = sqliteTable(
  "order_mail",
  {
    attempts: integer("attempts").default(0).notNull(),
    available: integer("available").default(0).notNull(),
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: text("status").notNull(),
  },
  (t) => [index("mail_due").on(t.available)]
);
