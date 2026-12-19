import { productSummary } from "./product-summary";
import type { CartItem, ColorId, SolidColorId } from "./store";
import { HEX_COLORS, SOLID_HEX_COLORS } from "./store";

export interface CartVariant {
  id: string;
  color: string;
  line: string;
  hex: string;
  label: string;
  quantity: number;
}

export interface CharacterInCart {
  total: number;
  variants: CartVariant[];
}

export const itemHex = (line: string | undefined, color: string) =>
  line === "envision3d"
    ? SOLID_HEX_COLORS[color as SolidColorId] || SOLID_HEX_COLORS.white
    : HEX_COLORS[color as ColorId] || HEX_COLORS.green;

/**
 * Every single-character cart line for one character. Each finish, size and
 * typeface is its own cart line, so a "7" in green and a "7" in gold show up
 * as two variants with their own quantities.
 */
export const characterInCart = (
  cart: CartItem[],
  char: string
): CharacterInCart => {
  const target = char.toUpperCase();
  const variants = cart
    .filter(
      (item) =>
        item.config.type === "individual" &&
        item.config.digits.toUpperCase() === target
    )
    .map((item) => ({
      color: item.config.color,
      hex: itemHex(item.config.line, item.config.color),
      id: item.id,
      label: productSummary(item.config),
      line: item.config.line ?? "ghn",
      quantity: item.quantity,
    }));
  return {
    total: variants.reduce((sum, v) => sum + v.quantity, 0),
    variants,
  };
};
