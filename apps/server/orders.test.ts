import { Database } from "bun:sqlite";
import { expect, test, mock } from "bun:test";

import Stripe from "stripe";

import { checkout, totals } from "./src/checkout";
import { scheduled } from "./src/mail";

mock.module("@ghn/env/server", () => ({ env: {} }));
mock.module("@ghn/auth", () => ({ createAuth: () => ({}) }));
const { default: router } = await import("./src/routes/store");
const config = {
  color: "green",
  digits: "102A",
  font: "modern",
  line: "ghn",
  price: 0,
  size: "medium",
  type: "bundle",
};
const body = {
  cart: [{ config, quantity: 1 }],
  email: "buyer@example.com",
  shippingAddress: JSON.stringify({
    city: "Austin",
    country: "US",
    name: "Test Person",
    state: "TX",
    street1: "123 Main",
    zip: "78701",
  }),
  shippingCost: 0,
};
const parsed = checkout.parse(body);
test("server quotes every character and ignores supplied prices", () => {
  expect(totals(parsed.cart)).toEqual({ shipping: 0, total: 5996 });
  expect(
    totals(
      checkout.parse({
        ...body,
        cart: [
          {
            config: { ...config, digits: "7", line: "envision3d" },
            quantity: 2,
          },
        ],
      }).cart
    )
  ).toEqual({ shipping: 699, total: 3097 });
  for (const change of [
    { digits: "8!" },
    { color: "gold" },
    { type: "individual" },
  ]) {
    expect(
      checkout.safeParse({
        ...body,
        cart: [{ config: { ...config, ...change }, quantity: 1 }],
      }).success
    ).toBe(false);
  }
});
test("signed Stripe events, paid-only order, replay and status mail", async () => {
  const sql = new Database(":memory:");
  sql.exec("PRAGMA foreign_keys=ON");
  const dir = `${import.meta.dir}/../../packages/db/src/migrations`;
  for (const file of [...new Bun.Glob("*.sql").scanSync(dir)].toSorted()) {
    sql.exec(await Bun.file(`${dir}/${file}`).text());
  }
  const DB = {
    batch: sql.transaction((stmts: { all: () => unknown }[]) =>
      stmts.map((s) => s.all())
    ),
    prepare(query: string) {
      const stmt = sql.query(query);
      let args: (string | number | null)[] = [];
      return {
        all: () => ({ results: stmt.all(...args) }),
        bind(...params: (string | number | null)[]) {
          args = params;
          return this;
        },

        first: () => stmt.get(...args),
        raw: () => stmt.values(...args),
        run: () => stmt.run(...args),
      };
    },
  };
  sql.run("INSERT INTO checkouts VALUES(?,?,?)", [
    "abc",
    JSON.stringify({ ...parsed, ...totals(parsed.cart) }),
    Date.now() + 60_000,
  ]);
  const env = {
    DB,
    STRIPE_SECRET_KEY: "sk_test_example",
    STRIPE_WEBHOOK_SECRET: "whsec_example",
  };
  const deliver = async (payment_status: string, amount_total: number) => {
    const payload = JSON.stringify({
      data: {
        object: {
          amount_total,
          currency: "usd",
          metadata: { checkoutId: "abc" },
          payment_intent: "pi_sample",
          payment_status,
        },
      },
      type: "checkout.session.completed",
    });
    const signature = await Stripe.webhooks.generateTestHeaderStringAsync({
      payload,
      secret: env.STRIPE_WEBHOOK_SECRET,
    });
    const response = await router.request(
      "/webhook",
      {
        body: payload,
        headers: { "stripe-signature": signature },
        method: "POST",
      },
      env
    );
    return response.status;
  };
  const emptyLaunch = await router.request("/launch", {}, env);
  expect(await emptyLaunch.json()).toEqual({ bundles: true });
  expect(await deliver("unpaid", 5996)).toBe(200);
  expect(await deliver("paid", 1)).toBe(400);
  expect(sql.query("SELECT * FROM orders").all()).toHaveLength(0);
  expect(await deliver("paid", 5996)).toBe(200);
  expect(await deliver("paid", 5996)).toBe(200);
  expect(sql.query("SELECT unit_price FROM order_items").values()).toEqual([
    [59.96],
  ]);
  for (const [limit, open] of [
    ["1", false],
    ["2", true],
    ["0", false],
  ]) {
    const launch = await router.request(
      "/launch",
      {},
      { ...env, BUNDLE_LIMIT: limit }
    );
    expect(await launch.json()).toEqual({ bundles: open });
  }
  const closed = await router.request(
    "/checkout",
    { body: JSON.stringify(body), method: "POST" },
    { ...env, BUNDLE_LIMIT: "1" }
  );
  expect(closed.status).toBe(409);
  sql.exec("UPDATE orders SET status='printing'");
  const queue = sql.query("SELECT status FROM order_mail ORDER BY rowid");
  expect(queue.values()).toEqual([["pending"], ["printing"]]);
  const original = globalThis.fetch;
  try {
    globalThis.fetch = mock(() =>
      Promise.resolve(
        Response.json({
          result: { queued: ["buyer@example.com"] },
          success: true,
        })
      )
    ) as unknown as typeof fetch;
    const mail = {
      DB,
      EMAIL_ACCOUNT_ID: "fake",
      EMAIL_FROM: "test@example.com",
      EMAIL_TOKEN: "fake",
    } as unknown as Parameters<typeof scheduled>[1];
    await scheduled(null, mail);
    expect(queue.values()).toEqual([["printing"]]);
    await scheduled(null, mail);
    expect(queue.values()).toEqual([]);
  } finally {
    globalThis.fetch = original;
    sql.close();
  }
});
