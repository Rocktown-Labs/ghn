import { createAuth } from "@ghn/auth";
import { env } from "@ghn/env/server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import { scheduled } from "./mail";
import storeRouter from "./routes/store";

const app = new Hono();

app.use(logger());
app.use("/api/*", async (c, next) => {
  await next();
  c.header("Cache-Control", "private, no-store");
});
app.use(
  "/*",
  cors({
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    origin: env.CORS_ORIGIN,
  })
);

app.on(["POST", "GET"], "/api/auth/*", (c) => createAuth().handler(c.req.raw));

// Mount standard eCommerce store routes (checkout, webhook, abandoned cart tracking, admin orders CRUD)
app.route("/api", storeRouter);

app.get("/", (c) => c.text("OK"));

export default { fetch: app.fetch, scheduled };
