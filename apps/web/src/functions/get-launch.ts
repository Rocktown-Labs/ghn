import { env } from "@ghn/env/web";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { serverFetch } from "@/lib/server-fetch";

const LaunchConfigSchema = z.object({
  bundles: z.boolean().optional(),
});

export const getLaunch = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const response = await serverFetch(`${env.VITE_SERVER_URL}/api/launch`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) {
      return null;
    }
    const parsed = LaunchConfigSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch (error) {
    console.error("Failed to load launch config", error);
    return null;
  }
});
