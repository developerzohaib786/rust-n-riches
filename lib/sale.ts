// Blessed Friday sale: flat 20% off everything, 27 Nov 2026 00:00 to the end of
// 30 Nov 2026 (Pakistan time). Shared by the server (which decides the price charged)
// and the client (which only previews it).
export const SALE = {
  name: "Blessed Friday Sale",
  percent: 20,
  start: new Date("2026-11-27T00:00:00+05:00"),
  end: new Date("2026-12-01T00:00:00+05:00"), // exclusive
};

export function isSaleActive(now = new Date()) {
  return now >= SALE.start && now < SALE.end;
}

/** Discount (in rupees, rounded) for a product subtotal; 0 when the sale is not running. */
export function saleDiscount(subtotal: number, now = new Date()) {
  return isSaleActive(now) ? Math.round((subtotal * SALE.percent) / 100) : 0;
}
