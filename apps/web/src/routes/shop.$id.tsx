import {
  useLocation,
  useParams,
  createFileRoute,
  Link,
} from "@tanstack/react-router";
import {
  Layers,
  Maximize2,
  Type,
  Check,
  ShoppingCart,
  Flame,
  ArrowLeft,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { ColorGrid } from "../components/color-grid";
import ThreeNumberCustomizer from "../components/three-number-customizer";
import { productSummary } from "../lib/product-summary";
import type {
  CartItem,
  ColorId,
  SizeId,
  FontId,
  SolidColorId,
} from "../lib/store";
import {
  useCart,
  generateConfigId,
  COLOR_OPTIONS,
  SIZE_OPTIONS,
  FONTS,
  FONT_OPTIONS,
  HEX_COLORS,
  SIZES,
  CustomPrintConfigSchema,
  SOLID_COLOR_OPTIONS,
  SOLID_HEX_COLORS,
  SOLID_SIZES,
  SOLID_SIZE_OPTIONS,
} from "../lib/store";

const cartQuantityFor = (
  cart: CartItem[],
  config: {
    color: string;
    digits: string;
    font: FontId;
    line: "ghn" | "envision3d";
    size: SizeId;
  }
) => {
  const id = generateConfigId({ ...config, type: "individual" });
  return cart.find((item) => item.id === id)?.quantity ?? 0;
};

const AddIcon = ({ added }: { added: boolean }) =>
  added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />;

const addLabel = (added: boolean, total: number) =>
  added ? "Added to cart" : `Add To Cart • $${total.toFixed(2)}`;

const ProductDetailComponent = () => {
  const { id } = useParams({ from: "/shop/$id" });
  const { addToCart, cart } = useCart();
  const [justAdded, setJustAdded] = React.useState(false);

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

  const search = useLocation({ select: (location) => location.searchStr });
  const params = new URLSearchParams(search);
  const color = params.get("color");
  const solid = params.get("line") === "envision3d";
  const initialSolid =
    SOLID_COLOR_OPTIONS.find((option) => option.id === color) ??
    SOLID_COLOR_OPTIONS[0];
  const initialGlow =
    COLOR_OPTIONS.find((option) => option.id === color) ?? COLOR_OPTIONS[0];
  const [activeCategory, setActiveCategory] = React.useState<
    "Glow" | "Solids" | "Mattes" | "Metallics"
  >(solid ? initialSolid.category : "Glow");
  const [activeColor, setActiveColor] = React.useState<string>(
    solid ? initialSolid.id : initialGlow.id
  );
  const [activeSize, setActiveSize] = React.useState<SizeId>(
    SIZE_OPTIONS.find((option) => option.id === params.get("size"))?.id ??
      "medium"
  );
  const [activeFont, setActiveFont] = React.useState<FontId>(
    FONT_OPTIONS.find((option) => option.id === params.get("font"))?.id ??
      "modern"
  );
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

  const inCartQuantity = cartQuantityFor(cart, {
    color: activeColor,
    digits: displayChar,
    font: activeFont,
    line,
    size: activeSize,
  });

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

    addToCart(itemConfig, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
    toast.success(`Added ${quantity} × ${FONTS[activeFont].name}`, {
      description: productSummary({
        color: activeColor,
        digits: displayChar,
        line,
        size: activeSize,
      }),
      style: {
        border: `1px solid ${activeHex}40`,
      },
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24 px-6 pt-6">
      <div className="max-w-[1232px] mx-auto space-y-5">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm text-neutral-300 hover:text-white"
        >
          <ArrowLeft className="size-4" /> All numbers and letters
        </Link>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-5 items-start">
          {" "}
          <div className="border-b border-white/10 pb-5 lg:col-start-8 lg:col-span-5 lg:row-start-1">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
              House {isLetter ? "letter" : "number"} {displayChar}
            </h1>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-semibold">
                ${sizePrice.toFixed(2)}
              </span>
              <span className="text-neutral-400 text-sm">per character</span>
            </div>
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:col-span-7 lg:sticky lg:top-32 space-y-4">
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
                  Loading preview…
                </span>
              </div>
            )}

            <p className="text-sm text-neutral-400">
              3D preview · Drag to rotate or select a view. Actual color and
              glow may vary.
            </p>
            <div className="border-t border-white/10 pt-5">
              <h2 className="text-lg font-semibold">
                How the floating mount works
              </h2>
              <p className="mt-2 max-w-prose text-sm leading-6 text-neutral-300">
                Two pins behind the {isLetter ? "letter" : "number"} hold it
                away from the wall. Select Side to see the gap that creates the
                shadow.
              </p>
            </div>
          </div>
          <div className="min-w-0 lg:col-start-8 lg:row-start-2 lg:col-span-5 space-y-6">
            {/* FINISH STYLE SELECTOR */}
            <div className="space-y-2.5">
              <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Layers className="h-3.5 w-3.5" />
                Finish
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 select-none">
                {(["Glow", "Solids", "Mattes", "Metallics"] as const).map(
                  (cat) => (
                    <button
                      aria-pressed={activeCategory === cat}
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryChange(cat)}
                      className={`py-2 px-1 rounded-lg text-center font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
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
            </div>

            {/* COLOR PICKER */}
            <div className="space-y-3">
              <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Flame className="h-3.5 w-3.5" />
                Color
              </div>

              <ColorGrid
                category={activeCategory}
                value={activeColor}
                onChange={setActiveColor}
              />
            </div>

            {/* SIZE PICKER */}
            <div className="space-y-2.5">
              <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Maximize2 className="h-3.5 w-3.5" />
                Planned height
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(isSolid ? SOLID_SIZE_OPTIONS : SIZE_OPTIONS).map((s) => {
                  const isSelected = activeSize === s.id;
                  return (
                    <button
                      aria-pressed={isSelected}
                      key={s.id}
                      onClick={() => setActiveSize(s.id as SizeId)}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-neutral-800 text-white border-white shadow-[0_0_12px_rgba(255,255,255,0.05)]"
                          : "bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                      }`}
                    >
                      <span className="text-xs font-extrabold tracking-widest uppercase block mb-1">
                        {s.name}
                      </span>
                      <span className="text-xs font-semibold block mb-1.5 font-mono">
                        {s.dimensions.split(" × ")[0]} tall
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
              <div className="text-xs uppercase font-extrabold tracking-widest text-neutral-400 flex items-center gap-1.5 select-none">
                <Type className="h-3.5 w-3.5" />
                Typeface
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map((f) => {
                  const isSelected = activeFont === f.id;
                  return (
                    <button
                      aria-pressed={isSelected}
                      key={f.id}
                      onClick={() => setActiveFont(f.id as FontId)}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-neutral-800 text-white border-white shadow-[0_0_12px_rgba(255,255,255,0.05)]"
                          : "bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-300"
                      }`}
                    >
                      <span className="text-xs font-extrabold block mb-0.5">
                        {f.name}
                      </span>
                      <span className="text-xs font-bold text-neutral-400 tracking-wider">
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
                  <span className="text-xs font-extrabold uppercase text-neutral-400 tracking-widest block mb-1 select-none">
                    Quantity
                  </span>
                  <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 w-max">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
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
                      aria-label="Increase quantity"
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
                  <span className="text-xs font-extrabold uppercase text-neutral-400 tracking-widest block mb-1 select-none">
                    Subtotal
                  </span>
                  <span className="text-2xl font-black tracking-tight">
                    ${(sizePrice * quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="w-full bg-white hover:bg-neutral-200 text-black py-4 px-6 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
              >
                <AddIcon added={justAdded} />
                {addLabel(justAdded, sizePrice * quantity)}
              </button>
              {inCartQuantity > 0 && (
                <p className="text-center text-xs text-neutral-400">
                  In your cart: {inCartQuantity} of this exact style. Other
                  colors are separate line items.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Route = createFileRoute("/shop/$id")({
  component: ProductDetailComponent,
});
