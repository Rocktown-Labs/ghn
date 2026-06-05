import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  Layers,
  Maximize2,
  Type,
  ShoppingCart,
  Flame,
  Sun,
  CloudRain,
  Hash,
  Wrench,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import ThreeNumberCustomizer from "../components/ThreeNumberCustomizer";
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

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function HomeComponent() {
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

  const totalPrice = sizePrice * Math.max(1, digits.trim().length);

  const handleCategoryChange = (
    cat: "Glow" | "Solids" | "Mattes" | "Metallics"
  ) => {
    setActiveCategory(cat);
    const defaultColor =
      cat === "Glow"
        ? "green"
        : cat === "Solids"
          ? "white"
          : cat === "Mattes"
            ? "matteBlack"
            : "gold";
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

    const sizeName = isSolid
      ? SOLID_SIZES[activeSize].name
      : SIZES[activeSize].name;

    addToCart(itemConfig, 1);
    toast.success(`Added custom address bundle "${digits}" to your cart.`, {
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
      <section className="relative max-w-7xl mx-auto px-6 pt-8 md:pt-16 text-center select-none">
        <div className="inline-flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-full mb-6">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-bold tracking-widest text-neutral-400 uppercase">
            3D Printed Architectural Signage
          </span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none mb-6">
          PREMIUM FLOATING NUMBERS <br />
          <span
            className="text-neutral-500 transition-colors duration-1000 uppercase"
            style={{ color: activeHex }}
          >
            WITH A PASSIVE HALO GLOW
          </span>
        </h1>
        <p className="text-neutral-400 max-w-2xl mx-auto text-sm tracking-wide leading-relaxed mb-12">
          Design custom address signs floated 1/2" off your wall on concealed
          stainless steel studs. Crafted from weather-proof, self-charging
          polymers that absorb daytime UV rays to cast an intense neon
          under-glow at night—with zero wires, solar panels, or electricity
          bills.
        </p>
      </section>

      {/* INTERACTIVE CUSTOMIZER PANEL */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: 3D WebGL Spacers Showroom */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex justify-between items-center px-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase font-extrabold tracking-wider text-neutral-400">
                Studio Viewport
              </span>
              <span
                className="h-2 w-2 rounded-full animate-ping"
                style={{ backgroundColor: activeHex }}
              />
            </div>
            <span className="text-xs font-mono text-neutral-500">
              Interactive Hardware View
            </span>
          </div>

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

          <div className="bg-neutral-900/40 border border-neutral-900 rounded-2xl p-4 text-xs text-neutral-400 leading-relaxed">
            <strong className="text-white block mb-1">
              💡 Float Mount Interactive Preview
            </strong>
            Drag or swipe the 3D model to orbit behind the characters. Inspect
            the metal cylinder stand-off spacers that suspend the fluorescent
            bodies off the installation wall for clean architectural drop
            shadows.
          </div>
        </div>

        {/* RIGHT COLUMN: Configuration Control Board */}
        <div className="lg:col-span-5 bg-neutral-900/50 backdrop-blur-xl border border-neutral-900 rounded-3xl p-6 shadow-2xl space-y-8">
          {/* Section Header */}
          <div className="border-b border-neutral-800 pb-4 select-none">
            <h2 className="text-lg font-black uppercase text-white tracking-wide">
              Configure Your Address Sign
            </h2>
            <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mt-1">
              Customize size, color, finish, and typeface in real time
            </p>
          </div>

          {/* FINISH STYLE SELECTOR */}
          <div className="space-y-3">
            <label className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Layers className="h-3.5 w-3.5" />
              Finish Style
            </label>
            <div className="grid grid-cols-4 gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 select-none">
              {(["Glow", "Solids", "Mattes", "Metallics"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`py-2 px-1 rounded-lg text-center font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
                      activeCategory === cat
                        ? "bg-neutral-800 text-white shadow-md border-white/5"
                        : "text-neutral-500 hover:text-neutral-300"
                    }`}
                  >
                    {cat === "Glow"
                      ? "UV Glow"
                      : cat === "Solids"
                        ? "Basic Solid"
                        : cat === "Mattes"
                          ? "Matte Finish"
                          : "Metallic Silk"}
                  </button>
                )
              )}
            </div>
          </div>

          {/* 1. DIGITS ALPHANUMERIC INPUT */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Hash className="h-3.5 w-3.5" />
                Address Numbers & Letters
              </label>
              <span className="text-[10px] font-bold text-neutral-500 tracking-wider">
                {digits.length}/5 Characters
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                maxLength={5}
                value={digits}
                onChange={(e) => {
                  const val = e.target.value.replaceAll(/[^A-Za-z0-9]/g, "");
                  setDigits(val);
                }}
                placeholder="e.g. 102A"
                className="w-full bg-neutral-950 border border-neutral-800 text-white font-extrabold text-2xl px-4 py-4 rounded-xl focus:outline-none focus:ring-1 focus:ring-white transition-all tracking-widest text-center uppercase shadow-inner"
              />
              <p className="text-[10px] text-neutral-500 mt-2 leading-relaxed">
                Enter your custom address combination (numbers and letters
                supported, e.g. 42, 102B, or SHED). Spacers scale dynamically to
                hold the characters perfectly.
              </p>
            </div>
          </div>

          {/* 2. COLOR PICKER */}
          <div className="space-y-3">
            <label className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Flame className="h-3.5 w-3.5" />
              Color Finish
            </label>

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
                          : "text-neutral-500 group-hover:text-neutral-400"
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
            <label className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Maximize2 className="h-3.5 w-3.5" />
              Dimensions & Sizing
            </label>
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
                        : "bg-neutral-950 text-neutral-500 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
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
            <label className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
              <Type className="h-3.5 w-3.5" />
              Bespoke Typeface
            </label>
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
                        : "bg-neutral-950 text-neutral-500 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                    }`}
                  >
                    <span className="text-xs font-extrabold block mb-0.5">
                      {f.name}
                    </span>
                    <span className="text-[9px] font-bold text-neutral-500 tracking-wider">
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
            <div className="flex justify-between items-center bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-neutral-500 tracking-widest block mb-0.5 select-none">
                  Est. Custom Bundle Price
                </span>
                <span className="text-xs text-neutral-400">
                  {digits.length || 1} digit{digits.length !== 1 && "s"} in{" "}
                  {isSolid
                    ? SOLID_SIZES[activeSize].name
                    : SIZES[activeSize].name}
                </span>
              </div>
              <span
                className="text-2xl font-black tracking-tight"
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
              Add Custom Bundle • ${totalPrice.toFixed(2)}
            </button>
          </div>
        </div>
      </section>

      {/* CATALOG PORTFOLIO SECTIONS (EXPANDED TO MATCH MODERN HOUSE NUMBERS) */}
      <section className="max-w-7xl mx-auto px-6 mt-32 space-y-12">
        <div className="text-center max-w-xl mx-auto select-none">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight uppercase mb-4">
            Architectural Address Catalog
          </h2>
          <p className="text-xs md:text-sm text-neutral-400 leading-relaxed">
            Choose the perfect layout for your home exterior. Every order is
            custom-built, hand-finished, and shipped with complete floating
            installation kits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              desc: 'Suspended 1/2" off the wall on concealed studs and spacers. Clean, modern styling meets self-charging neon glow. Customized instantly in our 3D studio.',
              link: "/shop",
              price: "$9.99",
              tag: "Flagship",
              title: "Floating Numbers & Letters",
            },
            {
              desc: "Vibrant fluorescent address combinations mounted against dark architectural back-sheets. Perfect for gates, fences, and compact entry columns.",
              link: "#",
              price: "From $48.00",
              tag: "Coming Soon",
              title: "Address Plaques",
            },
            {
              desc: "High-contrast fluorescent vinyl decals for mailboxes, doors, and curb stencils. Precision laser-cut to match our bespoke typefaces.",
              link: "#",
              price: "From $12.00",
              tag: "Coming Soon",
              title: "Premium Mailbox Decils",
            },
          ].map((prod, idx) => (
            <div
              key={idx}
              className="bg-neutral-900/20 border border-neutral-900 rounded-3xl p-6 flex flex-col justify-between space-y-6 relative overflow-hidden group"
            >
              <span className="absolute top-4 right-4 bg-neutral-950 border border-neutral-800 text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full text-neutral-400">
                {prod.tag}
              </span>
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold tracking-widest text-neutral-500 uppercase font-mono block">
                  Category 0{idx + 1}
                </span>
                <h3 className="text-base font-extrabold uppercase text-white group-hover:text-primary transition-colors">
                  {prod.title}
                </h3>
                <p className="text-xs leading-relaxed text-neutral-400">
                  {prod.desc}
                </p>
              </div>
              <div className="flex justify-between items-center border-t border-neutral-900/80 pt-4">
                <span className="text-sm font-black text-white font-mono">
                  {prod.price}
                </span>
                {prod.tag === "Flagship" ? (
                  <Link
                    to={prod.link}
                    className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-neutral-400 hover:text-white transition-colors"
                  >
                    Explore Shop <ChevronRight className="h-3 w-3" />
                  </Link>
                ) : (
                  <span className="text-[9px] uppercase font-bold text-neutral-600">
                    Locked
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SPECIFICATIONS GRID */}
      <section className="max-w-7xl mx-auto px-6 mt-32 space-y-16">
        <div className="text-center max-w-xl mx-auto select-none">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight uppercase mb-4">
            Physical Specifications
          </h2>
          <p className="text-xs md:text-sm text-neutral-400 leading-relaxed">
            Every custom print is individually sliced, printed on
            state-of-the-art machines, packaged with professional concealed
            floating hardware, and hand-inspected before dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              desc: "Specialized UV-active photopolymers absorb ambient daylight (even on overcast days) and project a steady self-illuminating under-glow halo through the dark hours.",
              icon: Sun,
              title: "Passive UV Charging",
            },
            {
              desc: "Crafted from industrial-grade, UV-stabilized polymers. They do not warp in intense summer heat (up to 176°F) or crack in sub-zero winter freezes.",
              icon: CloudRain,
              title: "Weather-Proof PETG Core",
            },
            {
              desc: "Rear stainless steel studs and cylindrical spacers suspend each character 1/2 inch off your wall, casting elegant architectural drop shadows with no visible screw heads or backing plates.",
              icon: Layers,
              title: "Concealed Float Spacers",
            },
            {
              desc: "No measurements or guesswork. Tape the custom-printed full-scale template to your brick, wood, or stucco wall, drill through the crosshairs, and slide the studs in.",
              icon: Wrench,
              title: "Full-Scale Alignment Guide",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-neutral-900/30 border border-neutral-900/70 p-6 rounded-2xl space-y-4"
            >
              <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center">
                <item.icon className="h-5 w-5 text-neutral-300" />
              </div>
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">
                {item.title}
              </h3>
              <p className="text-[11px] leading-relaxed text-neutral-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECURE CHECKOUT ASSURANCES & WORKFLOW */}
      <section className="max-w-4xl mx-auto px-6 mt-32 bg-neutral-900/20 border border-neutral-900 rounded-3xl p-8 space-y-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-7 w-7 text-emerald-400 shrink-0" />
          <div>
            <h3 className="font-extrabold text-sm uppercase text-white tracking-wide">
              Crafted to Order, Delivered to Your Door
            </h3>
            <p className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest mt-0.5">
              How we build and ship your custom architectural address sign
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="space-y-2">
            <span className="text-2xl font-black text-neutral-600 font-mono">
              01.
            </span>
            <h4 className="font-extrabold text-xs uppercase text-white tracking-widest">
              3D Print Optimization
            </h4>
            <p className="text-[11px] leading-relaxed text-neutral-400">
              Every order compiles instantly into precision instructions for our
              local print farm, optimizing wall thickness and structural density
              for outdoor longevity.
            </p>
          </div>
          <div className="space-y-2">
            <span className="text-2xl font-black text-neutral-600 font-mono">
              02.
            </span>
            <h4 className="font-extrabold text-xs uppercase text-white tracking-widest">
              Hardware Stud Threading
            </h4>
            <p className="text-[11px] leading-relaxed text-neutral-400">
              We tap the rear of each printed character to accept heavy-duty
              stainless steel studs, package them with matching stand-offs, and
              align them onto your full-scale paper layout.
            </p>
          </div>
          <div className="space-y-2">
            <span className="text-2xl font-black text-neutral-600 font-mono">
              03.
            </span>
            <h4 className="font-extrabold text-xs uppercase text-white tracking-widest">
              Fast Tracked Delivery
            </h4>
            <p className="text-[11px] leading-relaxed text-neutral-400">
              Your custom address package is securely boxed and shipped via
              tracked carrier, with delivery status updates sent straight to
              your inbox.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
