import alchemy from "alchemy";
import { D1Database, TanStackStart, Worker } from "alchemy/cloudflare";
import { CloudflareStateStore } from "alchemy/state";
import { config } from "dotenv";

import { deploymentTarget } from "./stage";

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
const args = process.argv;
const cliStage = args.includes("--stage")
  ? args[args.indexOf("--stage") + 1]
  : process.env.STAGE;
const local = args.includes("--dev") || args.includes("--local");
const stage = process.env.GHN_STAGE ?? cliStage ?? "local";
if (cliStage && cliStage !== stage) {
  throw new Error("Conflicting Alchemy stages");
}
if ((stage === "local") !== local) {
  throw new Error("Specify a deployment stage explicitly");
}
const target = deploymentTarget(stage, args.includes("--destroy"));
const { preview } = target;
const isProd = stage === "production";
const stateService = preview ? "ghn-preview-state" : "ghn-production-state";
const app = await alchemy(
  "ghn",
  local
    ? {}
    : {
        stage,
        stateStore: (scope) =>
          new CloudflareStateStore(scope, { scriptName: stateService }),
      }
);
if (!local) {
  process.env.VITE_SERVER_URL = target.apiOrigin;
  process.env.CORS_ORIGIN = target.webOrigin;
  process.env.BETTER_AUTH_URL = `${target.apiOrigin}/api/auth`;
  process.env.VITE_PREVIEW = String(preview);
  process.env.VITE_ORDERING_CLOSED = String(
    preview || process.env.LIVE_CHECKOUT !== "enabled"
  );
}
if (isProd && process.env.LIVE_CHECKOUT === "enabled") {
  required("STRIPE_SECRET_KEY");
  required("STRIPE_WEBHOOK_SECRET");
}
// Keep the original production identity even when deploying from a different user or CI.
const db = await D1Database("database", {
  adopt: isProd,
  delete: !isProd,
  migrationsDir: "../../packages/db/src/migrations",
  name: local ? "ghn-local" : target.database,
});

export const server = await Worker("server", {
  adopt: !target.pr,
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
  crons: preview ? [] : ["* * * * *"],
  cwd: "../../apps/server",
  dev: {
    port: 3000,
  },
  domains: isProd ? ["api.glowinghousenumbers.com"] : undefined,
  entrypoint: "src/index.ts",
  name: target.server,
  url: true,
});

export const web = await TanStackStart("web", {
  adopt: !target.pr,
  bindings: {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || "",
    API: server,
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
  name: target.web,
  url: true,
});

console.log(`Web    -> ${web.url}`);
console.log(`Server -> ${server.url}`);

await app.finalize();
