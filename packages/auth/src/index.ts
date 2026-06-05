import { expo } from "@better-auth/expo";
import { createDb } from "@ghn/db";
import * as schema from "@ghn/db/schema/auth";
import { env } from "@ghn/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";

export function createAuth() {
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
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const adminEmail = env.ADMIN_EMAIL || "camstewart7@gmail.com";
            if (user.email === adminEmail) {
              return {
                data: {
                  ...user,
                  role: "admin",
                },
              };
            }
            return {
              data: user,
            };
          },
        },
      },
    },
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
}
