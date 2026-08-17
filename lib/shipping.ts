// Europe-focused shipping regions. Costs are in cents (EUR).
// Each region has a flat delivery cost and a free-delivery threshold.
// NOTE: region ids are stable and stored on orders — never rename existing ids.

export type RegionId = "domestic" | "eu-near" | "eu" | "world"

export type ShippingRegion = {
  id: RegionId
  label: string
  short: string
  description: string
  flag: string
  shippingCents: number
  freeThresholdCents: number
  countries: string[]
}

export const SHIPPING_REGIONS: ShippingRegion[] = [
  {
    id: "domestic",
    label: "Germany",
    short: "DE",
    description: "Standard delivery within Germany",
    flag: "🇩🇪",
    shippingCents: 395,
    freeThresholdCents: 5000,
    countries: ["Germany"],
  },
  {
    id: "eu-near",
    label: "Neighbouring countries",
    short: "EU·near",
    description: "Austria, Belgium, France, Netherlands, Poland & more",
    flag: "🇪🇺",
    shippingCents: 595,
    freeThresholdCents: 7000,
    countries: ["Austria", "Belgium", "France", "Luxembourg", "Netherlands", "Poland", "Czechia", "Denmark"],
  },
  {
    id: "eu",
    label: "European Union",
    short: "EU",
    description: "Tracked delivery across the wider EU",
    flag: "🇪🇺",
    shippingCents: 795,
    freeThresholdCents: 9000,
    countries: ["Finland", "Ireland", "Italy", "Portugal", "Spain", "Sweden", "Greece", "Croatia"],
  },
  {
    id: "world",
    label: "Rest of World",
    short: "World",
    description: "International delivery worldwide",
    flag: "🌍",
    shippingCents: 1995,
    freeThresholdCents: 15000,
    countries: ["United Kingdom", "United States", "Canada", "Australia", "Japan", "Other"],
  },
]

export const DEFAULT_REGION_ID: RegionId = "domestic"

export function getRegion(id: string): ShippingRegion | undefined {
  return SHIPPING_REGIONS.find((r) => r.id === id)
}

export function calcShippingCents(regionId: string, subtotalCents: number): number {
  const region = getRegion(regionId)
  if (!region) return 0
  if (subtotalCents >= region.freeThresholdCents) return 0
  return region.shippingCents
}

// How many cents remain before delivery becomes free for this region.
// Returns 0 once the threshold is met (delivery already free).
export function amountToFreeCents(regionId: string, subtotalCents: number): number {
  const region = getRegion(regionId)
  if (!region) return 0
  return Math.max(0, region.freeThresholdCents - subtotalCents)
}

// Progress toward free delivery as a 0–1 fraction, clamped.
export function freeDeliveryProgress(regionId: string, subtotalCents: number): number {
  const region = getRegion(regionId)
  if (!region || region.freeThresholdCents <= 0) return 1
  return Math.max(0, Math.min(1, subtotalCents / region.freeThresholdCents))
}
