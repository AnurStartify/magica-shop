// Display currency.
//
// EUR is the shop's base currency and the ONLY one that is ever stored: every
// price in the database, every figure in lib/shipping and every total computed
// by app/actions/checkout is EUR cents. This module is a pure presentation
// layer on top of that — it converts and formats for display and nothing else.
// Nothing here is ever written back.
//
// The BAM (KM) rate is not a market rate: Bosnia & Herzegovina runs a currency
// board pegging the mark to the euro at a fixed 1 EUR = 1.95583 KM, so the
// conversion is exact and does not need a feed.

import type { Locale } from "@/lib/i18n/dictionaries"

export const CURRENCIES = ["EUR", "BAM"] as const
export type CurrencyCode = (typeof CURRENCIES)[number]

export type CurrencyDef = {
  code: CurrencyCode
  /** What the selector shows: "€" / "KM". */
  short: string
  /** English name, for the selector's second line. */
  name: string
  /** Minor units per major unit of the BASE currency (EUR). */
  rateFromEur: number
  /** "before" → €12.00 · "after" → 12,00 KM */
  symbolPosition: "before" | "after"
}

export const CURRENCY_DEFS: Record<CurrencyCode, CurrencyDef> = {
  EUR: { code: "EUR", short: "€", name: "Euro", rateFromEur: 1, symbolPosition: "before" },
  BAM: {
    code: "BAM",
    short: "KM",
    name: "Konvertibilna marka",
    rateFromEur: 1.95583,
    symbolPosition: "after",
  },
}

export const DEFAULT_CURRENCY: CurrencyCode = "BAM"

export function isCurrencyCode(v: string | undefined | null): v is CurrencyCode {
  return !!v && (CURRENCIES as readonly string[]).includes(v)
}

/**
 * EUR cents -> minor units of the target currency, as a whole number.
 *
 * Converting once, here, is what keeps a breakdown honest: callers that show a
 * subtotal, a delivery fee and a total convert each line through this function
 * and then add the RESULTS (see `formatSum`), so what is printed always adds up
 * on screen. Converting a pre-summed euro total independently could disagree
 * with its own lines by one fening.
 */
export function toMinor(eurCents: number, currency: CurrencyCode): number {
  if (currency === "EUR") return Math.round(eurCents)
  return Math.round(eurCents * CURRENCY_DEFS[currency].rateFromEur)
}

// The BCP-47 tag each locale FORMATS with, which is not the tag it is written
// in. Chrome ships no number data for `bs`: `Intl.NumberFormat("bs-BA")` falls
// back to the root locale there and prints "1,234.50", while Node formats the
// same call correctly as "1.234,50" — so a price rendered on the server and
// rehydrated in the browser disagreed with itself. `hr-HR` carries the identical
// conventions (dot for thousands, comma for decimals) and is present in both,
// so it is what Bosnian formats through.
const NUMBER_LOCALE: Record<Locale, string> = { bs: "hr-HR", en: "en-IE" }

function numberFormat(locale: Locale) {
  // The currency symbol is placed by CURRENCY_DEFS rather than by Intl, so KM
  // always reads "1.234,50 KM" and EUR always "€1,234.50".
  return new Intl.NumberFormat(NUMBER_LOCALE[locale] ?? "en-IE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** Format an already-converted amount in the target currency's minor units. */
export function formatMinor(minor: number, currency: CurrencyCode, locale: Locale = "en"): string {
  const def = CURRENCY_DEFS[currency]
  const body = numberFormat(locale).format(minor / 100)
  return def.symbolPosition === "before" ? `${def.short}${body}` : `${body} ${def.short}`
}

/** The everyday call: EUR cents in, a display string out. */
export function formatMoney(
  eurCents: number,
  currency: CurrencyCode = "EUR",
  locale: Locale = "en",
): string {
  return formatMinor(toMinor(eurCents, currency), currency, locale)
}

/**
 * Sum of several EUR-cent amounts, converted line by line before adding, so the
 * printed total is exactly the sum of the printed lines. Negative parts are
 * allowed (a discount).
 */
export function formatSum(
  eurCentsParts: number[],
  currency: CurrencyCode = "EUR",
  locale: Locale = "en",
): string {
  const minor = eurCentsParts.reduce((n, c) => n + toMinor(c, currency), 0)
  return formatMinor(minor, currency, locale)
}
