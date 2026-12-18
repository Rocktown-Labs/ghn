import { env } from "@ghn/env/web";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Layers, Maximize2, Type, ShoppingCart, Hash } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import BundleInfo from "../components/bundle-info";
import ThreeNumberCustomizer from "../components/three-number-customizer";
import { getFreeShippingRemaining, SHIPPING_THRESHOLD } from "../lib/shipping";
import type { ColorId, SizeId, FontId, SolidColorId } from "../lib/store";
import {
  useCart,
  COLOR_OPTIONS,
  SIZE_OPTIONS,
  FONT_OPTIONS,
  HEX_COLORS,
  SIZES,
  FONTS,
  CustomPrintConfigSchema,
  SOLID_COLOR_OPTIONS,
  SOLID_HEX_COLORS,
  SOLID_SIZES,
  SOLID_SIZE_OPTIONS,
} from "../lib/store";

const HomeComponent = () => {
  const { addToCart, getTotalPrice } = useCart();

  // SSR Protection
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Alphanumeric Address Bundle State
  const [digits, setDigits] = React.useState("102A");
  const [activeCategory, setActiveCategory] = React.useState<
    "Glow" | "Solids" | "Mattes" | "Metallics"
  >("Glow");
  const [activeColor, setActiveColor] = React.useState<string>("green");
  const [activeSize, setActiveSize] = React.useState<SizeId>("medium");
  const [activeFont, setActiveFont] = React.useState<FontId>("modern");

  const line: "ghn" | "envision3d" =
    activeCategory === "Glow" ? "ghn" : "envision3d";
  const isSolid = line === "envision3d";

  // Calculate activeHex and sizePrice dynamically based on brand line selection
  const activeHex = isSolid
    ? SOLID_HEX_COLORS[activeColor as SolidColorId] || SOLID_HEX_COLORS.white
    : HEX_COLORS[activeColor as ColorId] || HEX_COLORS.green;

  const sizePrice = isSolid
    ? SOLID_SIZES[activeSize].price
    : SIZES[activeSize].price;

  const charCount = digits.trim().length;
  const sizeName = isSolid
    ? SOLID_SIZES[activeSize].name
    : SIZES[activeSize].name;
  const totalPrice = sizePrice * charCount;
  const projectedCartTotal = totalPrice + (mounted ? getTotalPrice() : 0);
  const freeShippingRemaining = getFreeShippingRemaining(projectedCartTotal);

  const handleCategoryChange = (
    cat: "Glow" | "Solids" | "Mattes" | "Metallics"
  ) => {
    setActiveCategory(cat);
    const defaultColor = (
      {
        Glow: "green",
        Mattes: "matteBlack",
        Metallics: "gold",
        Solids: "white",
      } as const
    )[cat];
    setActiveColor(defaultColor);
  };

  // Add to Cart with Zod Validation
  const handleAddToCart = () => {
    const itemConfig = {
      color: activeColor,
      digits: digits.trim(),
      font: activeFont,
      line,
      size: activeSize,
      type: "bundle" as const,
    };

    const fullConfig = {
      ...itemConfig,
      price: totalPrice,
    };

    const result = CustomPrintConfigSchema.safeParse(fullConfig);
    if (!result.success) {
      const errorMessage =
        result.error.issues[0]?.message || "Invalid customization values";
      toast.error(errorMessage);
      return;
    }

    const colorLabel = isSolid
      ? SOLID_COLOR_OPTIONS.find((c) => c.id === activeColor)?.name ||
        activeColor
      : COLOR_OPTIONS.find((c) => c.id === activeColor)?.name || activeColor;

    addToCart(itemConfig, 1);
    toast.success(`Added "${digits.trim()}" bundle to your cart.`, {
      description: `${FONTS[activeFont].name} • ${sizeName} • ${colorLabel}`,
      style: {
        border: `1px solid ${activeHex}40`,
      },
    });
  };

  return (
    <div className="relative min-h-screen bg-neutral-950 text-white pb-24">
      {/* Background Glow Aura */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden">
        <div
          className="absolute top-12 left-1/2 -translate-x-1/2 w-80 sm:w-96 h-80 sm:h-96 rounded-full blur-[160px] opacity-15 transition-colors duration-1000"
          style={{ backgroundColor: activeHex }}
        />
      </div>

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-2 pb-2 md:pt-8 md:pb-5 text-center select-none">
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1]">
          3D-printed house numbers that glow in the dark
        </h1>
      </section>

      {/* INTERACTIVE CUSTOMIZER PANEL */}
      <section
        id="customizer"
        className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start"
      >
        {/* LEFT COLUMN: Sticky Live 3D Preview */}
        <div className="sticky top-0 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-2 pb-2.5 bg-neutral-950/92 backdrop-blur-xl border-b border-white/10 lg:col-span-7 lg:sticky lg:top-28 lg:mx-0 lg:p-0 lg:bg-transparent lg:backdrop-blur-none lg:border-b-0 flex flex-col gap-3">
          <div className="relative">
            {mounted ? (
              <ThreeNumberCustomizer
                digits={digits}
                color={activeColor}
                size={activeSize}
                font={activeFont}
                line={line}
              />
            ) : (
              <div className="w-full h-[180px] sm:h-[240px] lg:h-[420px] bg-neutral-900/40 rounded-2xl sm:rounded-3xl animate-pulse border border-white/5 flex items-center justify-center">
                <span className="text-xs font-bold text-neutral-600 uppercase tracking-widest">
                  Initializing 3D Canvas...
                </span>
              </div>
            )}

            <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 rounded-full bg-neutral-950/80 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: activeHex }}
              />
              <span>
                {digits.trim() || "—"} · ${totalPrice.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="hidden lg:flex flex-col gap-2 mt-1">
            <p className="text-neutral-400 text-sm">
              3D preview only. Drag or switch views to check wall spacing. Final
              color and glow vary with lighting.
            </p>
            <Link
              to="/shop"
              className="text-sm text-[#A1FFAC] underline underline-offset-4"
            >
              Need 6+ characters or mixed finishes? Shop individual characters →
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN: Configuration Control Board */}
        <div className="lg:col-span-5 bg-neutral-900/50 backdrop-blur-xl border border-neutral-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5 sm:space-y-7">
          {/* 1. YOUR ADDRESS INPUT */}
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Hash className="h-3.5 w-3.5" />
                Your Address
              </div>
              <span className="text-[11px] font-bold text-neutral-400 tracking-wider">
                {digits.length}/5
              </span>
            </div>

            <input
              aria-label="Address characters"
              type="text"
              maxLength={5}
              value={digits}
              onChange={(e) => {
                const val = e.target.value.replaceAll(/[^A-Za-z0-9]/gu, "");
                setDigits(val.toUpperCase());
              }}
              placeholder="e.g. 102A"
              className="w-full bg-neutral-950 border border-neutral-800 text-white font-extrabold text-xl sm:text-2xl px-4 py-2.5 sm:py-3.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-white transition-all tracking-widest text-center uppercase shadow-inner"
            />
          </div>

          {/* 2. FINISH STYLE & COLOR */}
          <div className="space-y-3">
            <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Layers className="h-3.5 w-3.5" />
              Finish Style & Color
            </div>
            <div className="grid grid-cols-4 gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 select-none">
              {(["Glow", "Solids", "Mattes", "Metallics"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`py-2 px-1 rounded-lg text-center font-black text-[11px] uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                      activeCategory === cat
                        ? "bg-neutral-800 text-white shadow-md border-white/5"
                        : "text-neutral-400 hover:text-neutral-300"
                    }`}
                  >
                    {
                      (
                        {
                          Glow: "UV Glow",
                          Mattes: "Matte",
                          Metallics: "Metallic",
                          Solids: "Solid",
                        } as const
                      )[cat]
                    }
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-5 gap-2.5 sm:gap-3 pt-1">
              {(activeCategory === "Glow"
                ? COLOR_OPTIONS
                : SOLID_COLOR_OPTIONS.filter(
                    (c) => c.category === activeCategory
                  )
              ).map((c) => {
                const isSelected = activeColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveColor(c.id)}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 relative border ${
                        isSelected
                          ? "scale-110 border-white shadow-[0_0_15px_var(--shadow-color)]"
                          : "border-transparent hover:scale-105 hover:border-neutral-700"
                      }`}
                      style={
                        {
                          "--shadow-color": c.hex,
                          backgroundColor: c.hex,
                        } as React.CSSProperties
                      }
                    >
                      {isSelected && (
                        <div className="w-2.5 h-2.5 rounded-full bg-black shadow-inner" />
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-bold text-center tracking-tighter truncate w-full ${
                        isSelected
                          ? "text-white"
                          : "text-neutral-400 group-hover:text-neutral-300"
                      }`}
                      title={c.name}
                    >
                      {activeCategory === "Glow"
                        ? c.name.split(" ")[1]
                        : c.name.split(" ")[1] || c.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. SIZE PICKER */}
          <div className="space-y-2.5">
            <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Maximize2 className="h-3.5 w-3.5" />
              Size
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(isSolid ? SOLID_SIZE_OPTIONS : SIZE_OPTIONS).map((s) => {
                const isSelected = activeSize === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSize(s.id as SizeId)}
                    className={`p-2.5 sm:p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-neutral-800 text-white border-white shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                        : "bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                    }`}
                  >
                    <span className="text-[10px] font-extrabold tracking-widest uppercase block mb-0.5">
                      {s.name}
                    </span>
                    <span className="text-[11px] sm:text-xs font-semibold block mb-1.5 font-mono">
                      {s.dimensions.replaceAll(" × ", "×")}
                    </span>
                    <span className="text-sm font-black text-white">
                      ${s.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. TYPEFACE PICKER */}
          <div className="space-y-2.5">
            <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Type className="h-3.5 w-3.5" />
              Typeface
            </div>
            <div className="grid grid-cols-2 gap-2">
              {FONT_OPTIONS.map((f) => {
                const isSelected = activeFont === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFont(f.id as FontId)}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-neutral-800 text-white border-white shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                        : "bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                    }`}
                  >
                    <span className="text-xs font-extrabold block mb-0.5">
                      {f.name}
                    </span>
                    <span className="text-[11px] font-bold text-neutral-400 tracking-wider">
                      {f.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[1px] bg-neutral-800" />

          {/* 5. CHECKOUT SUMMARY CARD */}
          <div className="space-y-3">
            <div className="flex justify-between items-center gap-4 bg-neutral-950 p-3.5 sm:p-4 rounded-xl border border-neutral-800">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-widest block mb-0.5 select-none">
                  Bundle Total
                </span>
                <span className="text-xs text-neutral-400">
                  {charCount === 0 ? (
                    "Enter 1 to 5 characters"
                  ) : (
                    <>
                      {charCount} character{charCount === 1 ? "" : "s"} in{" "}
                      {sizeName} ·{" "}
                      {freeShippingRemaining === null
                        ? "Qualifies for free US shipping"
                        : `Add $${freeShippingRemaining.toFixed(2)} more to your cart for free US shipping`}
                    </>
                  )}
                </span>
              </div>
              <span
                className="text-2xl font-black tracking-tight shrink-0"
                style={{ color: activeHex }}
              >
                ${totalPrice.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full bg-white hover:bg-neutral-200 text-black py-3.5 sm:py-4 px-6 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-[0_4px_25px_rgba(255,255,255,0.15)]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add Bundle to Cart • ${totalPrice.toFixed(2)}
            </button>

            <p className="text-center text-xs text-neutral-400">
              Free US shipping on orders ${SHIPPING_THRESHOLD}+
            </p>
          </div>
        </div>

        {/* Mobile preview disclaimer & individual shop link */}
        <div className="flex lg:hidden flex-col gap-2 mt-1">
          <p className="text-neutral-400 text-xs">
            3D preview only. Drag or switch views to check wall spacing. Final
            color and glow vary with lighting.
          </p>
          <Link
            to="/shop"
            className="text-sm text-[#A1FFAC] underline underline-offset-4"
          >
            Need 6+ characters or mixed finishes? Shop individual characters →
          </Link>
        </div>
      </section>

      <BundleInfo />
    </div>
  );
};

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const launch = await fetch(`${env.VITE_SERVER_URL}/api/launch`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    if (launch?.bundles === false) {
      throw redirect({ to: "/shop" });
    }
  },
  component: HomeComponent,
});
