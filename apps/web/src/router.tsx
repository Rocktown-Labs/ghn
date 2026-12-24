import {
  Link,
  createRouter as createTanStackRouter,
} from "@tanstack/react-router";

import Loader from "./components/loader";
import { routeTree } from "./routeTree.gen";

const NotFound = () => (
  <main className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center text-white">
    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
      Page not found
    </h1>
    <p className="mt-4 text-lg text-neutral-300">
      That page doesn’t exist or has moved.
    </p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link
        to="/"
        className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
      >
        Design your numbers
      </Link>
      <Link
        to="/shop"
        className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
      >
        Browse the shop
      </Link>
    </div>
  </main>
);

export const getRouter = () => {
  const router = createTanStackRouter({
    context: {},
    defaultNotFoundComponent: NotFound,
    defaultPendingComponent: () => <Loader />,
    defaultPreloadStaleTime: 0,
    routeTree,
    scrollRestoration: true,
  });

  return router;
};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
