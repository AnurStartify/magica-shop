// The three shop-wide preferences — language, display currency and delivery
// region — and the cookie contract they share.
//
// They are cookies rather than localStorage-only because all three change what
// the SERVER renders: the language of every heading, the currency a price is
// printed in, and the delivery figures quoted on a page. Reading them in the
// root layout means the first paint is already correct, with no flash of the
// default and no hydration mismatch. The client mirrors each write back into
// the cookie, so the next navigation renders the same thing.
//
// None of this touches the database: prices are stored in EUR cents and orders
// are still placed in EUR cents (see app/actions/checkout.ts).

import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/dictionaries"
import { DEFAULT_CURRENCY, isCurrencyCode, type CurrencyCode } from "@/lib/currency"
import { DEFAULT_REGION_ID, isRegionId, type RegionId } from "@/lib/shipping"

export const PREF_COOKIES = {
  locale: "pbt-locale",
  currency: "pbt-currency",
  region: "pbt-region",
} as const

/** A year — a shop preference should outlive the session that set it. */
export const PREF_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

export type Preferences = {
  locale: Locale
  currency: CurrencyCode
  regionId: RegionId
}

export const DEFAULT_PREFERENCES: Preferences = {
  locale: DEFAULT_LOCALE,
  currency: DEFAULT_CURRENCY,
  regionId: DEFAULT_REGION_ID,
}

/** Coerce whatever is in the cookies into a valid, complete preference set. */
export function readPreferences(raw: {
  locale?: string
  currency?: string
  region?: string
}): Preferences {
  return {
    locale: isLocale(raw.locale) ? raw.locale : DEFAULT_PREFERENCES.locale,
    currency: isCurrencyCode(raw.currency) ? raw.currency : DEFAULT_PREFERENCES.currency,
    regionId: isRegionId(raw.region) ? raw.region : DEFAULT_PREFERENCES.regionId,
  }
}

/** Client-side cookie write. No-op on the server. */
export function writePrefCookie(name: string, value: string) {
  if (typeof document === "undefined") return
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${PREF_COOKIE_MAX_AGE}; samesite=lax`
}
