interface ServiceBinding {
  fetch: typeof fetch;
}

export const serverFetch = async (
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> => {
  const workers = await import("cloudflare:workers").catch(() => null);
  const api = (workers?.env as { API?: ServiceBinding } | undefined)?.API;
  if (api) {
    return api.fetch(new Request(input, init));
  }
  return fetch(input, init);
};
