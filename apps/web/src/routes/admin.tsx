import { Button } from "@ghn/ui/components/button";
import {
  createFileRoute,
  getRouteApi,
  Link,
  Outlet,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { LogOut, LayoutDashboard, ArrowLeft } from "lucide-react";

import { getUser } from "@/functions/get-user";
import { authClient } from "@/lib/auth-client";
import { privatePageHead } from "@/lib/seo";

const routeApi = getRouteApi("/admin");

const AdminLayoutComponent = () => {
  const { session } = routeApi.useRouteContext();
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.navigate({ to: "/login" });
        },
      },
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-neutral-900 border-r border-neutral-800 p-6 flex flex-col gap-8 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-black">
            A
          </div>
          <div>
            <h2 className="font-extrabold text-sm tracking-wider uppercase">
              GHN Admin
            </h2>
            <p className="text-[10px] text-neutral-400 font-semibold">
              {session?.user.email}
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-2 flex-grow">
          <Link
            to="/admin"
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-neutral-800 text-neutral-300 hover:text-white transition-all text-sm font-bold [&.active]:bg-white [&.active]:text-black"
            activeProps={{
              className:
                "bg-white text-black font-black shadow-[0_0_15px_rgba(255,255,255,0.1)]",
            }}
            activeOptions={{ exact: true }}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <Link
            to="/dashboard"
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-neutral-800 text-neutral-300 hover:text-white transition-all text-sm font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            Customer Portal
          </Link>
        </nav>

        <div className="mt-auto border-t border-neutral-800 pt-6">
          <Button
            variant="ghost"
            className="w-full justify-start text-neutral-400 hover:text-red-400 hover:bg-red-950/20 gap-3 rounded-xl px-4 py-3 text-sm font-bold"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Admin Main Content */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const session = await getUser();
    return { session };
  },
  component: AdminLayoutComponent,
  head: () => privatePageHead("Admin", "/admin"),
  loader: ({ context }) => {
    if (!context.session) {
      throw redirect({
        to: "/login",
      });
    }
    const user = context.session.user as { role?: string };
    if (user.role !== "admin") {
      throw redirect({
        to: "/dashboard",
      });
    }
  },
});
