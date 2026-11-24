// cart: small TypeScript pricing helpers used as the PortPilot JS/TS demo source project.

/** Price of one cart line in cents. Throws RangeError for negative quantities. */
export function lineTotal(qty: number, unitCents: number): number {
  if (!Number.isInteger(qty) || qty < 0) {
    throw new RangeError(`invalid quantity: ${qty}`);
  }
  return qty * unitCents;
}

/** Apply a coupon code to a total in cents. Unknown codes throw an Error. */
export function applyCoupon(totalCents: number, code: string): number {
  const normalized = code.trim().toUpperCase();
  if (normalized === "") return totalCents;
  if (normalized === "TENOFF") return Math.max(0, totalCents - 1000);
  if (normalized === "HALF") return Math.round(totalCents / 2);
  throw new Error(`unknown coupon: ${normalized}`);
}

/** Format cents as a price string like "$12.50". */
export function formatPrice(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** Total of all lines after a coupon, formatted. Depends on lineTotal, applyCoupon, formatPrice. */
export function checkoutSummary(lines: number[][], code: string): string {
  const subtotal = lines.reduce((sum, [qty, unit]) => sum + lineTotal(qty, unit), 0);
  return formatPrice(applyCoupon(subtotal, code));
}
