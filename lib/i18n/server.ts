import "server-only"
import { cookies } from "next/headers"

import { PREF_COOKIES, readPreferences, type Preferences } from "@/lib/preferences"
import { translate, type MessageKey } from "@/lib/i18n/dictionaries"
import { formatMoney, formatSum } from "@/lib/currency"
import { getRegion, type RegionId } from "@/lib/shipping"

/**
 * The visitor's language, currency and delivery region, for server components.
 *
 * Reading cookies opts the route into dynamic rendering — which is what a shop
 * whose prices, language and delivery quote are all per-visitor needs anyway.
 * The storefront pages already declare `dynamic = "force-dynamic"` because
 * stock is edited live in the back office.
 */
export async function getPreferences(): Promise<Preferences> {
  const store = await cookies()
  return readPreferences({
    locale: store.get(PREF_COOKIES.locale)?.value,
    currency: store.get(PREF_COOKIES.currency)?.value,
    region: store.get(PREF_COOKIES.region)?.value,
  })
}

/**
 * Everything a server component needs to render copy and money in the
 * visitor's language and currency, resolved in one await.
 */
export async function getShopContext() {
  const prefs = await getPreferences()
  const region = getRegion(prefs.regionId)!
  return {
    ...prefs,
    region,
    /** Translate a key, filling `{placeholders}`. */
    t: (key: MessageKey, vars?: Record<string, string | number>) =>
      translate(prefs.locale, key, vars),
    /** EUR cents -> a display string in the selected currency. */
    money: (eurCents: number) => formatMoney(eurCents, prefs.currency, prefs.locale),
    /** Several EUR-cent amounts, converted line by line then added. */
    moneySum: (parts: number[]) => formatSum(parts, prefs.currency, prefs.locale),
    /** Localised name for a delivery region. */
    regionName: (id: RegionId) => translate(prefs.locale, `region.${id}.label` as MessageKey),
  }
}
