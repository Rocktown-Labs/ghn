import { describe, expect, it } from "bun:test";

import { characterInCart } from "../lib/cart-presence";
import type { CartItem } from "../lib/store";
import { generateConfigId } from "../lib/store";

const line = (
  digits: string,
  color: string,
  quantity: number,
  extra: Partial<CartItem["config"]> = {}
): CartItem => {
  const config = {
    color,
    digits,
    font: "modern" as const,
    line: "ghn" as const,
    price: 14.99,
    size: "medium" as const,
    type: "individual" as const,
    ...extra,
  };
  return { config, id: generateConfigId(config), quantity };
};

describe("characterInCart", () => {
  it("is empty when the character is not in the cart", () => {
    expect(characterInCart([line("1", "green", 2)], "7")).toEqual({
      total: 0,
      variants: [],
    });
  });

  it("keeps each color as its own variant and sums quantities", () => {
    const cart = [
      line("7", "green", 2),
      line("7", "gold", 1, { line: "envision3d" }),
      line("7", "blue", 3),
    ];
    const result = characterInCart(cart, "7");
    expect(result.total).toBe(6);
    expect(result.variants.map((v) => [v.line, v.color, v.quantity])).toEqual([
      ["ghn", "green", 2],
      ["envision3d", "gold", 1],
      ["ghn", "blue", 3],
    ]);
  });

  it("ignores bundles that contain the character and matches letters in any case", () => {
    const cart = [
      line("A7", "green", 1, { type: "bundle" }),
      line("a", "pink", 1),
    ];
    expect(characterInCart(cart, "7").total).toBe(0);
    expect(characterInCart(cart, "A").total).toBe(1);
  });
});
