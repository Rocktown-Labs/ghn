import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  Flame,
  Maximize2,
  ShoppingCart,
  Type,
  Layers,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { ColorGrid } from "../components/color-grid";
import { characterInCart, itemHex } from "../lib/cart-presence";
import { productSummary } from "../lib/product-summary";
import type { SizeId, FontId } from "../lib/store";
import { shopCollectionHead } from "../lib/seo";
import {
  generateConfigId,
  useCart,
  SIZE_OPTIONS,
  FONTS,
  FONT_OPTIONS,
  SIZES,
  SOLID_SIZES,
  SOLID_SIZE_OPTIONS,
} from "../lib/store";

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

const ShopComponent = () => {
  const { addToCart, cart } = useCart();
  const [justAdded, setJustAdded] = React.useState<{
    char: string;
    at: number;
  } | null>(null);
  React.useEffect(() => {
    if (!justAdded) {
      return;
    }
    const timer = window.setTimeout(() => setJustAdded(null), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);
  const inCartByChar = React.useMemo(
    () =>
      new Map(
        [...numbers, ...letters].map((c) => [c, characterInCart(cart, c)])
      ),
    [cart]
  );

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
    setJustAdded({ at: Date.now(), char });

    const activeHex = itemHex(config.line, config.color);

    toast.success(`Added to cart · ${FONTS[config.font].name}`, {
      description: productSummary({ ...config, digits: char }),
      style: {
        border: `1px solid ${activeHex}40`,
      },
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24 px-6 pt-12">
      {/* HEADER SECTION */}
      <section className="max-w-7xl mx-auto text-center mb-16 select-none flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-4">
          Individual Numbers &amp; Letters
        </h1>
        <p className="text-neutral-300 max-w-xl mx-auto leading-relaxed mb-8">
          Choose one finish for all, or customize each number or letter.
        </p>

        {/* Global Finish Filter Selector */}
        <div className="flex flex-col gap-4 items-center">
          <div className="inline-flex bg-neutral-900 border border-neutral-800 p-1 rounded-xl text-[11px] font-black uppercase tracking-wider gap-1 select-none">
            {(["Glow", "Solids", "Mattes", "Metallics"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setGlobalCategory(cat);
                  // Reset custom selections to sync all cards with the new global preview filter
                  setSelections({});
                }}
                className={`py-2 px-4 rounded-lg text-center transition-all cursor-pointer ${
                  globalCategory === cat
                    ? "bg-neutral-800 text-white shadow-md border-white/5"
                    : "text-neutral-400 hover:text-neutral-300"
                }`}
              >
                {
                  (
                    {
                      Glow: "UV Glow Finish",
                      Mattes: "Matte Finish",
                      Metallics: "Metallic Silk",
                      Solids: "Basic Solids",
                    } as const
                  )[cat]
                }
              </button>
            ))}
          </div>

          {/* Character Sub-Filter Selector */}
          <div className="inline-flex bg-neutral-900 border border-neutral-800 p-1 rounded-xl text-[11px] font-black uppercase tracking-wider gap-1 select-none">
            {(["all", "numbers", "letters"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveCharFilter(filter)}
                className={`py-1.5 px-4 rounded-lg text-center transition-all cursor-pointer ${
                  activeCharFilter === filter
                    ? "bg-neutral-800 text-white shadow-md border-white/5"
                    : "text-neutral-400 hover:text-neutral-300"
                }`}
              >
                {
                  {
                    all: "Show All",
                    letters: "Letters A-Z",
                    numbers: "Numbers 0-9",
                  }[filter]
                }
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS GRID */}
      <section className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {filteredChars.map((char) => {
          const config = getCardConfig(char);
          const isLetter = /^[A-Z]$/u.test(char);

          const activeHex = itemHex(config.line, config.color);

          const activePrice =
            config.line === "ghn"
              ? SIZES[config.size].price
              : SOLID_SIZES[config.size].price;

          const inCart = inCartByChar.get(char) ?? { total: 0, variants: [] };
          const currentId = generateConfigId({
            color: config.color,
            digits: char,
            font: config.font,
            line: config.line,
            size: config.size,
            type: "individual",
          });
          const currentQty =
            inCart.variants.find((v) => v.id === currentId)?.quantity ?? 0;
          const flashing = justAdded?.char === char;

          return (
            <div
              key={char}
              data-in-cart={inCart.total > 0 || undefined}
              className={`bg-neutral-900/40 backdrop-blur-xl border rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 group hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)] ${
                inCart.total > 0
                  ? "border-emerald-400/40"
                  : "border-neutral-900 hover:border-neutral-800/80"
              } ${flashing ? "ring-2 ring-emerald-400/70" : ""}`}
            >
              <div>
                {/* Announce only right after an add, outside the link's name */}
                <span aria-live="polite" className="sr-only">
                  {flashing
                    ? `${isLetter ? "Letter" : "Number"} ${char}: ${inCart.total} in cart`
                    : ""}
                </span>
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

                  {inCart.total > 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-400 text-black text-[10px] font-black uppercase tracking-wider px-2 py-1 shadow-lg ${
                        flashing ? "animate-bounce" : ""
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                      {inCart.total} in cart
                    </span>
                  )}
                  {inCart.variants.length > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex w-fit max-w-[calc(100%-1.25rem)] flex-wrap items-center gap-1.5 rounded-xl bg-black/60 border border-white/10 px-2 py-1"
                    >
                      {inCart.variants.slice(0, 5).map((v) => (
                        <span
                          key={v.id}
                          title={`${v.label} × ${v.quantity}`}
                          className="flex items-center gap-0.5 text-[10px] font-bold text-neutral-200 font-mono"
                        >
                          <span
                            className={`h-3 w-3 rounded-full border border-white/30 ${
                              v.id === currentId
                                ? "ring-2 ring-white ring-offset-1 ring-offset-black"
                                : ""
                            }`}
                            style={{ backgroundColor: v.hex }}
                          />
                          ×{v.quantity}
                        </span>
                      ))}
                      {inCart.variants.length > 5 && (
                        <span className="text-[10px] font-bold text-neutral-300 font-mono">
                          +{inCart.variants.length - 5}
                        </span>
                      )}
                    </span>
                  )}

                  {/* Floating Number Body */}
                  <div className="relative transform hover:translate-y-[-4px] hover:translate-x-[2px] transition-transform duration-300">
                    <span
                      className="text-8xl font-black font-mono transition-all duration-500 leading-none select-none drop-shadow-[4px_8px_16px_rgba(0,0,0,0.85)] filter brightness-110"
                      style={
                        {
                          color: activeHex,
                          fontFamily: {
                            modern: "sans-serif",
                            script: "cursive",
                            serif: "serif",
                            stencil: "monospace",
                          }[config.font],
                        } as React.CSSProperties
                      }
                    >
                      {char}
                    </span>
                  </div>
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
                    <span className="text-[11px] text-neutral-400 font-bold uppercase tracking-wider block mt-0.5 select-none">
                      Floating stud mount
                    </span>
                  </div>
                  <span className="text-sm font-black text-white font-mono shrink-0">
                    ${activePrice.toFixed(2)}
                  </span>
                </div>

                {/* CARD CONTROLS: STYLE / FINISH TYPE */}
                <div className="space-y-2 mb-3.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-400 flex items-center gap-1 select-none">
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
                              const defaultColor = (
                                {
                                  Glow: "green",
                                  Mattes: "matteBlack",
                                  Metallics: "gold",
                                  Solids: "white",
                                } as const
                              )[cat];
                              updateCardConfig(char, {
                                category: cat,
                                color: defaultColor,
                                line: cat === "Glow" ? "ghn" : "envision3d",
                              });
                            }}
                            className={`py-1 text-[8px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                              isSelected
                                ? "bg-neutral-800 text-white shadow-sm"
                                : "text-neutral-400 hover:text-neutral-300"
                            }`}
                          >
                            {
                              (
                                {
                                  Glow: "Glow",
                                  Mattes: "Matte",
                                  Metallics: "Metal",
                                  Solids: "Solid",
                                } as const
                              )[cat]
                            }
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* CARD CONTROLS: COLOR */}
                <div className="space-y-2 mb-3.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-400 flex items-center gap-1 select-none">
                    <Flame className="h-3 w-3" /> Color
                  </span>
                  <ColorGrid
                    category={config.category}
                    compact
                    value={config.color}
                    inCart={inCart.variants
                      .filter((v) => v.line === config.line)
                      .map((v) => v.color)}
                    onChange={(color) => updateCardConfig(char, { color })}
                  />
                </div>

                {/* CARD CONTROLS: SIZE */}
                <div className="space-y-2 mb-3.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-400 flex items-center gap-1 select-none">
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
                        className={`py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                          config.size === s.id
                            ? "bg-neutral-800 text-white"
                            : "text-neutral-400 hover:text-neutral-300"
                        }`}
                      >
                        {s.name[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CARD CONTROLS: TYPEFACE */}
                <div className="space-y-2 mb-6">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-400 flex items-center gap-1 select-none">
                    <Type className="h-3 w-3" /> Typeface
                  </span>
                  <div className="grid grid-cols-2 gap-1 bg-neutral-950 p-0.5 rounded-lg border border-neutral-800">
                    {FONT_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() =>
                          updateCardConfig(char, { font: f.id as FontId })
                        }
                        className={`py-1 text-[11px] font-bold tracking-tight rounded-md transition-all cursor-pointer ${
                          config.font === f.id
                            ? "bg-neutral-800 text-white"
                            : "text-neutral-400 hover:text-neutral-300"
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
                  {currentQty > 0 ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      Add Another ({currentQty})
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add To Cart
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export const Route = createFileRoute("/shop/")({
  component: ShopComponent,
  head: () => shopCollectionHead(),
});
