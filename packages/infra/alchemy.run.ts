import alchemy from "alchemy";
import { TanStackStart } from "alchemy/cloudflare";
import { Worker } from "alchemy/cloudflare";
import { D1Database } from "alchemy/cloudflare";
import { config } from "dotenv";

config({ path: "./.env" });
config({ path: "../../apps/web/.env" });
config({ path: "../../apps/server/.env" });

const app = await alchemy("ghn");

const db = await D1Database("database", {
  migrationsDir: "../../packages/db/src/migrations",
});

const isProd = !app.local;

export const web = await TanStackStart("web", {
  adopt: true,
  bindings: {
    ADMIN_EMAIL: alchemy.env.ADMIN_EMAIL || "camstewart7@gmail.com",
    BETTER_AUTH_SECRET: alchemy.secret.env.BETTER_AUTH_SECRET!,
    BETTER_AUTH_URL: isProd
      ? "https://api.glowinghousenumbers.com/api/auth"
      : alchemy.env.BETTER_AUTH_URL!,
    COOKIE_DOMAIN: isProd ? "glowinghousenumbers.com" : "",
    CORS_ORIGIN: isProd
      ? "https://glowinghousenumbers.com"
      : alchemy.env.CORS_ORIGIN!,
    DB: db,
    SHIPPO_API_KEY: alchemy.env.SHIPPO_API_KEY || "",
    VITE_SERVER_URL: isProd
      ? "https://api.glowinghousenumbers.com"
      : alchemy.env.VITE_SERVER_URL!,
  },
  cwd: "../../apps/web",
  domains: isProd
    ? ["glowinghousenumbers.com", "www.glowinghousenumbers.com"]
    : undefined,
  name: "ghn-web",
  url: true,
});

export const server = await Worker("server", {
  adopt: true,
  bindings: {
    ADMIN_EMAIL: alchemy.env.ADMIN_EMAIL || "camstewart7@gmail.com",
    BETTER_AUTH_SECRET: alchemy.secret.env.BETTER_AUTH_SECRET!,
    BETTER_AUTH_URL: isProd
      ? "https://api.glowinghousenumbers.com/api/auth"
      : alchemy.env.BETTER_AUTH_URL!,
    COOKIE_DOMAIN: isProd ? "glowinghousenumbers.com" : "",
    CORS_ORIGIN: isProd
      ? "https://glowinghousenumbers.com"
      : alchemy.env.CORS_ORIGIN!,
    DB: db,
    SHIPPO_API_KEY: alchemy.env.SHIPPO_API_KEY || "",
  },
  compatibility: "node",
  cwd: "../../apps/server",
  dev: {
    port: 3000,
  },
  domains: isProd ? ["api.glowinghousenumbers.com"] : undefined,
  entrypoint: "src/index.ts",
  name: "ghn-server",
  url: true,
});

console.log(`Web    -> ${web.url}`);
console.log(`Server -> ${server.url}`);

await app.finalize();
