import { Toaster } from "@ghn/ui/components/sonner";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import Header from "../components/header";
import { SHIPPING_THRESHOLD } from "../lib/shipping";
import { CartProvider, SOLID_COLOR_OPTIONS } from "../lib/store";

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
        title: "Glowing House Numbers | 3D-Printed Glow Address Bundles",
      },
      {
        content: `Design custom 3D-printed house numbers that glow in the dark. Build a 1 to 5 character bundle in 3D with UV Glow or ${SOLID_COLOR_OPTIONS.length} PLA finishes. Free US shipping $${SHIPPING_THRESHOLD}+.`,
        name: "description",
      },
    ],
  }),
});
