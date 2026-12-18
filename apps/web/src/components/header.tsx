import { Button } from "@ghn/ui/components/button";
import { Link, useLocation } from "@tanstack/react-router";
import { ShoppingCart, User, Home, Store, Info } from "lucide-react";
import * as React from "react";

import { authClient } from "../lib/auth-client";
import { useCart } from "../lib/store";

const Header = () => {
  const { getTotalItems, isLoaded } = useCart();
  const { data: session } = authClient.useSession();
  const location = useLocation();
  const { pathname } = location;

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = mounted && isLoaded ? getTotalItems() : 0;
  const isAuthenticated = !!session;

  return (
    <>
      {/* 1. Desktop - Floating Pill Header */}
      <nav className="hidden md:block fixed top-6 left-0 right-0 z-50 slide-in-diagonal select-none">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="bg-neutral-950/80 backdrop-blur-xl border border-white/10 rounded-2xl px-6 py-4 shadow-2xl">
            <div className="flex items-center justify-between">
              {/* Logo: G H N circles overlapping */}
              <Link
                aria-label="GHN – Glowing House Numbers home"
                to="/"
                className="flex items-center -space-x-3 group shrink-0"
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center glow-effect relative overflow-hidden transition-all duration-300 group-hover:scale-105 shadow-[0_0_15px_rgba(161,255,172,0.4)] z-10"
                  style={{ backgroundColor: "#A1FFAC" }}
                >
                  <span className="text-black font-black text-lg relative z-10 tracking-tighter">
                    G
                  </span>
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center glow-effect relative overflow-hidden transition-all duration-300 group-hover:scale-105 shadow-[0_0_15px_rgba(241,123,143,0.4)] z-20"
                  style={{ backgroundColor: "#F17B8F" }}
                >
                  <span className="text-white font-black text-lg relative z-10 tracking-tighter">
                    H
                  </span>
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center glow-effect relative overflow-hidden transition-all duration-300 group-hover:scale-105 shadow-[0_0_15px_rgba(122,192,233,0.4)] z-30"
                  style={{ backgroundColor: "#7AC0E9" }}
                >
                  <span className="text-black font-black text-lg relative z-10 tracking-tighter">
                    N
                  </span>
                </div>
              </Link>

              {/* Nav Links */}
              <div className="flex items-center space-x-8">
                {["/", "/shop", "/about"].map((href) => {
                  const isActive = pathname === href;
                  return (
                    <Link
                      key={href}
                      to={href}
                      className="relative group py-1 text-sm font-semibold transition-all duration-300"
                    >
                      <span
                        className={`${
                          isActive
                            ? "text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]"
                            : "text-neutral-400 hover:text-neutral-200"
                        } transition-colors duration-200`}
                      >
                        {href === "/"
                          ? "Home"
                          : href.slice(1).charAt(0).toUpperCase() +
                            href.slice(2)}
                      </span>
                      <div
                        className={`absolute -bottom-1 left-0 h-0.5 bg-white transition-all duration-300 ${
                          isActive
                            ? "w-full shadow-[0_0_8px_#FFF]"
                            : "w-0 group-hover:w-full"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Cart + Auth */}
              <div className="flex items-center space-x-4">
                <Link aria-label="Cart" to="/cart" className="relative group">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full hover:bg-neutral-800 transition-all duration-300 text-neutral-300 hover:text-white"
                  >
                    <ShoppingCart className="h-5 w-5 group-hover:scale-110 transition-transform" />
                    {totalItems > 0 && (
                      <span className="absolute -top-1 -right-1 bg-white text-black font-black text-[9px] rounded-full h-5 w-5 flex items-center justify-center glow-effect shadow-[0_0_10px_rgba(255,255,255,0.8)]">
                        {totalItems}
                      </span>
                    )}
                  </Button>
                </Link>

                <div className="h-4 w-[1px] bg-neutral-800" />

                {isAuthenticated &&
                  (session.user as { role?: string }).role === "admin" && (
                    <Link to="/admin">
                      <Button
                        variant="outline"
                        className="rounded-full border border-neutral-800 hover:bg-neutral-800 text-xs font-black uppercase tracking-wider text-neutral-300 hover:text-white px-4 py-1.5"
                      >
                        Admin
                      </Button>
                    </Link>
                  )}

                {isAuthenticated ? (
                  <Link to="/dashboard">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full hover:bg-neutral-800 transition-all duration-300 text-neutral-300 hover:text-white"
                    >
                      <User className="h-5 w-5" />
                    </Button>
                  </Link>
                ) : (
                  <div className="flex items-center space-x-3">
                    <Link to="/login">
                      <Button
                        variant="ghost"
                        className="rounded-full hover:bg-neutral-800 text-neutral-300 hover:text-white"
                      >
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/" hash="customizer">
                      <Button className="rounded-full bg-white hover:bg-neutral-200 text-black font-bold glow-effect transition-all active:scale-[0.97]">
                        Build Bundle
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 2. Mobile - Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-neutral-950/95 backdrop-blur-xl border-t border-neutral-800/80 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] select-none">
        <div className="flex items-center justify-around px-4 py-3 pb-5">
          {[
            { href: "/", icon: Home, label: "Home" },
            { href: "/shop", icon: Store, label: "Shop" },
            { href: "/about", icon: Info, label: "About" },
            { href: "/cart", icon: ShoppingCart, label: "Cart" },
            {
              href: isAuthenticated ? "/dashboard" : "/login",
              icon: User,
              label: isAuthenticated ? "Account" : "Sign In",
            },
          ].map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                to={href}
                className="flex flex-col items-center gap-1 group shrink-0"
              >
                <div
                  className={`p-2 rounded-xl transition-all duration-300 relative ${
                    isActive
                      ? "bg-neutral-800 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                      : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label === "Cart" && totalItems > 0 && (
                    <span className="absolute top-1 right-1 bg-white text-black font-black text-[9px] rounded-full h-4 w-4 flex items-center justify-center shadow-[0_0_5px_#FFF]">
                      {totalItems}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] font-extrabold tracking-wider ${
                    isActive ? "text-white" : "text-neutral-500"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default Header;
