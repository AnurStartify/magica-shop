// Base-currency formatting.
//
// EUR is what the database stores and what an order is placed in, so this is
// the formatter for anything that must show the BASE figure regardless of what
// the visitor has selected — the back office, and order records.
//
// Storefront prices do not use this: they go through lib/currency (via
// `useMoney()` on the client, `getShopContext()` on the server) so they follow
// the currency selector.

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100)
}

/** Alias kept for the back office, which always reports in the base currency. */
export const formatEur = formatPrice

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `MW-${stamp}-${rand}`
}
