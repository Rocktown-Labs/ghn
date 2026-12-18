import { env } from "@ghn/env/web";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
  Layers,
  Maximize2,
  Type,
  ShoppingCart,
  Flame,
  Hash,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import ThreeNumberCustomizer from "../components/three-number-customizer";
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
  const { addToCart } = useCart();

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

  const charCount = Math.max(1, digits.trim().length);
  const sizeName = isSolid
    ? SOLID_SIZES[activeSize].name
    : SIZES[activeSize].name;
  const totalPrice = sizePrice * charCount;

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
    toast.success(`Added Launch Bundle "${digits.trim()}" to your cart.`, {
      description: `${FONTS[activeFont].name} • ${sizeName} • ${colorLabel}`,
      style: {
        border: `1px solid ${activeHex}40`,
      },
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24">
      {/* Background Glow Aura */}
      <div
        className="absolute top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-[160px] opacity-10 pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: activeHex }}
      />

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 pt-6 md:pt-12 text-center select-none">
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3">
          Build your custom 3D-printed house number bundle
        </h1>
        <p className="text-neutral-300 max-w-2xl mx-auto leading-relaxed mb-4">
          Configure 1 to 5 matching numbers or letters in glow-in-the-dark UV
          Glow or 14 non-glow finishes. Preview the wall spacing in 3D, then add
          your Launch Bundle to cart.
        </p>
        <p className="text-xs font-medium tracking-wide text-neutral-400 mb-8">
          19 finishes · 4 typefaces · 3 sizes · Free US shipping at $50+
        </p>
      </section>

      {/* INTERACTIVE CUSTOMIZER PANEL */}
      <section
        id="customizer"
        className="scroll-mt-28 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* LEFT COLUMN: 3D WebGL Spacers Showroom */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {mounted ? (
            <ThreeNumberCustomizer
              digits={digits}
              color={activeColor}
              size={activeSize}
              font={activeFont}
              line={line}
            />
          ) : (
            <div className="w-full h-[400px] bg-neutral-900/40 rounded-3xl animate-pulse border border-white/5 flex items-center justify-center">
              <span className="text-xs font-bold text-neutral-600 uppercase tracking-widest">
                Initializing 3D Canvas...
              </span>
            </div>
          )}

          <p className="text-neutral-400 text-sm">
            3D preview only. Drag or switch views to check wall spacing. Final
            color and glow vary with lighting.
          </p>
          <Link
            to="/shop"
            className="text-[#A1FFAC] underline underline-offset-4"
          >
            Need 6+ characters or mixed finishes? Shop individual characters →
          </Link>
        </div>
        {/* RIGHT COLUMN: Configuration Control Board */}
        <div className="lg:col-span-5 bg-neutral-900/50 backdrop-blur-xl border border-neutral-900 rounded-3xl p-6 shadow-2xl space-y-8">
          {/* FINISH STYLE SELECTOR */}
          <div className="space-y-3">
            <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Layers className="h-3.5 w-3.5" />
              Finish Style
            </div>
            <div className="grid grid-cols-4 gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 select-none">
              {(["Glow", "Solids", "Mattes", "Metallics"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`py-2 px-1 rounded-lg text-center font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                      activeCategory === cat
                        ? "bg-neutral-800 text-white shadow-md border-white/5"
                        : "text-neutral-400 hover:text-neutral-300"
                    }`}
                  >
                    {
                      (
                        {
                          Glow: "UV Glow",
                          Mattes: "Matte Finish",
                          Metallics: "Metallic Silk",
                          Solids: "Basic Solid",
                        } as const
                      )[cat]
                    }
                  </button>
                )
              )}
            </div>
          </div>

          {/* 1. DIGITS ALPHANUMERIC INPUT */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Hash className="h-3.5 w-3.5" />
                Address Numbers & Letters
              </div>
              <span className="text-[10px] font-bold text-neutral-400 tracking-wider">
                {digits.length}/5 Characters
              </span>
            </div>

            <div className="relative">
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
                className="w-full bg-neutral-950 border border-neutral-800 text-white font-extrabold text-2xl px-4 py-4 rounded-xl focus:outline-none focus:ring-1 focus:ring-white transition-all tracking-widest text-center uppercase shadow-inner"
              />
              <p className="text-[10px] text-neutral-400 mt-2 leading-relaxed">
                Enter 1 to 5 numbers or letters for your Launch Bundle (for
                example, 42, 102A, or SHED).
              </p>
            </div>
          </div>

          {/* 2. COLOR PICKER */}
          <div className="space-y-3">
            <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Flame className="h-3.5 w-3.5" />
              Color Finish
            </div>

            <div className="grid grid-cols-5 gap-3">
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
                    onClick={() => setActiveColor(c.id)}
                    className="flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 relative border ${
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
                      className={`text-[8px] font-bold text-center tracking-tighter truncate w-full ${
                        isSelected
                          ? "text-white"
                          : "text-neutral-400 group-hover:text-neutral-400"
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
          <div className="space-y-3">
            <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Maximize2 className="h-3.5 w-3.5" />
              Dimensions & Sizing
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(isSolid ? SOLID_SIZE_OPTIONS : SIZE_OPTIONS).map((s) => {
                const isSelected = activeSize === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setActiveSize(s.id as SizeId)}
                    className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-neutral-800 text-white border-white shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                        : "bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                    }`}
                  >
                    <span className="text-[10px] font-extrabold tracking-widest uppercase block mb-1">
                      {s.name}
                    </span>
                    <span className="text-xs font-semibold block mb-2 font-mono">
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
          <div className="space-y-3">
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
                    onClick={() => setActiveFont(f.id as FontId)}
                    className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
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

          {/* CHECKOUT SUMMARY CARD */}
          <div className="space-y-4">
            <div className="flex justify-between items-center gap-4 bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-widest block mb-0.5 select-none">
                  Launch Bundle Total
                </span>
                <span className="text-xs text-neutral-400">
                  {charCount} character{charCount === 1 ? "" : "s"} in{" "}
                  {sizeName} ·{" "}
                  {totalPrice >= 50
                    ? "Qualifies for free US shipping"
                    : `Add $${(50 - totalPrice).toFixed(2)} for free US shipping`}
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
              onClick={handleAddToCart}
              className="w-full bg-white hover:bg-neutral-200 text-black py-4 px-6 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-[0_4px_25px_rgba(255,255,255,0.15)]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add Launch Bundle • ${totalPrice.toFixed(2)}
            </button>
          </div>
        </div>
      </section>

      {/* LAUNCH BUNDLE EXPLANATION SECTIONS */}
      <div className="max-w-7xl mx-auto px-6 mt-20 space-y-20">
        {/* Section A: What the Launch Bundle Is */}
        <section className="border-t border-white/10 pt-14 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
              One matched address set, made to order
            </h2>
          </div>
          <div className="md:col-span-7 space-y-4 text-neutral-300 leading-relaxed">
            <p>
              The Launch Bundle lets you configure and order a complete 1 to 5
              character address in one matching finish, color, size, and
              typeface. Every 3D-printed character is made to order so narrow
              digits like 1 and wide letters like A or W share the same finish
              and depth.
            </p>
            <p>
              Pick glow-in-the-dark UV Glow finishes for visibility after dark
              without wiring or batteries, or Envision3D non-glow finishes in
              solid, matte, and metallic PLA. Each character stands away from
              the wall on rear spacers so the front face stays clean.
            </p>
          </div>
        </section>

        {/* Section B: Finishes, Sizing & Per-Character Pricing */}
        <section className="border-t border-white/10 pt-14 space-y-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Two material lines, 19 colors, four typefaces
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              Every bundle price is exact per character. Orders of $50 or more
              ship free within the US ($4.99 flat rate under $50).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  UV Glow (GHN Line)
                </h3>
                <p className="text-sm text-neutral-400 mt-1">
                  5 fluorescent glow colors
                </p>
              </div>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Designed so the material itself glows after dark without wiring
                or batteries. Available in Fluorescent Green, Yellow, Pink,
                Blue, and Orange.
              </p>
              <ul className="space-y-2 pt-2 border-t border-white/10 text-sm text-neutral-200">
                <li className="flex justify-between">
                  <span className="text-neutral-400">
                    Small (2&quot; × 3&quot; × 1&quot;)
                  </span>
                  <span className="font-semibold">$9.99 per character</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-400">
                    Medium (4&quot; × 3&quot; × 1&quot;)
                  </span>
                  <span className="font-semibold">$14.99 per character</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-400">
                    Large (6&quot; × 4&quot; × 1&quot;)
                  </span>
                  <span className="font-semibold">$19.99 per character</span>
                </li>
              </ul>
            </div>

            <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Envision3D Non-Glow Finishes
                </h3>
                <p className="text-sm text-neutral-400 mt-1">
                  14 Bambu Lab PLA colors across 3 styles
                </p>
              </div>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Crisp non-glow finishes printed in Bambu Lab PLA: Basic Solid (7
                colors), Matte Finish (4 colors), and Metallic Silk (3 colors).
              </p>
              <ul className="space-y-2 pt-2 border-t border-white/10 text-sm text-neutral-200">
                <li className="flex justify-between">
                  <span className="text-neutral-400">
                    Small (2&quot; × 3&quot; × 1&quot;)
                  </span>
                  <span className="font-semibold">$7.99 per character</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-400">
                    Medium (4&quot; × 3&quot; × 1&quot;)
                  </span>
                  <span className="font-semibold">$11.99 per character</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-400">
                    Large (6&quot; × 4&quot; × 1&quot;)
                  </span>
                  <span className="font-semibold">$15.99 per character</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FONT_OPTIONS.map((fontOption) => (
              <div
                key={fontOption.id}
                className="bg-neutral-900/30 border border-white/10 rounded-xl p-4"
              >
                <div className="text-sm font-semibold text-white">
                  {fontOption.name}
                </div>
                <div className="text-xs text-neutral-400 mt-1">
                  {fontOption.desc}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section C: How It Works */}
        <section className="border-t border-white/10 pt-14 space-y-8">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
            From 3D preview to front wall
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                body: "Type 1 to 5 numbers or letters (such as 42, 102A, or SHED), then pick your finish line, color, size, and typeface.",
                step: "01",
                title: "Enter your address characters",
              },
              {
                body: "Drag the 3D model or click Front, Angle, and Side to see how the rear spacers hold each character off the wall.",
                step: "02",
                title: "Inspect wall spacing in 3D",
              },
              {
                body: "Your bundle total updates live per character. Add the full set to cart with one click, with free US shipping on orders $50+.",
                step: "03",
                title: "Add your matched Launch Bundle",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-neutral-900/40 border border-white/10 rounded-2xl p-6 space-y-3"
              >
                <div className="text-xs font-mono font-bold text-neutral-400 tracking-widest">
                  {item.step}
                </div>
                <h3 className="text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section D: Launch Bundle vs. Individual Shop */}
        <section className="border-t border-white/10 pt-14 space-y-6">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Launch Bundle or individual characters
          </h2>
          <div className="overflow-x-auto border border-white/10 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-900/70 text-neutral-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-semibold">Option</th>
                  <th className="px-5 py-4 font-semibold">Best for</th>
                  <th className="px-5 py-4 font-semibold">
                    Characters &amp; Styling
                  </th>
                  <th className="px-5 py-4 font-semibold">Where to order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-300">
                <tr>
                  <td className="px-5 py-4 font-semibold text-white">
                    Launch Bundle
                  </td>
                  <td className="px-5 py-4">
                    Standard street addresses in one unified look
                  </td>
                  <td className="px-5 py-4">
                    1 to 5 numbers or letters in one matching finish, color,
                    size, and typeface
                  </td>
                  <td className="px-5 py-4">Homepage configurator</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-semibold text-white">
                    Individual Characters
                  </td>
                  <td className="px-5 py-4">
                    6+ character addresses, mixed colors or sizes, or single
                    replacements
                  </td>
                  <td className="px-5 py-4">
                    Configure any single letter or number (0-9, A-Z) one at a
                    time at the same per-character pricing
                  </td>
                  <td className="px-5 py-4">Individual Shop (/shop)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <Link
              to="/shop"
              className="text-sm text-[#A1FFAC] underline underline-offset-4"
            >
              Explore individual characters in the Shop →
            </Link>
          </div>
        </section>

        {/* Section E: Questions */}
        <section className="border-t border-white/10 pt-14 space-y-8">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
            What to know before ordering
          </h2>
          <div className="divide-y divide-white/10 border-t border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
              <h3 className="md:col-span-5 text-base font-semibold text-white">
                How do the numbers mount to the wall?
              </h3>
              <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
                Our design places the mounting hardware behind each character on
                stand-off spacers so the front face stays clean with no exposed
                screw heads. As noted on our{" "}
                <Link
                  to="/about"
                  className="text-[#A1FFAC] underline underline-offset-4"
                >
                  About page
                </Link>
                , we are still testing the mounting hardware and fit before we
                ship.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
              <h3 className="md:col-span-5 text-base font-semibold text-white">
                Does UV Glow require wiring, solar panels, or batteries?
              </h3>
              <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
                No wiring or batteries are needed. The UV Glow line is designed
                for the material itself to glow after dark. The on-screen 3D
                canvas is a preview to illustrate that effect while we finish
                checking how each finish behaves outdoors.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
              <h3 className="md:col-span-5 text-base font-semibold text-white">
                What is the difference between UV Glow and Envision3D finishes?
              </h3>
              <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
                UV Glow (GHN) offers 5 fluorescent colors ($9.99 to $19.99 per
                character) designed to glow after dark. Envision3D offers 14
                non-glow colors across Basic Solid, Matte Finish, and Metallic
                Silk in Bambu Lab PLA ($7.99 to $15.99 per character).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
              <h3 className="md:col-span-5 text-base font-semibold text-white">
                What if my address has more than 5 characters, or I want mixed
                colors?
              </h3>
              <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
                The Launch Bundle supports 1 to 5 matching characters. For
                longer addresses or mixed finishes, colors, and sizes, build
                each character individually in the{" "}
                <Link
                  to="/shop"
                  className="text-[#A1FFAC] underline underline-offset-4"
                >
                  Shop
                </Link>{" "}
                at the exact same per-character rates.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
              <h3 className="md:col-span-5 text-base font-semibold text-white">
                How much does shipping cost, and where do you ship?
              </h3>
              <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
                Orders ship within the US. Standard shipping is a $4.99 flat
                rate, and orders of $50 or more ship free.
              </p>
            </div>
          </div>
        </section>
      </div>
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
