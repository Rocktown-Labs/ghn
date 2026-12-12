import { env } from "@ghn/env/web";
import { Input } from "@ghn/ui/components/input";
import { Label } from "@ghn/ui/components/label";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  Truck,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { authClient } from "../lib/auth-client";
import type { CartItem, ColorId, SolidColorId } from "../lib/store";
import {
  useCart,
  HEX_COLORS,
  SIZES,
  FONTS,
  COLOR_OPTIONS,
  SOLID_COLOR_OPTIONS,
  SOLID_HEX_COLORS,
  SOLID_SIZES,
} from "../lib/store";

const useReceipt = (mounted: boolean) => {
  const { isLoaded, cart, clearCart } = useCart();
  const [paid, setPaid] = React.useState(false);
  const receipt = mounted
    ? new URLSearchParams(window.location.search).get("receipt")
    : null;
  React.useEffect(() => {
    if (
      !receipt ||
      !isLoaded ||
      paid ||
      !/^ord-[a-f0-9-]{36}$/u.test(receipt)
    ) {
      return;
    }
    let stopped = false,
      tries = 0;
    let timer: number;
    const poll = async () => {
      try {
        const response = await fetch(
          `${env.VITE_SERVER_URL}/api/receipts/${receipt}`
        );
        const result = await response.json();
        if (result.status && !stopped) {
          setPaid(true);
          if (
            sessionStorage.getItem(String(receipt)) === JSON.stringify(cart)
          ) {
            clearCart();
          }
          sessionStorage.removeItem(String(receipt));
          return;
        }
      } catch {
        /* Ignore invalid or temporarily unavailable data. */
      }
      tries += 1;
      if (!stopped && tries < 15) {
        timer = window.setTimeout(poll, 2000);
      }
    };
    void poll();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [receipt, isLoaded, cart, clearCart, paid]);
  if (receipt && /^ord-[a-f0-9-]{36}$/u.test(receipt)) {
    return (
      <main className="mx-auto max-w-xl p-8 text-white">
        <h1 className="text-3xl mb-4">
          {paid ? "Payment received" : "Waiting for payment confirmation"}
        </h1>
        <p className="break-all mb-6">{receipt}</p>
        <p>
          {paid
            ? "Your order is in the print queue."
            : "If confirmation takes more than a minute, refresh this page before trying another payment."}
        </p>
        <Link className="underline" to="/">
          Back to the store
        </Link>
      </main>
    );
  }
  return null;
};
const checkoutLabel = (busy: boolean, total: number) => {
  if (import.meta.env.VITE_PREVIEW === "true") {
    return "Preview · Checkout closed";
  }
  return busy ? "Opening Stripe…" : `Checkout · $${total.toFixed(2)}`;
};
const CartComponent = () => {
  const {
    cart,
    isLoaded,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalItems,
    getTotalPrice,
  } = useCart();

  const { data: session } = authClient.useSession();
  const [email, setEmail] = React.useState("");
  const [checkingOut, setCheckingOut] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (session?.user?.email) {
      setEmail(session.user.email);
    }
  }, [session]);

  const totalItems = mounted && isLoaded ? getTotalItems() : 0;
  const totalPrice = mounted && isLoaded ? getTotalPrice() : 0;

  const [showShippingCalculator, setShowShippingCalculator] =
    React.useState(true);
  const [name, setName] = React.useState("");
  const [street1, setStreet1] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [zip, setZip] = React.useState("");

  const SHIPPING_THRESHOLD = 50;
  const shippingCost =
    totalPrice >= SHIPPING_THRESHOLD || totalPrice === 0 ? 0 : 4.99;
  const grandTotal = totalPrice + shippingCost;

  const handleCheckout = async () => {
    if (!email) {
      toast.error("Please enter your email address to checkout.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!name.trim() || !street1 || !city || !state || !zip) {
      toast.error("Please complete your shipping address to check out.");
      return;
    }

    setCheckingOut(true);
    toast.loading("Connecting to Stripe Secure Payments...", {
      id: "checkout-toast",
    });

    try {
      const formattedAddress = JSON.stringify({
        city,
        country: "US",
        name,
        state,
        street1,
        zip,
      });

      const response = await fetch(`${env.VITE_SERVER_URL}/api/checkout`, {
        body: JSON.stringify({
          cart: cart.map((item) => ({
            config: {
              color: item.config.color,
              digits: item.config.digits,
              font: item.config.font,
              line: item.config.line || "ghn",
              price: item.config.price,
              size: item.config.size,
              type: item.config.type,
            },
            id: item.id,
            quantity: item.quantity,
          })),
          email,
          shippingAddress: formattedAddress,
        }),
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to create checkout session");
      }

      const data = await response.json();
      toast.success("Checkout session initialized! Redirecting...", {
        id: "checkout-toast",
      });

      if (data.url) {
        sessionStorage.setItem(data.receipt, JSON.stringify(cart));
        window.location.href = data.url;
      } else {
        throw new Error(
          "Stripe checkout URL was not returned from the server."
        );
      }
    } catch (error: unknown) {
      console.error("Checkout Error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to initialize secure checkout",
        {
          id: "checkout-toast",
        }
      );
      setCheckingOut(false);
    }
  };

  const confirmation = useReceipt(mounted);
  if (confirmation) {
    return confirmation;
  }
  if (!mounted || !isLoaded) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-white/10 border-t-white rounded-full animate-spin" />
          <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest animate-pulse">
            Loading Cart State...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24 px-6 pt-12">
      <div className="max-w-6xl mx-auto">
        {/* HEADER SECTION */}
        <section className="mb-12 flex justify-between items-end border-b border-neutral-900 pb-6 select-none">
          <div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-neutral-400" />
              Your Cart
            </h1>
            <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest mt-1">
              Custom prints in your current queue
            </p>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => {
                clearCart();
                toast.info("Cart cleared successfully.");
              }}
              className="text-xs font-semibold text-neutral-500 hover:text-red-400 transition-colors"
            >
              Clear All Items
            </button>
          )}
        </section>

        {cart.length === 0 ? (
          /* EMPTY STATE */
          <div className="bg-neutral-900/20 border border-neutral-900 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-6">
            <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center mx-auto">
              <ShoppingCart className="h-8 w-8 text-neutral-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold uppercase text-white tracking-wider">
                Cart is completely empty
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-xs mx-auto">
                You haven't customized any floating house numbers or address
                bundles yet. Build yours today and see the 3D stand-off model
                change in real-time.
              </p>
            </div>
            <Link to="/">
              <button className="bg-white hover:bg-neutral-200 text-black font-extrabold text-xs uppercase tracking-widest px-6 py-3.5 rounded-xl cursor-pointer transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                Design in 3D Studio
              </button>
            </Link>
          </div>
        ) : (
          /* CART LAYOUT */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ITEMS LIST COLUMN */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item: CartItem) => {
                const isSolid = item.config.line === "envision3d";
                const activeHex = isSolid
                  ? SOLID_HEX_COLORS[item.config.color as SolidColorId] ||
                    SOLID_HEX_COLORS.white
                  : HEX_COLORS[item.config.color as ColorId] ||
                    HEX_COLORS.green;
                const itemTotal = item.config.price * item.quantity;
                const fontName = FONTS[item.config.font].name;
                const sizeName = isSolid
                  ? SOLID_SIZES[item.config.size].name
                  : SIZES[item.config.size].name;
                const sizeDimensions = isSolid
                  ? SOLID_SIZES[item.config.size].dimensions
                  : SIZES[item.config.size].dimensions;
                const colorLabel = isSolid
                  ? SOLID_COLOR_OPTIONS.find((c) => c.id === item.config.color)
                      ?.name || item.config.color
                  : COLOR_OPTIONS.find((c) => c.id === item.config.color)
                      ?.name || item.config.color;

                return (
                  <div
                    key={item.id}
                    className="bg-neutral-900/30 border border-neutral-900 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-neutral-800 transition-colors"
                  >
                    {/* Visual Configuration Badge */}
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      {/* Left: Dynamic Float Thumbnail */}
                      <div className="w-16 h-20 bg-neutral-950 border border-white/5 rounded-lg flex items-center justify-center shrink-0 relative overflow-hidden">
                        <div
                          className="absolute w-8 h-8 rounded-full blur-xl opacity-20"
                          style={{ backgroundColor: activeHex }}
                        />
                        <div className="w-10 h-14 bg-neutral-900 rounded border border-neutral-800 flex items-center justify-center relative">
                          {/* Mini spacer rod shadows */}
                          <div className="absolute top-4 left-1 w-0.5 h-6 bg-neutral-950/60 transform rotate-12" />
                          <div className="absolute bottom-4 right-1 w-0.5 h-6 bg-neutral-950/60 transform rotate-12" />
                          <span
                            className="text-2xl font-black drop-shadow-[2px_4px_6px_rgba(0,0,0,0.9)]"
                            style={
                              {
                                color: activeHex,
                                fontFamily: {
                                  modern: "sans-serif",
                                  script: "cursive",
                                  serif: "serif",
                                  stencil: "monospace",
                                }[item.config.font],
                              } as React.CSSProperties
                            }
                          >
                            {item.config.digits}
                          </span>
                        </div>
                      </div>

                      {/* Details text */}
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 bg-neutral-950 border border-neutral-800 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full text-neutral-400">
                          {isSolid ? "Envision3D Solid" : "Glowing Neon"} •{" "}
                          {item.config.type === "bundle"
                            ? "Address Bundle"
                            : "Individual Digits"}
                        </span>
                        <h4 className="font-extrabold text-sm text-white uppercase tracking-wider">
                          Digits: "{item.config.digits}"
                        </h4>
                        <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider space-y-0.5">
                          <span className="block">
                            Color:{" "}
                            <span
                              className="text-neutral-300"
                              style={{ color: activeHex }}
                            >
                              {colorLabel}
                            </span>
                          </span>
                          <span className="block">
                            Size:{" "}
                            <span className="text-neutral-300">
                              {sizeName} ({sizeDimensions})
                            </span>
                          </span>
                          <span className="block">
                            Hardware:{" "}
                            <span className="text-neutral-300">
                              Concealed Studs & Spacers (1/2" Float)
                            </span>
                          </span>
                          <span className="block">
                            Typeface:{" "}
                            <span className="text-neutral-300">{fontName}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls & Prices */}
                    <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-neutral-900">
                      {/* Quantity Toggler */}
                      <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-0.5">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="p-1.5 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="p-1.5 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Price Details */}
                      <div className="text-right space-y-0.5 shrink-0">
                        <span className="block text-xs font-mono text-neutral-500">
                          ${item.config.price.toFixed(2)} ea
                        </span>
                        <span className="block text-sm font-black text-white font-mono">
                          ${itemTotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => {
                          removeFromCart(item.id);
                          toast.error(
                            `Removed Number "${item.config.digits}" from cart.`
                          );
                        }}
                        className="p-2 text-neutral-500 hover:text-red-400 transition-colors shrink-0"
                        title="Remove item"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Free Shipping Alert banner */}
              {totalPrice < SHIPPING_THRESHOLD && (
                <div className="bg-neutral-900/30 border border-neutral-900 rounded-2xl p-4 flex items-center justify-between text-xs text-neutral-400 leading-relaxed">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>
                      Add{" "}
                      <strong className="text-white font-mono">
                        ${(SHIPPING_THRESHOLD - totalPrice).toFixed(2)}
                      </strong>{" "}
                      more to unlock <strong>FREE SHIPPING!</strong>
                    </span>
                  </div>
                  <Link
                    to="/shop"
                    className="text-[10px] uppercase font-bold text-white hover:underline"
                  >
                    Add Items
                  </Link>
                </div>
              )}
            </div>

            {/* ORDER SUMMARY BLOCK */}
            <div className="lg:col-span-4 bg-neutral-900/50 backdrop-blur-xl border border-neutral-900 rounded-3xl p-6 shadow-2xl space-y-6">
              <h3 className="font-extrabold text-sm uppercase tracking-widest text-neutral-400 border-b border-neutral-800 pb-3">
                Order Summary
              </h3>

              <div className="space-y-3 font-medium text-xs text-neutral-400">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="text-white font-mono">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    Shipping & Handling
                    {shippingCost === 0 && (
                      <span className="bg-white/10 text-white font-extrabold text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-full">
                        Free
                      </span>
                    )}
                  </span>
                  <span className="text-white font-mono">
                    {shippingCost === 0
                      ? "$0.00"
                      : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Concealed Hardware Kit</span>
                  <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                    Included Free
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span className="text-neutral-500 font-mono">
                    Calculated at checkout
                  </span>
                </div>

                {/* Shipping Options Calculator Section */}
                <div className="border-t border-neutral-800/80 pt-4 mt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setShowShippingCalculator(!showShippingCalculator)
                    }
                    className="flex items-center justify-between w-full text-[10px] font-black text-neutral-300 hover:text-white uppercase tracking-widest transition-colors"
                  >
                    <span>Contact & Shipping Details</span>
                    <span className="text-[10px] text-neutral-500 font-semibold lowercase">
                      {showShippingCalculator ? "[hide]" : "[edit]"}
                    </span>
                  </button>

                  {showShippingCalculator && (
                    <div className="space-y-3 mt-3 p-4 bg-neutral-950/40 rounded-2xl border border-neutral-800/60 text-left animate-fade-in">
                      {/* Contact Email */}
                      {session?.user ? (
                        <div className="space-y-1 p-2 bg-neutral-950/20 border border-neutral-900 rounded-xl">
                          <span className="text-[8px] uppercase tracking-wider text-neutral-500 font-extrabold block">
                            Contact Email (Logged In)
                          </span>
                          <span className="text-[11px] text-neutral-300 font-medium font-mono">
                            {session.user.email}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="checkout-email"
                            className="text-[9px] uppercase tracking-wider text-neutral-500 font-extrabold"
                          >
                            Contact Email
                          </Label>
                          <Input
                            id="checkout-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-800 text-xs py-2"
                          />
                        </div>
                      )}

                      <Label htmlFor="recipient">Recipient name</Label>
                      <Input
                        id="recipient"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="checkout-street"
                          className="text-[9px] uppercase tracking-wider text-neutral-500 font-extrabold"
                        >
                          Street Address
                        </Label>
                        <Input
                          id="checkout-street"
                          placeholder="123 Main St"
                          value={street1}
                          onChange={(e) => setStreet1(e.target.value)}
                          className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-800 text-xs py-2"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="checkout-city"
                            className="text-[9px] uppercase tracking-wider text-neutral-500 font-extrabold"
                          >
                            City
                          </Label>
                          <Input
                            id="checkout-city"
                            placeholder="Austin"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-800 text-xs py-2"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="checkout-state"
                            className="text-[9px] uppercase tracking-wider text-neutral-500 font-extrabold"
                          >
                            State
                          </Label>
                          <Input
                            id="checkout-state"
                            placeholder="TX"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-800 text-xs py-2"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="checkout-zip"
                          className="text-[9px] uppercase tracking-wider text-neutral-500 font-extrabold"
                        >
                          ZIP Code
                        </Label>
                        <Input
                          id="checkout-zip"
                          placeholder="78701"
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-800 text-xs py-2 font-mono"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="h-[1px] bg-neutral-800 my-4" />

                <div className="flex justify-between items-end text-sm">
                  <span className="font-extrabold text-white uppercase tracking-wider">
                    Total
                  </span>
                  <span className="text-xl font-black text-white font-mono">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Secure payment elements */}
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" /> Secure
                  Checkout
                </div>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                  Pay securely with Stripe. Standard U.S. shipping is $4.99,
                  free on orders of $50 or more.
                </p>
              </div>

              {/* CHECKOUT ACTION */}
              <button
                onClick={handleCheckout}
                disabled={
                  checkingOut || import.meta.env.VITE_PREVIEW === "true"
                }
                className="w-full bg-white hover:bg-neutral-200 text-black py-4 px-6 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(255,255,255,0.1)]"
              >
                <CreditCard className="h-4 w-4" />
                {checkoutLabel(checkingOut, grandTotal)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const Route = createFileRoute("/cart")({
  component: CartComponent,
});
