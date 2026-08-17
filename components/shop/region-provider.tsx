"use client"

import { createContext, useContext, useEffect, useState, useCallback, useMemo, type ReactNode } from "react"
import {
  SHIPPING_REGIONS,
  DEFAULT_REGION_ID,
  getRegion,
  type RegionId,
  type ShippingRegion,
} from "@/lib/shipping"

type RegionContextValue = {
  regionId: RegionId
  region: ShippingRegion
  regions: ShippingRegion[]
  setRegionId: (id: RegionId) => void
  hydrated: boolean
}

const RegionContext = createContext<RegionContextValue | null>(null)
const STORAGE_KEY = "magica-region"

export function RegionProvider({ children }: { children: ReactNode }) {
  const [regionId, setRegionIdState] = useState<RegionId>(DEFAULT_REGION_ID)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw && getRegion(raw)) setRegionIdState(raw as RegionId)
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  const setRegionId = useCallback((id: RegionId) => {
    setRegionIdState(id)
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {
      // ignore write failures
    }
  }, [])

  const region = getRegion(regionId) ?? SHIPPING_REGIONS[0]

  const value = useMemo(
    () => ({ regionId, region, regions: SHIPPING_REGIONS, setRegionId, hydrated }),
    [regionId, region, setRegionId, hydrated],
  )

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
}

export function useRegion() {
  const ctx = useContext(RegionContext)
  if (!ctx) throw new Error("useRegion must be used within RegionProvider")
  return ctx
}
