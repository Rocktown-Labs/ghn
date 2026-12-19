// Dollar equivalents of the cent-based rules in apps/server/src/checkout.ts (5000 / 499).
export const SHIPPING_THRESHOLD = 50;
export const SHIPPING_FLAT_RATE = 4.99;

export const getFreeShippingRemaining = (total: number): number | null => {
  const remaining = SHIPPING_THRESHOLD - total;
  return remaining > 0 ? remaining : null;
};
