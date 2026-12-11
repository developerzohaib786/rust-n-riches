import { isSaleActive, SALE } from "@/lib/sale";

// "Build your own bundle": one piece from every category earns this discount.
export const BUNDLE_PERCENT = 12;
// A bundle needs at least this many different products (any categories, no upper limit).
export const BUNDLE_MIN_ITEMS = 3;

/** Pieces needed for the discount, given how many products can be chosen from. */
export function bundleMinFor(productCount: number) {
  return Math.max(1, Math.min(BUNDLE_MIN_ITEMS, productCount));
}

export interface BundleLineInfo {
  bundleId?: string | null;
  productId: string;
  bundleMin?: number | null;
  quantity: number;
  packSize?: number | null;
  price: number;
  unavailable?: boolean;
}

/**
 * Subtotal of the cart lines that form a valid bundle: at least bundleMin pieces, each a
 * different product bought once, from any categories.
 * Client-side preview only: the server re-checks against the database.
 */
export function completeBundleSubtotal(lines: BundleLineInfo[]) {
  const groups = new Map<string, BundleLineInfo[]>();
  for (const line of lines) {
    if (!line.bundleId) continue;
    groups.set(line.bundleId, [...(groups.get(line.bundleId) ?? []), line]);
  }
  let subtotal = 0;
  for (const group of Array.from(groups.values())) {
    const min = group[0].bundleMin ?? 0;
    const products = new Set(group.map((l) => l.productId));
    const valid =
      min > 0 &&
      group.length >= min &&
      products.size === group.length &&
      group.every((l) => l.quantity === 1 && !l.packSize && !l.unavailable);
    if (valid) subtotal += group.reduce((sum, l) => sum + l.price, 0);
  }
  return subtotal;
}

export interface DiscountBreakdown {
  total: number;
  bundle: number; // bundle discount applied
  sale: number; // sale discount applied
}

/**
 * Discounts never stack: bundle pieces get the better of the bundle and sale percentages,
 * every other piece gets the sale percentage when a sale is running.
 */
export function calculateDiscount(subtotal: number, bundleSubtotal: number, now = new Date()): DiscountBreakdown {
  const salePercent = isSaleActive(now) ? SALE.percent : 0;
  const otherSubtotal = subtotal - bundleSubtotal;
  const otherSale = Math.round((otherSubtotal * salePercent) / 100);

  const bundleDiscount = Math.round((bundleSubtotal * Math.max(BUNDLE_PERCENT, salePercent)) / 100);
  const bundleIsBetter = BUNDLE_PERCENT >= salePercent;

  return {
    total: otherSale + bundleDiscount,
    bundle: bundleIsBetter ? bundleDiscount : 0,
    sale: otherSale + (bundleIsBetter ? 0 : bundleDiscount),
  };
}

// 12.12 event: the bundle popup is shown on the homepage until the end of 12 Dec 2026 (Pakistan time).
export const DOUBLE_TWELVE = {
  start: new Date("2026-12-01T00:00:00+05:00"),
  end: new Date("2026-12-13T00:00:00+05:00"), // exclusive
};

export function isDoubleTwelveActive(now = new Date()) {
  return now >= DOUBLE_TWELVE.start && now < DOUBLE_TWELVE.end;
}
