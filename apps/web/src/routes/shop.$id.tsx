import { useParams, createFileRoute, Link } from "@tanstack/react-router";
import {
  Layers,
  Maximize2,
  Type,
  ShoppingCart,
  Flame,
  ArrowLeft,
  ShieldCheck,
  Check,
  ChevronRight,
  Info,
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

const ProductDetailComponent = () => {
  const { id } = useParams({ from: "/shop/$id" });
  const { addToCart } = useCart();

  // Validate ID to ensure it is a single alphanumeric character
  const displayChar = React.useMemo(() => {
    const clean = id.trim().slice(0, 1).toUpperCase();
    return /^[A-Z0-9]$/u.test(clean) ? clean : "5";
  }, [id]);

  const isLetter = React.useMemo(
    () => /^[A-Z]$/u.test(displayChar),
    [displayChar]
  );

  // SSR Protection
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Customization States
  const [activeCategory, setActiveCategory] = React.useState<
    "Glow" | "Solids" | "Mattes" | "Metallics"
  >(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const l = params.get("line");
      const c = params.get("color");
      if (l === "ghn") {
        return "Glow";
      }
      if (l === "envision3d" && c) {
        const found = SOLID_COLOR_OPTIONS.find((opt) => opt.id === c);
        if (found) {
          if (found.category === "Mattes") {
            return "Mattes";
          }
          if (found.category === "Metallics") {
            return "Metallics";
          }
        }
        return "Solids";
      }
    }
    return "Glow";
  });
  const [activeColor, setActiveColor] = React.useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const c = params.get("color");
      if (c) {
        return c;
      }
    }
    return "green";
  });
  const [activeSize, setActiveSize] = React.useState<SizeId>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const s = params.get("size");
      if (s === "small" || s === "medium" || s === "large") {
        return s;
      }
    }
    return "medium";
  });
  const [activeFont, setActiveFont] = React.useState<FontId>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const f = params.get("font");
      if (
        f === "modern" ||
        f === "script" ||
        f === "serif" ||
        f === "stencil"
      ) {
        return f;
      }
    }
    return "modern";
  });
  const [quantity, setQuantity] = React.useState(1);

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

  const handleAddToCart = () => {
    const itemConfig = {
      color: activeColor,
      digits: displayChar,
      font: activeFont,
      line,
      size: activeSize,
      type: "individual" as const,
    };

    const fullConfig = {
      ...itemConfig,
      price: sizePrice,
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

    addToCart(itemConfig, quantity);
    toast.success(
      `Added custom ${isLetter ? "letter" : "number"} "${displayChar}" to your cart.`,
      {
        description: `${FONTS[activeFont].name} • ${sizeName} • ${colorLabel} • Qty: ${quantity}`,
        style: {
          border: `1px solid ${activeHex}40`,
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24 px-6 pt-6">
      {/* Background Glow Aura */}
      <div
        className="absolute top-24 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-[160px] opacity-10 pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: activeHex }}
      />

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-neutral-500 select-none">
          <Link
            to="/shop"
            className="hover:text-white transition-colors flex items-center gap-1.5 py-2"
          >
            <ArrowLeft className="h-4 w-4" /> Return to Catalog
          </Link>
          <ChevronRight className="h-3 w-3 text-neutral-700" />
          <span>Shop</span>
          <ChevronRight className="h-3 w-3 text-neutral-700" />
          <span className="text-neutral-300">
            {isLetter ? "Letter" : "Number"} {displayChar}
          </span>
        </div>

        {/* Dynamic Detail layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Large 3D Customizer Showroom */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex justify-between items-center px-2">
              <div className="flex items-center space-x-2 select-none">
                <span className="text-[10px] uppercase font-extrabold tracking-wider text-neutral-400">
                  Precision Viewport
                </span>
                <span
                  className="h-2 w-2 rounded-full animate-ping"
                  style={{ backgroundColor: activeHex }}
                />
              </div>
              <span className="text-[10px] font-mono text-neutral-500 select-none">
                WebGL 3D Studio Core v2.0
              </span>
            </div>

            {mounted ? (
              <ThreeNumberCustomizer
                digits={displayChar}
                color={activeColor}
                size={activeSize}
                font={activeFont}
                line={line}
              />
            ) : (
              <div className="w-full h-[400px] bg-neutral-900/40 rounded-3xl animate-pulse border border-white/5 flex items-center justify-center">
                <span className="text-xs font-bold text-neutral-600 uppercase tracking-widest">
                  Initializing 3D Studio...
                </span>
              </div>
            )}

            <div className="bg-neutral-900/40 border border-neutral-900 rounded-2xl p-4 text-xs text-neutral-400 leading-relaxed space-y-2 select-none">
              <span className="text-white font-extrabold flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-neutral-400" /> Floating
                Mounting Specs
              </span>
              <p>
                This {isLetter ? "letter" : "number"} is designed to suspend
                exactly 1/2" off the installation surface using rear-mounted
                concealed steel stand-off studs and matching cylindrical
                spacers. It includes an automatic full-scale aligned paper
                drilling guide.
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Configuration Control Board */}
          <div className="lg:col-span-5 bg-neutral-900/50 backdrop-blur-xl border border-neutral-900 rounded-3xl p-6 shadow-2xl space-y-6">
            {/* Header Description */}
            <div className="border-b border-neutral-800 pb-4 select-none">
              <span className="text-[10px] font-extrabold tracking-widest text-neutral-500 uppercase block mb-1">
                Custom Architectural Signage
              </span>
              <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-wide">
                Character "{displayChar}"
              </h1>
              <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-1.5 flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Includes concealed spacers & paper mounting template
              </p>
            </div>

            {/* FINISH STYLE SELECTOR */}
            <div className="space-y-2.5">
              <div className="text-[10px] uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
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
                      className={`py-2 px-1 rounded-lg text-center font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
                        activeCategory === cat
                          ? "bg-neutral-800 text-white shadow-md border-white/5"
                          : "text-neutral-500 hover:text-neutral-300"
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

            {/* COLOR PICKER */}
            <div className="space-y-3">
              <div className="text-[10px] uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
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
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 relative border ${
                          isSelected
                            ? "scale-110 border-white shadow-[0_0_12px_var(--shadow-color)]"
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

            {/* SIZE PICKER */}
            <div className="space-y-2.5">
              <div className="text-[10px] uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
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
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-neutral-800 text-white border-white shadow-[0_0_12px_rgba(255,255,255,0.05)]"
                          : "bg-neutral-950 text-neutral-500 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                      }`}
                    >
                      <span className="text-[9px] font-extrabold tracking-widest uppercase block mb-1">
                        {s.name}
                      </span>
                      <span className="text-[10px] font-semibold block mb-1.5 font-mono">
                        {s.dimensions.replaceAll(" × ", "×")}
                      </span>
                      <span className="text-xs font-black text-white">
                        ${s.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* BESPOKE TYPEFACE */}
            <div className="space-y-2.5">
              <div className="text-[10px] uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Type className="h-3.5 w-3.5" />
                Bespoke Typeface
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
                          ? "bg-neutral-800 text-white border-white shadow-[0_0_12px_rgba(255,255,255,0.05)]"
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

            <div className="h-[1px] bg-neutral-800 my-2" />

            {/* QUANTITY & CHECKOUT SUMMARY */}
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="flex flex-col">
                  <span className="text-[9px] font-extrabold uppercase text-neutral-500 tracking-widest block mb-1 select-none">
                    Select Quantity
                  </span>
                  <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 w-max">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((prev) => Math.max(1, prev - 1))
                      }
                      className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition-colors"
                    >
                      <span className="block px-1.5 text-xs select-none font-extrabold">
                        -
                      </span>
                    </button>
                    <span className="w-8 text-center text-xs font-bold font-mono">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((prev) => Math.min(50, prev + 1))
                      }
                      className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition-colors"
                    >
                      <span className="block px-1.5 text-xs select-none font-extrabold">
                        +
                      </span>
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] font-extrabold uppercase text-neutral-500 tracking-widest block mb-1 select-none">
                    Subtotal Cost
                  </span>
                  <span
                    className="text-2xl font-black tracking-tight"
                    style={{ color: activeHex }}
                  >
                    ${(sizePrice * quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="w-full bg-white hover:bg-neutral-200 text-black py-4 px-6 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
              >
                <ShoppingCart className="h-4 w-4" />
                Add To Cart • ${(sizePrice * quantity).toFixed(2)}
              </button>
            </div>
          </div>
        </div>

        {/* SPECIFICATIONS & ASSURANCES */}
        <section className="bg-neutral-900/20 border border-neutral-900 rounded-3xl p-8 space-y-6 select-none">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-emerald-400 shrink-0" />
            <div>
              <h3 className="font-extrabold text-sm uppercase text-white tracking-wide">
                Premium Architectural Quality
              </h3>
              <p className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest mt-0.5">
                Individually manufactured in carbon fiber-infused PETG or Bambu
                Lab solids
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-neutral-400 leading-relaxed">
            <div className="space-y-2">
              <h4 className="font-extrabold text-white uppercase tracking-widest text-[10px]">
                UV Resistant Filament
              </h4>
              <p>
                Specially formulated weather-resistant polymers maintain color
                vibrancy, tensile core strength, and glow capability under
                extreme natural sunlight freeze and thaw.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-extrabold text-white uppercase tracking-widest text-[10px]">
                Aligned Paper Template
              </h4>
              <p>
                Every individual item order ships with a custom drilling
                template specifically configured for the character's exact
                horizontal spacing. No measurement calculations required.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-extrabold text-white uppercase tracking-widest text-[10px]">
                Event Fulfillments Queue
              </h4>
              <p>
                Completing checkout registers slices in our print farm database
                instantly. Shippo tracking links compile automatically when
                packages ship off.
              </p>
            </div>
          </div>
        </section>

        {/* PRODUCT GALLERY */}
        <section className="space-y-6 select-none">
          <div className="border-b border-neutral-900 pb-4">
            <h3 className="font-extrabold text-sm uppercase text-white tracking-wide">
              Real-World Installations & Gallery
            </h3>
            <p className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest mt-0.5">
              See the floating drop-shadow and glow effect on wood, brick, and
              packaging
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                desc: 'Floating 1/2" off cedar wood siding. Notice the clean, modern drop shadows.',
                src: "/images/wood_install_day.png",
                title: "Daytime Shadow Float",
              },
              {
                desc: "Passively charged green halo glow illuminating a charcoal brick siding wall.",
                src: "/images/brick_install_night.png",
                title: "Nighttime Neon Underglow",
              },
              {
                desc: "Includes full-scale aligned drill guide sheet, stand-offs, studs, and instructions.",
                src: "/images/template_alignment.png",
                title: "Complete Installation Kit",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-neutral-900/30 border border-neutral-900 rounded-3xl overflow-hidden group hover:border-neutral-800 transition-colors"
              >
                <div className="relative aspect-square overflow-hidden bg-neutral-950">
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <h4 className="font-extrabold text-xs uppercase text-white tracking-wider">
                    {item.title}
                  </h4>
                  <p className="text-[11px] leading-relaxed text-neutral-400">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CUSTOMER REVIEWS */}
        <section className="space-y-6">
          <div className="border-b border-neutral-900 pb-4 select-none">
            <h3 className="font-extrabold text-sm uppercase text-white tracking-wide">
              Verified Customer Reviews
            </h3>
            <p className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest mt-0.5">
              Read what homeowners and custom builders say about our floating
              signs
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                comment:
                  "Finally, delivery drivers can find our house at night! We had so many missing packages because our driveway gets pitch black. The UV glow is extremely bright and lasts the entire night. Zero wires or solar panels to fail in the rain.",
                install: "Charcoal Brick install",
                loc: "Seattle, WA",
                name: "Marcus K.",
                photo: "/images/brick_install_night.png",
                rating: 5,
              },
              {
                comment:
                  "I installed our numbers on cedar siding using the enclosed template. The alignment sheet is a stroke of genius—I just taped it level, drilled directly through the crosshairs, and pushed the studs in. Drop shadow effect looks super clean.",
                install: "Cedar Wood install",
                loc: "Austin, TX",
                name: "Elena R.",
                photo: "/images/wood_install_day.png",
                rating: 5,
              },
              {
                comment:
                  "The precision on these 3D prints is flawless. The studs are solid stainless steel and fit perfectly. I chose the matte black finish to match our modern front entryway. Great customer support and very fast shipping.",
                install: "Alignment template view",
                loc: "Denver, CO",
                name: "David T.",
                photo: "/images/template_alignment.png",
                rating: 5,
              },
            ].map((rev, idx) => (
              <div
                key={idx}
                className="bg-neutral-900/30 border border-neutral-900 rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:border-neutral-800 transition-colors"
              >
                <div className="space-y-3">
                  {/* Star Rating */}
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <span key={i} className="text-amber-400 text-xs">
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] leading-relaxed text-neutral-300 italic">
                    "{rev.comment}"
                  </p>
                </div>
                <div className="flex items-center gap-3 border-t border-neutral-900/80 pt-3">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-950 border border-white/5 shrink-0 relative">
                    <img
                      src={rev.photo}
                      alt={rev.install}
                      className="w-full h-full object-cover animate-fade-in"
                    />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-[10px] uppercase text-white tracking-wide">
                      {rev.name}
                    </h5>
                    <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider block">
                      {rev.loc} • Verified Buyer
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export const Route = createFileRoute("/shop/$id")({
  component: ProductDetailComponent,
});
