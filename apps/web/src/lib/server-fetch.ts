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
    const req =
      input instanceof Request && init === undefined
        ? input.clone()
        : new Request(input instanceof Request ? input.clone() : input, init);
    return api.fetch(req);
  }
  return fetch(input, init);
};
