import * as React from "react";
import { z } from "zod";

// ==========================================
// 1. Core Constants & Product Configurations
// ==========================================

// 1.1 Fluorescent Glowing Line (GHN)
export const HEX_COLORS = {
  blue: "#7AC0E9",
  green: "#A1FFAC",
  orange: "#FF9D5B",
  pink: "#F17B8F",
  yellow: "#F8FF80",
} as const;

export type ColorId = keyof typeof HEX_COLORS;

export const COLOR_OPTIONS = [
  {
    emissiveIntensity: 2.2,
    hex: HEX_COLORS.green,
    id: "green",
    name: "Fluorescent Green",
  },
  {
    emissiveIntensity: 2,
    hex: HEX_COLORS.yellow,
    id: "yellow",
    name: "Fluorescent Yellow",
  },
  {
    emissiveIntensity: 2.5,
    hex: HEX_COLORS.pink,
    id: "pink",
    name: "Fluorescent Pink",
  },
  {
    emissiveIntensity: 2.2,
    hex: HEX_COLORS.blue,
    id: "blue",
    name: "Fluorescent Blue",
  },
  {
    emissiveIntensity: 2.4,
    hex: HEX_COLORS.orange,
    id: "orange",
    name: "Fluorescent Orange",
  },
] as const;

export const SIZES = {
  large: {
    dimensions: '6" × 4" × 1"',
    id: "large",
    name: "Large",
    price: 19.99,
  },
  medium: {
    dimensions: '4" × 3" × 1"',
    id: "medium",
    name: "Medium",
    price: 14.99,
  },
  small: {
    dimensions: '2" × 3" × 1"',
    id: "small",
    name: "Small",
    price: 9.99,
  },
} as const;

export type SizeId = keyof typeof SIZES;
export const SIZE_OPTIONS = Object.values(SIZES);

// 1.2 Envision3D (Solid non-fluorescent colors using official Bambu Lab PLA Basic, Matte, and Metallic)
export const SOLID_HEX_COLORS = {
  // Basic Solids (PLA Basic)
  white: "#F3F4F6", // Jade White
  black: "#1F2937", // Charcoal Black
  red: "#EF4444", // Cyber Red
  green: "#10B981", // Bambu Green
  blue: "#3B82F6", // Ocean Blue
  orange: "#F97316", // Sunset Orange
  yellow: "#EAB308", // Sunlight Yellow

  // Matte Finishes (PLA Matte)
  matteBlack: "#111827", // Matte Black
  matteWhite: "#FAFAFA", // Matte White
  matteGray: "#6B7280", // Matte Slate Gray
  matteTan: "#C2A675", // Matte Desert Tan

  // Metallics (PLA Silk / Metal)
  gold: "#D4AF37", // Metallic Gold
  silver: "#C0C0C0", // Metallic Silver
  bronze: "#CD7F32", // Metallic Bronze
} as const;

export type SolidColorId = keyof typeof SOLID_HEX_COLORS;

export const SOLID_COLOR_OPTIONS = [
  // Category 1: PLA Basic Solids
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.white,
    id: "white",
    name: "Jade White",
  },
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.black,
    id: "black",
    name: "Charcoal Black",
  },
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.red,
    id: "red",
    name: "Cyber Red",
  },
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.green,
    id: "green",
    name: "Bambu Green",
  },
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.blue,
    id: "blue",
    name: "Ocean Blue",
  },
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.orange,
    id: "orange",
    name: "Sunset Orange",
  },
  {
    category: "Solids",
    hex: SOLID_HEX_COLORS.yellow,
    id: "yellow",
    name: "Sunlight Yellow",
  },

  // Category 2: PLA Matte Finishes
  {
    category: "Mattes",
    hex: SOLID_HEX_COLORS.matteBlack,
    id: "matteBlack",
    name: "Matte Black",
  },
  {
    category: "Mattes",
    hex: SOLID_HEX_COLORS.matteWhite,
    id: "matteWhite",
    name: "Matte White",
  },
  {
    category: "Mattes",
    hex: SOLID_HEX_COLORS.matteGray,
    id: "matteGray",
    name: "Matte Slate Gray",
  },
  {
    category: "Mattes",
    hex: SOLID_HEX_COLORS.matteTan,
    id: "matteTan",
    name: "Matte Desert Tan",
  },

  // Category 3: PLA Silk Metallics
  {
    category: "Metallics",
    hex: SOLID_HEX_COLORS.gold,
    id: "gold",
    name: "Metallic Gold",
  },
  {
    category: "Metallics",
    hex: SOLID_HEX_COLORS.silver,
    id: "silver",
    name: "Metallic Silver",
  },
  {
    category: "Metallics",
    hex: SOLID_HEX_COLORS.bronze,
    id: "bronze",
    name: "Metallic Bronze",
  },
] as const;

// Envision3D pricing (more affordable standard filament)
export const SOLID_SIZES = {
  large: {
    dimensions: '6" × 4" × 1"',
    id: "large",
    name: "Large",
    price: 15.99,
  },
  medium: {
    dimensions: '4" × 3" × 1"',
    id: "medium",
    name: "Medium",
    price: 11.99,
  },
  small: {
    dimensions: '2" × 3" × 1"',
    id: "small",
    name: "Small",
    price: 7.99,
  },
} as const;

export const SOLID_SIZE_OPTIONS = Object.values(SOLID_SIZES);

