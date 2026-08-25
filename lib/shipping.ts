// Delivery regions. Costs are held in EUR cents — EUR is the shop's base
// currency and the only one the database ever stores (see lib/currency.ts for
// the display/conversion layer that renders these as KM).
//
// Each region has a flat delivery cost, a free-delivery threshold and an
// estimated transit time.
//
// NOTE: region ids are stable and are written onto orders — never rename an
// existing id. Ids that are no longer offered live on in LEGACY_REGION_LABELS
// so historic orders still read correctly in the back office.

export type RegionId = "ba" | "rs" | "hr" | "me" | "europe" | "international"

export type ShippingRegion = {
  id: RegionId
  /** Canonical English name — used by the back office and stored-order display. */
  label: string
  /** Two-letter badge, as in the concept deck ("BA", "HR", …). */
  code: string
  /** One line of English detail — the storefront translates via lib/i18n. */
  description: string
  /** Estimated transit, English. Translated for the storefront. */
  eta: string
  shippingCents: number
  freeThresholdCents: number
}

export const SHIPPING_REGIONS: ShippingRegion[] = [
  {
    id: "ba",
    label: "Bosnia & Herzegovina",
    code: "BA",
    description: "Courier delivery nationwide",
    eta: "2–4 working days",
    shippingCents: 500,
    freeThresholdCents: 12000,
  },
  {
    id: "rs",
    label: "Serbia",
    code: "RS",
    description: "Tracked delivery, customs handled",
    eta: "3–5 working days",
    shippingCents: 800,
    freeThresholdCents: 15000,
  },
  {
    id: "hr",
    label: "Croatia",
    code: "HR",
    description: "Tracked delivery, customs handled",
    eta: "3–5 working days",
    shippingCents: 800,
    freeThresholdCents: 15000,
  },
  {
    id: "me",
    label: "Montenegro",
    code: "ME",
    description: "Tracked delivery, customs handled",
    eta: "3–5 working days",
    shippingCents: 700,
    freeThresholdCents: 15000,
  },
  {
    id: "europe",
    label: "Rest of Europe",
    code: "EU",
    description: "Tracked delivery across Europe",
    eta: "4–7 working days",
    shippingCents: 1200,
    freeThresholdCents: 20000,
  },
  {
    id: "international",
    label: "International",
    code: "INT",
    description: "Worldwide delivery, duties may apply",
    eta: "7–14 working days",
    shippingCents: 2400,
    freeThresholdCents: 30000,
  },
]

export const DEFAULT_REGION_ID: RegionId = "ba"

/**
 * Region ids that were offered in an earlier version of the shop. They can no
 * longer be selected, but orders placed against them are still in the database,
 * so the back office and the order confirmation resolve their names from here.
 */
const LEGACY_REGION_LABELS: Record<string, string> = {
  domestic: "Germany",
  "eu-near": "Neighbouring countries",
  eu: "European Union",
  world: "Rest of World",
}

export function getRegion(id: string): ShippingRegion | undefined {
  return SHIPPING_REGIONS.find((r) => r.id === id)
}

export function isRegionId(id: string | undefined | null): id is RegionId {
  return !!id && SHIPPING_REGIONS.some((r) => r.id === id)
}

/** Display name for any region id ever stored on an order, current or retired. */
export function regionLabel(id: string): string {
  return getRegion(id)?.label ?? LEGACY_REGION_LABELS[id] ?? id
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

/** Cheapest delivery on offer — the "delivery from …" figure quoted up front. */
export function cheapestShippingCents(): number {
  return Math.min(...SHIPPING_REGIONS.map((r) => r.shippingCents))
}
