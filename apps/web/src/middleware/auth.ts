import { createMiddleware } from "@tanstack/react-start";

import { authClient } from "@/lib/auth-client";
import { serverFetch } from "@/lib/server-fetch";

export const authMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    const cookie = request.headers.get("cookie");
    const session = await authClient.getSession({
      fetchOptions: {
        customFetchImpl: serverFetch,
        headers: cookie ? { cookie } : undefined,
        throw: true,
      },
    });
    return next({
      context: { session },
    });
  }
);
