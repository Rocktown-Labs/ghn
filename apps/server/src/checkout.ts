import { z } from "zod";

const cents = {
  envision3d: { large: 1599, medium: 1199, small: 799 },
  ghn: { large: 1999, medium: 1499, small: 999 },
};
const colors = {
  envision3d: [
    "white",
    "black",
    "red",
    "green",
    "blue",
    "orange",
    "yellow",
    "matteBlack",
    "matteWhite",
    "matteGray",
    "matteTan",
    "gold",
    "silver",
    "bronze",
  ],
  ghn: ["green", "yellow", "pink", "blue", "orange"],
};
const config = z
  .object({
    color: z.string(),
    digits: z.string().regex(/^[A-Z0-9]{1,5}$/u),
    font: z.enum(["modern", "serif", "stencil", "script"]),
    line: z.enum(["ghn", "envision3d"]),
    size: z.enum(["small", "medium", "large"]),
    type: z.enum(["individual", "bundle"]),
  })
  .refine(
    (v) =>
      colors[v.line].includes(v.color) &&
      (v.type === "bundle" || v.digits.length === 1)
  )
  .transform((v) => ({
    ...v,
    price: (cents[v.line][v.size] * v.digits.length) / 100,
  }));
const address = z.object({
  city: z.string().trim().min(1).max(80),
  country: z.literal("US"),
  name: z.string().trim().min(1).max(100),
  state: z
    .string()
    .trim()
    .regex(/^[a-z]{2}$/iu),
  street1: z.string().trim().min(3).max(150),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/u),
});
export const checkout = z.object({
  cart: z
    .array(z.object({ config, quantity: z.number().int().min(1).max(50) }))
    .min(1)
    .max(40),
  email: z.string().email().max(254),
  shippingAddress: z
    .string()
    .max(500)
    .refine((v) => {
      try {
        return address.safeParse(JSON.parse(v)).success;
      } catch {
        return false;
      }
    }),
});
export const totals = (cart: z.infer<typeof checkout>["cart"]) => {
  const subtotal = cart.reduce(
    (sum, item) => sum + Math.round(item.config.price * 100) * item.quantity,
    0
  );
  const shipping = subtotal >= 5000 ? 0 : 699;
  return { shipping, total: subtotal + shipping };
};
