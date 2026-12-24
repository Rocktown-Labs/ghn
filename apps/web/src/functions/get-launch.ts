import { env } from "@ghn/env/web";
import { createServerFn } from "@tanstack/react-start";

import { serverFetch } from "@/lib/server-fetch";

interface LaunchConfig {
  bundles?: boolean;
}

export const getLaunch = createServerFn({ method: "GET" }).handler(
  async (): Promise<LaunchConfig | null> => {
    try {
      const response = await serverFetch(`${env.VITE_SERVER_URL}/api/launch`);
      if (!response.ok) {
        return null;
      }
      return (await response.json()) as LaunchConfig;
    } catch {
      return null;
    }
  }
);
