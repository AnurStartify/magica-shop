"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { PREF_COOKIES, writePrefCookie, type Preferences } from "@/lib/preferences"
import { translate, type Locale, type MessageKey } from "@/lib/i18n/dictionaries"
import { formatMoney, formatSum, type CurrencyCode } from "@/lib/currency"

type PreferencesContextValue = {
  locale: Locale
  currency: CurrencyCode
  setLocale: (l: Locale) => void
  setCurrency: (c: CurrencyCode) => void
  /** Translate a key, filling `{placeholders}`. */
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  /** EUR cents -> a display string in the selected currency. */
  money: (eurCents: number) => string
  /**
   * Several EUR-cent amounts, converted line by line and then added, so a
   * printed breakdown always adds up to its printed total. See lib/currency.
   */
  moneySum: (parts: number[]) => string
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

/**
 * Language + display currency, seeded from the cookies the server already read.
 *
 * There is no hydration dance here: `initial` comes from the same cookie the
 * server rendered with, so the first client render matches the HTML exactly.
 * Changing a preference re-renders the tree immediately and writes the cookie
 * so the next server render agrees.
 */
export function PreferencesProvider({
  initial,
  children,
}: {
  initial: Pick<Preferences, "locale" | "currency">
  children: ReactNode
}) {
  const [locale, setLocaleState] = useState<Locale>(initial.locale)
  const [currency, setCurrencyState] = useState<CurrencyCode>(initial.currency)
  const router = useRouter()

  /**
   * `router.refresh()` is what makes the switch actually work.
   *
   * Changing a preference updated the client context, so every client component
   * re-rendered — but the storefront's copy and prices are largely SERVER
   * rendered through `getShopContext()`, and those strings were fixed until the
   * next navigation. Switching to English on the home page changed the bag and
   * the region rows and left the headline, the section titles and the footer in
   * Bosnian: the language switcher looked broken on the page a visitor is most
   * likely to use it on.
   *
   * The cookie is written first, so the refresh re-renders the server tree with
   * the new preference already in place. The local state change keeps the
   * client half instant, so nothing waits on the round trip.
   */
  const setLocale = useCallback(
    (l: Locale) => {
      setLocaleState(l)
      writePrefCookie(PREF_COOKIES.locale, l)
      if (typeof document !== "undefined") document.documentElement.lang = l
      router.refresh()
    },
    [router],
  )

  const setCurrency = useCallback(
    (c: CurrencyCode) => {
      setCurrencyState(c)
      writePrefCookie(PREF_COOKIES.currency, c)
      router.refresh()
    },
    [router],
  )

  const value = useMemo<PreferencesContextValue>(
    () => ({
      locale,
      currency,
      setLocale,
      setCurrency,
      t: (key, vars) => translate(locale, key, vars),
      money: (eurCents) => formatMoney(eurCents, currency, locale),
      moneySum: (parts) => formatSum(parts, currency, locale),
    }),
    [locale, currency, setLocale, setCurrency],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error("usePreferences must be used within PreferencesProvider")
  return ctx
}

/** Sugar for the common case — `const t = useT()`. */
export function useT() {
  return usePreferences().t
}

/** Sugar for prices — `const { money } = useMoney()`. */
export function useMoney() {
  const { money, moneySum, currency } = usePreferences()
  return { money, moneySum, currency }
}
