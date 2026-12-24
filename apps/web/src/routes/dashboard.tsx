import { Button } from "@ghn/ui/components/button";
import {
  createFileRoute,
  getRouteApi,
  Link,
  redirect,
} from "@tanstack/react-router";

import { getUser } from "@/functions/get-user";
import { privatePageHead } from "@/lib/seo";

const routeApi = getRouteApi("/dashboard");

const RouteComponent = () => {
  const { session } = routeApi.useRouteContext();
  const user = session?.user as { role?: string } | undefined;
  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6 select-none">
      <div className="w-full max-w-md bg-neutral-900/40 border border-neutral-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-white/0 via-white/20 to-white/0" />

        <div className="flex flex-col items-center text-center gap-6">
          {/* User Avatar Initials */}
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-white font-black text-xl border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)]">
            {session?.user.name
              ? session.user.name.charAt(0).toUpperCase()
              : "U"}
          </div>

          <div>
            <h1 className="text-2xl font-black text-white">
              {session?.user.name}
            </h1>
            <p className="text-xs text-neutral-400 font-semibold mt-1">
              {session?.user.email}
            </p>
          </div>

          <div className="w-full border-t border-neutral-800/80 my-2" />

          {/* Admin Portal link */}
          {isAdmin ? (
            <div className="w-full space-y-4">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
                <span className="text-[10px] uppercase font-black tracking-widest text-amber-400 block mb-1">
                  System Permissions
                </span>
                <span className="font-extrabold text-sm text-white">
                  Administrator Access
                </span>
              </div>
              <Link to="/admin">
                <Button className="w-full rounded-2xl bg-white hover:bg-neutral-200 text-black font-black uppercase tracking-widest text-xs py-3.5 glow-effect transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  Go to Admin Portal
                </Button>
              </Link>
            </div>
          ) : (
            <div className="w-full text-center">
              <span className="text-[10px] uppercase font-black tracking-widest text-neutral-500 block mb-1">
                Account Level
              </span>
              <span className="font-extrabold text-sm text-neutral-400">
                Standard Customer
              </span>
            </div>
          )}

          <div className="w-full mt-2">
            <Link to="/shop">
              <Button
                variant="ghost"
                className="w-full rounded-2xl border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-800/50 text-xs font-bold uppercase tracking-wider py-3"
              >
                Return to Shop Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    const session = await getUser();
    return { session };
  },
  component: RouteComponent,
  head: () => privatePageHead("Your Account", "/dashboard"),
  loader: ({ context }) => {
    if (!context.session) {
      throw redirect({
        to: "/login",
      });
    }
  },
});