// 1.3 Typographical Fonts
export const FONTS = {
  modern: {
    desc: "Clean, geometric, minimal",
    file: "/fonts/Inter_Regular.json",
    id: "modern",
    name: "Modern Sans",
  },
  script: {
    desc: "Artistic, cursive, custom-feel",
    file: "/fonts/gentilis_regular.typeface.json",
    id: "script",
    name: "Elegant Script",
  },
  serif: {
    desc: "Refined, traditional, timeless",
    file: "/fonts/optimer_regular.typeface.json",
    id: "serif",
    name: "Classic Serif",
  },
  stencil: {
    desc: "Industrial, raw, striking",
    file: "/fonts/helvetiker_bold.typeface.json",
    id: "stencil",
    name: "Bold Stencil",
  },
} as const;

export type FontId = keyof typeof FONTS;
export const FONT_OPTIONS = Object.values(FONTS);

// ==========================================
// 2. Types & Zod Schemas
// ==========================================

export const CustomPrintConfigSchema = z.object({
  color: z.string(),
  digits: z
    .string()
    .min(1, { message: "Must specify at least one number." })
    .max(5, { message: "Bundles support up to 5 numbers max." })
    .regex(/^[0-9A-Za-z]+$/, {
      message: "Only letters and numbers are supported for custom printing.",
    }),
  font: z.enum(["modern", "serif", "stencil", "script"]),
  line: z.enum(["ghn", "envision3d"]).default("ghn"),
  price: z.number().positive(),
  size: z.enum(["small", "medium", "large"]),
  type: z.enum(["individual", "bundle"]),
});

export type CustomPrintConfig = z.infer<typeof CustomPrintConfigSchema>;

export const CartItemSchema = z.object({
  config: CustomPrintConfigSchema,
  id: z.string(),
  quantity: z.number().int().min(1).max(50),
});

export type CartItem = z.infer<typeof CartItemSchema>;

// ==========================================
// 3. Context & Provider Setup
// ==========================================

export interface CartContextType {
  cart: CartItem[];
  isLoaded: boolean;
  addToCart: (
    config: Omit<CustomPrintConfig, "price" | "line"> & {
      line?: "ghn" | "envision3d";
    },
    quantity: number
  ) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = React.createContext<CartContextType | undefined>(undefined);

// Generate a deterministic ID based on all customization parameters
export function generateConfigId(
  config: Omit<CustomPrintConfig, "price" | "line"> & {
    line?: "ghn" | "envision3d";
  }
): string {
  const parts = [
    config.line || "ghn",
    config.type,
    config.digits.trim().toUpperCase(),
    config.color,
    config.size,
    config.font,
  ];
  return parts.join("-");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = React.useState(false);

  // 1. Initial Load: Read from LocalStorage once mounted (prevents SSR Hydration Mismatch)
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("ghn-cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        const validated = z.array(CartItemSchema).safeParse(parsed);
        if (validated.success) {
          setCart(validated.data);
        } else {
          console.warn(
            "Corrupted cart detected in localStorage, resetting cart",
            validated.error
          );
          localStorage.removeItem("ghn-cart");
        }
      }
    } catch (error) {
      console.error("Failed to read cart from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. State Synchronization: Write to LocalStorage on modifications
  React.useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem("ghn-cart", JSON.stringify(cart));
      } catch (error) {
        console.error("Failed to save cart to localStorage", error);
      }
    }
  }, [cart, isLoaded]);

  // 3. Actions
  const addToCart = React.useCallback(
    (
      configWithoutPrice: Omit<CustomPrintConfig, "price" | "line"> & {
        line?: "ghn" | "envision3d";
      },
      quantity = 1
    ) => {
      // Calculate unit price dynamically based on brand line, size, and character count
      const line = configWithoutPrice.line || "ghn";
      const isSolid = line === "envision3d";
      const basePrice = isSolid
        ? SOLID_SIZES[configWithoutPrice.size].price
        : SIZES[configWithoutPrice.size].price;
      const unitPrice = basePrice * configWithoutPrice.digits.length;

      const fullConfig: CustomPrintConfig = {
        ...configWithoutPrice,
        line,
        price: unitPrice,
      };

      const itemId = generateConfigId(configWithoutPrice);

      setCart((prevCart) => {
        const existingIdx = prevCart.findIndex((item) => item.id === itemId);

        if (existingIdx !== -1) {
          const updated = [...prevCart];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: Math.min(updated[existingIdx].quantity + quantity, 50),
          };
          return updated;
        }

        return [...prevCart, { config: fullConfig, id: itemId, quantity }];
      });
    },
    []
  );

  const removeFromCart = React.useCallback((itemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  }, []);

  const updateQuantity = React.useCallback(
    (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
        return;
      }
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.id === itemId
            ? { ...item, quantity: Math.min(quantity, 50) }
            : item
        )
      );
    },
    []
  );

  const clearCart = React.useCallback(() => {
    setCart([]);
  }, []);

  const getTotalItems = React.useCallback(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const getTotalPrice = React.useCallback(
    () =>
      cart.reduce(
        (total, item) => total + item.config.price * item.quantity,
        0
      ),
    [cart]
  );

  const value = React.useMemo(
    () => ({
      addToCart,
      cart,
      clearCart,
      getTotalItems,
      getTotalPrice,
      isLoaded,
      removeFromCart,
      updateQuantity,
    }),
    [
      cart,
      isLoaded,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalItems,
      getTotalPrice,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = React.useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
