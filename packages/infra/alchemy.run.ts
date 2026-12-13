import alchemy from "alchemy";
import { D1Database, TanStackStart, Worker } from "alchemy/cloudflare";
import { CloudflareStateStore } from "alchemy/state";
import { config } from "dotenv";

config({ path: "./.env" });
config({ path: "../../apps/web/.env" });
config({ path: "../../apps/server/.env" });

const required = (key: string) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing ${key}`);
  }
  return value;
};
const preview = process.env.GHN_STAGE === "preview";
const app = await alchemy(
  "ghn",
  preview
    ? {
        stage: "preview",
        stateStore: (scope) =>
          new CloudflareStateStore(scope, { scriptName: "ghn-preview-state" }),
      }
    : {}
);
if (preview) {
  process.env.VITE_SERVER_URL =
    "https://ghn-server-preview.rocktown-labs.workers.dev";
  process.env.CORS_ORIGIN = "https://ghn-web-preview.rocktown-labs.workers.dev";
  process.env.BETTER_AUTH_URL = `${process.env.VITE_SERVER_URL}/api/auth`;
  process.env.VITE_PREVIEW = "true";
}

const isProd = !app.local && !preview;
if (isProd) {
  process.env.VITE_SERVER_URL = "https://api.glowinghousenumbers.com";
  process.env.VITE_PREVIEW = "false";
}
// Keep the original production identity even when deploying from a different user or CI.
const db = await D1Database("database", {
  adopt: isProd,
  delete: !isProd,
  migrationsDir: "../../packages/db/src/migrations",
  name: preview ? "ghn-preview" : "ghn-database-newrgm",
});

export const web = await TanStackStart("web", {
  adopt: true,
  bindings: {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || "",
    BETTER_AUTH_SECRET: alchemy.secret(required("BETTER_AUTH_SECRET")),
    BETTER_AUTH_URL: isProd
      ? "https://api.glowinghousenumbers.com/api/auth"
      : required("BETTER_AUTH_URL"),
    COOKIE_DOMAIN: isProd ? "glowinghousenumbers.com" : "",
    CORS_ORIGIN: isProd
      ? "https://glowinghousenumbers.com"
      : required("CORS_ORIGIN"),
    DB: db,

    VITE_SERVER_URL: isProd
      ? "https://api.glowinghousenumbers.com"
      : required("VITE_SERVER_URL"),
  },
  cwd: "../../apps/web",
  domains: isProd
    ? ["glowinghousenumbers.com", "www.glowinghousenumbers.com"]
    : undefined,
  name: preview ? "ghn-web-preview" : "ghn-web",
  url: true,
});

export const server = await Worker("server", {
  adopt: true,
  bindings: {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || "",
    BETTER_AUTH_SECRET: alchemy.secret(required("BETTER_AUTH_SECRET")),
    BETTER_AUTH_URL: isProd
      ? "https://api.glowinghousenumbers.com/api/auth"
      : required("BETTER_AUTH_URL"),
    BUNDLE_LIMIT: process.env.BUNDLE_LIMIT ?? "100",
    COOKIE_DOMAIN: isProd ? "glowinghousenumbers.com" : "",
    CORS_ORIGIN: isProd
      ? "https://glowinghousenumbers.com"
      : required("CORS_ORIGIN"),
    DB: db,
    EMAIL_ACCOUNT_ID: process.env.EMAIL_ACCOUNT_ID ?? "",
    EMAIL_FROM: process.env.EMAIL_FROM ?? "",
    EMAIL_TOKEN: alchemy.secret(preview ? "" : (process.env.EMAIL_TOKEN ?? "")),
    LIVE_CHECKOUT: preview
      ? "disabled"
      : (process.env.LIVE_CHECKOUT ?? "disabled"),
    SHIPPO_API_KEY: alchemy.secret(
      preview ? "" : (process.env.SHIPPO_API_KEY ?? "")
    ),
    SHIP_FROM: alchemy.secret(preview ? "" : (process.env.SHIP_FROM ?? "")),
    STRIPE_SECRET_KEY: alchemy.secret(
      preview ? "" : (process.env.STRIPE_SECRET_KEY ?? "")
    ),
    STRIPE_WEBHOOK_SECRET: alchemy.secret(
      preview ? "" : (process.env.STRIPE_WEBHOOK_SECRET ?? "")
    ),
  },
  compatibility: "node",
  crons: ["* * * * *"],
  cwd: "../../apps/server",
  dev: {
    port: 3000,
  },
  domains: isProd ? ["api.glowinghousenumbers.com"] : undefined,
  entrypoint: "src/index.ts",
  name: preview ? "ghn-server-preview" : "ghn-server",
  url: true,
});

console.log(`Web    -> ${web.url}`);
console.log(`Server -> ${server.url}`);

await app.finalize();
