import { Toaster } from "@ghn/ui/components/sonner";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import Header from "../components/header";
import { CartProvider } from "../lib/store";

import appCss from "../index.css?url";

export type RouterAppContext = Record<never, never>;

const RootDocument = () => (
  <html lang="en" className="dark">
    <head>
      <HeadContent />
    </head>
    <body>
      <CartProvider>
        <div className="min-h-svh">
          <Header />
          <div className="pb-24 pt-4 md:pb-0 md:pt-32">
            {import.meta.env.VITE_ORDERING_CLOSED === "true" &&
              import.meta.env.VITE_PREVIEW !== "true" && (
                <p className="mx-auto px-6 py-2 text-center text-sm text-neutral-300">
                  Ordering opens soon. Explore finishes and save your design in
                  the cart.
                </p>
              )}
            <Outlet />
          </div>
        </div>
        <Toaster richColors />
        {import.meta.env.DEV && (
          <TanStackRouterDevtools position="bottom-left" />
        )}
        <Scripts />
      </CartProvider>
    </body>
  </html>
);

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootDocument,

  head: () => ({
    links: [
      { href: "/mark.svg", rel: "icon", type: "image/svg+xml" },
      {
        href: appCss,
        rel: "stylesheet",
      },
    ],
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "Glowing House Numbers | Custom numbers and letters",
      },
    ],
  }),
});
