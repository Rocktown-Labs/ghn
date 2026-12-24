import { Toaster } from "@ghn/ui/components/sonner";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import Footer from "../components/footer";
import Header from "../components/header";
import { rootHead } from "../lib/seo";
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
            <Outlet />
            <Footer />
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

  head: () => {
    const head = rootHead();
    return {
      ...head,
      links: [...head.links, { href: appCss, rel: "stylesheet" }],
    };
  },
});
