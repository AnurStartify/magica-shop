"use client"

import { createContext, useContext, useCallback, useMemo, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { SHIPPING_REGIONS, getRegion, type RegionId, type ShippingRegion } from "@/lib/shipping"
import { PREF_COOKIES, writePrefCookie } from "@/lib/preferences"
import { usePreferences } from "./preferences-provider"
import type { MessageKey } from "@/lib/i18n/dictionaries"

type RegionContextValue = {
  regionId: RegionId
  region: ShippingRegion
  regions: ShippingRegion[]
  setRegionId: (id: RegionId) => void
}

const RegionContext = createContext<RegionContextValue | null>(null)

/**
 * The delivery region, seeded from the cookie the server already rendered with.
 *
 * Previously this hydrated from localStorage on mount, which meant the header
 * quoted "…" until React had run and then snapped to the real region. The
 * cookie is read in the root layout, so the first paint is already correct —
 * and because delivery pricing is quoted on server-rendered pages, the server
 * and the client now agree on which region that is.
 */
export function RegionProvider({
  initialRegionId,
  children,
}: {
  initialRegionId: RegionId
  children: ReactNode
}) {
  const [regionId, setRegionIdState] = useState<RegionId>(initialRegionId)
  const router = useRouter()

  // See the note in PreferencesProvider: delivery figures are quoted on
  // server-rendered pages too (the home delivery band, the footer's "from"
  // price), so the server tree has to be re-rendered with the new cookie or
  // half the page keeps quoting the old region.
  const setRegionId = useCallback(
    (id: RegionId) => {
      setRegionIdState(id)
      writePrefCookie(PREF_COOKIES.region, id)
      router.refresh()
    },
    [router],
  )

  const region = getRegion(regionId) ?? SHIPPING_REGIONS[0]

  const value = useMemo(
    () => ({ regionId, region, regions: SHIPPING_REGIONS, setRegionId }),
    [regionId, region, setRegionId],
  )

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
}

export function useRegion() {
  const ctx = useContext(RegionContext)
  if (!ctx) throw new Error("useRegion must be used within RegionProvider")
  return ctx
}

/**
 * Region copy in the visitor's language. The English names in lib/shipping stay
 * the canonical, order-facing ones (the back office reads those); these are the
 * storefront-facing translations of the same rows — one source of region data,
 * two presentations of it.
 */
export function useRegionCopy() {
  const { t } = usePreferences()
  return {
    name: (id: RegionId) => t(`region.${id}.label` as MessageKey),
    description: (id: RegionId) => t(`region.${id}.description` as MessageKey),
    eta: (id: RegionId) => t(`region.${id}.eta` as MessageKey),
  }
}
