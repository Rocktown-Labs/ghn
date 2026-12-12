import { expo } from "@better-auth/expo";
import { createDb } from "@ghn/db";
import * as schema from "@ghn/db/schema/auth";
import { env } from "@ghn/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";

export const createAuth = () => {
  const db = createDb();

  return betterAuth({
    advanced: {
      crossSubDomainCookies: env.COOKIE_DOMAIN
        ? {
            domain: env.COOKIE_DOMAIN,
            enabled: true,
          }
        : undefined,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "none",
        secure: true,
      },
    },
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, {
      provider: "sqlite",

      schema,
    }),
    emailAndPassword: {
      enabled: true,
    },
    plugins: [expo(), admin()],
    secret: env.BETTER_AUTH_SECRET,
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 60,
      },
    },
    trustedOrigins: [
      env.CORS_ORIGIN,
      "ghn://",
      "exp://",
      "http://localhost:8081",
    ],
  });
};
