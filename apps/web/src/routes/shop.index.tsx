import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  Flame,
  Maximize2,
  ShoppingCart,
  Type,
  ArrowRight,
  Layers,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import type { ColorId, SizeId, FontId, SolidColorId } from "../lib/store";
import {
  useCart,
  COLOR_OPTIONS,
  SIZE_OPTIONS,
  FONT_OPTIONS,
  HEX_COLORS,
  SIZES,
  FONTS,
  SOLID_COLOR_OPTIONS,
  SOLID_HEX_COLORS,
  SOLID_SIZES,
  SOLID_SIZE_OPTIONS,
} from "../lib/store";

export const Route = createFileRoute("/shop/")({
  component: ShopComponent,
});

function ShopComponent() {
  const { addToCart } = useCart();

  const numbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const letters = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
  ];

  const [globalCategory, setGlobalCategory] = React.useState<
    "Glow" | "Solids" | "Mattes" | "Metallics"
  >("Glow");
  const [activeCharFilter, setActiveCharFilter] = React.useState<
    "all" | "numbers" | "letters"
  >("all");

  const filteredChars = React.useMemo(() => {
    if (activeCharFilter === "numbers") {
      return numbers;
    }
    if (activeCharFilter === "letters") {
      return letters;
    }
    return [...numbers, ...letters];
  }, [activeCharFilter]);

  const [selections, setSelections] = React.useState<
    Record<
      string,
      {
        line: "ghn" | "envision3d";
        category: "Glow" | "Solids" | "Mattes" | "Metallics";
        color: string;
        size: SizeId;
        font: FontId;
      }
    >
  >({});

  const getCardConfig = (char: string) => {
    const cardSelection = selections[char];
    if (cardSelection) {
      return cardSelection;
    }

    if (globalCategory === "Glow") {
      return {
        category: "Glow" as const,
        color: "green",
        font: "modern" as FontId,
        line: "ghn" as const,
        size: "medium" as SizeId,
      };
    } else if (globalCategory === "Solids") {
      return {
        category: "Solids" as const,
        color: "white",
        font: "modern" as FontId,
        line: "envision3d" as const,
        size: "medium" as SizeId,
      };
    } else if (globalCategory === "Mattes") {
      return {
        category: "Mattes" as const,
        color: "matteBlack",
        font: "modern" as FontId,
        line: "envision3d" as const,
        size: "medium" as SizeId,
      };
    }
    return {
      category: "Metallics" as const,
      color: "gold",
      font: "modern" as FontId,
      line: "envision3d" as const,
      size: "medium" as SizeId,
    };
  };

  const updateCardConfig = (
    char: string,
    updates: Partial<{
      line: "ghn" | "envision3d";
      category: "Glow" | "Solids" | "Mattes" | "Metallics";
      color: string;
      size: SizeId;
      font: FontId;
    }>
  ) => {
    setSelections((prev) => ({
      ...prev,
      [char]: {
        ...getCardConfig(char),
        ...updates,
      },
    }));
  };

  const handleQuickAdd = (char: string) => {
    const config = getCardConfig(char);
    const itemConfig = {
      color: config.color,
      digits: char,
      font: config.font,
      line: config.line,
      size: config.size,
      type: "individual" as const,
    };

    addToCart(itemConfig, 1);

    const colorLabel =
      config.line === "ghn"
        ? COLOR_OPTIONS.find((c) => c.id === config.color)?.name || config.color
        : SOLID_COLOR_OPTIONS.find((c) => c.id === config.color)?.name ||
          config.color;

    const sizeName =
      config.line === "ghn"
        ? SIZES[config.size].name
        : SOLID_SIZES[config.size].name;

    const activeHex =
      config.line === "ghn"
        ? HEX_COLORS[config.color as ColorId] || HEX_COLORS.green
        : SOLID_HEX_COLORS[config.color as SolidColorId] ||
          SOLID_HEX_COLORS.white;

    const isLetter = /^[A-Z]$/.test(char);

    toast.success(
      `Added ${isLetter ? "Letter" : "Number"} "${char}" to your cart!`,
      {
        description: `${FONTS[config.font].name} • ${sizeName} • ${colorLabel}`,
        style: {
          border: `1px solid ${activeHex}40`,
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24 px-6 pt-12">
      {/* HEADER SECTION */}
      <section className="max-w-7xl mx-auto text-center mb-16 select-none flex flex-col items-center">
        <div className="inline-flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-full mb-6">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-bold tracking-widest text-neutral-400 uppercase">
            Bespoke Shop Directory
          </span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none mb-4 uppercase">
          Bespoke Floating Catalog
        </h1>
        <p className="text-neutral-400 max-w-xl mx-auto text-xs md:text-sm tracking-wide leading-relaxed mb-8">
          Order individual floating numbers and letters. Select custom sizing,
          typeface, and finishes including fluorescent glowing neon, basic
          solids, matte finishes, and metallic silks. All items include premium
          stand-offs and drilling templates.
        </p>

        {/* Global Finish Filter Selector */}
        <div className="flex flex-col gap-4 items-center">
          <div className="inline-flex bg-neutral-900 border border-neutral-800 p-1 rounded-xl text-[9px] font-black uppercase tracking-wider gap-1 select-none">
            {(["Glow", "Solids", "Mattes", "Metallics"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setGlobalCategory(cat);
                  setSelections({}); // Reset custom selections to sync all cards with the new global preview filter
                }}
                className={`py-2 px-4 rounded-lg text-center transition-all cursor-pointer ${
                  globalCategory === cat
                    ? "bg-neutral-800 text-white shadow-md border-white/5"
                    : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                {cat === "Glow"
                  ? "UV Glow Finish"
                  : cat === "Solids"
                    ? "Basic Solids"
                    : cat === "Mattes"
                      ? "Matte Finish"
                      : "Metallic Silk"}
              </button>
            ))}
          </div>

          {/* Character Sub-Filter Selector */}
          <div className="inline-flex bg-neutral-900 border border-neutral-800 p-1 rounded-xl text-[9px] font-black uppercase tracking-wider gap-1 select-none">
            {(["all", "numbers", "letters"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveCharFilter(filter)}
                className={`py-1.5 px-4 rounded-lg text-center transition-all cursor-pointer ${
                  activeCharFilter === filter
                    ? "bg-neutral-800 text-white shadow-md border-white/5"
                    : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                {filter === "all"
                  ? "Show All"
                  : filter === "numbers"
                    ? "Numbers 0-9"
                    : "Letters A-Z"}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS GRID */}
      <section className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {filteredChars.map((char) => {
          const config = getCardConfig(char);
          const isLetter = /^[A-Z]$/.test(char);

          const activeHex =
            config.line === "ghn"
              ? HEX_COLORS[config.color as ColorId] || HEX_COLORS.green
              : SOLID_HEX_COLORS[config.color as SolidColorId] ||
                SOLID_HEX_COLORS.white;

          const activePrice =
            config.line === "ghn"
              ? SIZES[config.size].price
              : SOLID_SIZES[config.size].price;

          return (
            <div
              key={char}
              className="bg-neutral-900/40 backdrop-blur-xl border border-neutral-900 hover:border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 group hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
            >
              <div>
                {/* FLOATING SHADOW GAP PREVIEW (CSS NEON GLOW) */}
                <Link
                  to="/shop/$id"
                  params={{ id: char }}
                  search={{
                    color: config.color,
                    font: config.font,
                    line: config.line,
                    size: config.size,
                  }}
                  className="relative w-full h-44 bg-neutral-950 rounded-xl overflow-hidden border border-white/5 flex items-center justify-center mb-5 transition-colors cursor-pointer group-hover:border-neutral-800"
                >
                  {/* Neon filament glow circle back-leak */}
                  <div
                    className="absolute w-24 h-24 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500"
                    style={{
                      backgroundColor: activeHex,
                      opacity: config.line === "envision3d" ? 0.04 : 0.2,
                    }}
                  />

                  {/* Spacer rods representation in CSS */}
                  <div className="absolute top-12 left-12 w-1.5 h-16 bg-neutral-800 rounded shadow-md transform rotate-12" />
                  <div className="absolute bottom-12 right-12 w-1.5 h-16 bg-neutral-800 rounded shadow-md transform rotate-12" />

                  {/* Floating Number Body */}
                  <div className="relative transform hover:translate-y-[-4px] hover:translate-x-[2px] transition-transform duration-300">
                    <span
                      className="text-8xl font-black font-mono transition-all duration-500 leading-none select-none drop-shadow-[4px_8px_16px_rgba(0,0,0,0.85)] filter brightness-110"
                      style={
                        {
                          color: activeHex,
                          fontFamily:
                            config.font === "modern"
                              ? "sans-serif"
                              : config.font === "serif"
                                ? "serif"
                                : "monospace",
                        } as React.CSSProperties
                      }
                    >
                      {char}
                    </span>
                  </div>

                  <span className="absolute bottom-2 right-3 text-[9px] font-mono text-neutral-600 uppercase">
                    1/2" Stand-off
                  </span>
                </Link>

                {/* PRODUCT TITLE */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Link
                      to="/shop/$id"
                      params={{ id: char }}
                      search={{
                        color: config.color,
                        font: config.font,
                        line: config.line,
                        size: config.size,
                      }}
                      className="font-extrabold text-xs tracking-wider text-white uppercase truncate max-w-[120px] hover:text-neutral-200 transition-colors cursor-pointer"
                    >
                      {isLetter ? "Letter" : "Number"} {char}
                    </Link>
                    <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider block mt-0.5 select-none">
                      Floating stud mount
                    </span>
                  </div>
                  <span className="text-sm font-black text-white font-mono shrink-0">
                    ${activePrice.toFixed(2)}
                  </span>
                </div>

                {/* CARD CONTROLS: STYLE / FINISH TYPE */}
                <div className="space-y-2 mb-3.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-500 flex items-center gap-1 select-none">
                    <Layers className="h-3 w-3" /> Finish Style
                  </span>
                  <div className="grid grid-cols-4 gap-1 bg-neutral-950 p-0.5 rounded-lg border border-neutral-800">
                    {(["Glow", "Solids", "Mattes", "Metallics"] as const).map(
                      (cat) => {
                        const isSelected = config.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              const defaultColor =
                                cat === "Glow"
                                  ? "green"
                                  : cat === "Solids"
                                    ? "white"
                                    : cat === "Mattes"
                                      ? "matteBlack"
                                      : "gold";
                              updateCardConfig(char, {
                                category: cat,
                                color: defaultColor,
                                line: cat === "Glow" ? "ghn" : "envision3d",
                              });
                            }}
                            className={`py-1 text-[8px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                              isSelected
                                ? "bg-neutral-800 text-white shadow-sm"
                                : "text-neutral-500 hover:text-neutral-300"
                            }`}
                          >
                            {cat === "Glow"
                              ? "Glow"
                              : cat === "Solids"
                                ? "Solid"
                                : cat === "Mattes"
                                  ? "Matte"
                                  : "Metal"}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* CARD CONTROLS: COLOR */}
                <div className="space-y-2 mb-3.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-500 flex items-center gap-1 select-none">
                    <Flame className="h-3 w-3" /> Color Finish
                  </span>
                  <div className="flex flex-wrap gap-1.5 min-h-[24px]">
                    {(config.category === "Glow"
                      ? COLOR_OPTIONS
                      : SOLID_COLOR_OPTIONS.filter(
                          (c) => c.category === config.category
                        )
                    ).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => updateCardConfig(char, { color: c.id })}
                        className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                          config.color === c.id
                            ? "border-white scale-110 shadow-[0_0_8px_var(--shadow)]"
                            : "border-transparent hover:scale-105"
                        }`}
                        style={
                          {
                            "--shadow": c.hex,
                            backgroundColor: c.hex,
                          } as React.CSSProperties
                        }
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                {/* CARD CONTROLS: SIZE */}
                <div className="space-y-2 mb-3.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-500 flex items-center gap-1 select-none">
                    <Maximize2 className="h-3 w-3" /> Sizing
                  </span>
                  <div className="grid grid-cols-3 gap-1 bg-neutral-950 p-0.5 rounded-lg border border-neutral-800">
                    {(config.line === "ghn"
                      ? SIZE_OPTIONS
                      : SOLID_SIZE_OPTIONS
                    ).map((s) => (
                      <button
                        key={s.id}
                        onClick={() =>
                          updateCardConfig(char, { size: s.id as SizeId })
                        }
                        className={`py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                          config.size === s.id
                            ? "bg-neutral-800 text-white"
                            : "text-neutral-500 hover:text-neutral-300"
                        }`}
                      >
                        {s.name[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CARD CONTROLS: TYPEFACE */}
                <div className="space-y-2 mb-6">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-500 flex items-center gap-1 select-none">
                    <Type className="h-3 w-3" /> Typeface
                  </span>
                  <div className="grid grid-cols-2 gap-1 bg-neutral-950 p-0.5 rounded-lg border border-neutral-800">
                    {FONT_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() =>
                          updateCardConfig(char, { font: f.id as FontId })
                        }
                        className={`py-1 text-[9px] font-bold tracking-tight rounded-md transition-all cursor-pointer ${
                          config.font === f.id
                            ? "bg-neutral-800 text-white"
                            : "text-neutral-500 hover:text-neutral-300"
                        }`}
                      >
                        {f.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* CARD CTA BUTTONS */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(char)}
                  className="w-full bg-white hover:bg-neutral-200 text-black py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Add To Cart
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* REDIRECT TO BUNDLE BUILDER FOOTER */}
      <section className="max-w-4xl mx-auto mt-24">
        <div className="bg-neutral-900/30 border border-neutral-900 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-left select-none">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-lg font-extrabold uppercase text-white tracking-wide">
              Need to build an address?
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Use our Address Customizer Studio to align multiple characters
              (letters & numbers) on a single unified floating templates sheet.
              Ships complete with mounting rods, cylindrical spacers, and
              worry-free installation maps.
            </p>
          </div>
          <Link to="/">
            <button className="bg-white hover:bg-neutral-200 text-black font-extrabold text-xs uppercase tracking-widest px-6 py-4 rounded-xl flex items-center gap-2 cursor-pointer transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] shrink-0">
              Address Customizer Studio <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
