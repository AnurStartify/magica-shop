"use server"

import { db } from "@/lib/db"
import { products, promoCodes, orders, orderItems } from "@/lib/db/schema"
import { inArray, eq, and, sql } from "drizzle-orm"
import { calcShippingCents, getRegion, type RegionId } from "@/lib/shipping"

// Hard cap on quantity for any single product in an order.
const MAX_QTY_PER_PRODUCT = 20
// Hard cap on total items across the whole order.
const MAX_TOTAL_ITEMS = 100

type CartLineInput = { productId: number; quantity: number }

export type PromoResult =
  | { ok: true; code: string; percentOff: number }
  | { ok: false; error: string }

export async function validatePromoCode(rawCode: string): Promise<PromoResult> {
  const code = rawCode.trim().toUpperCase()
  if (!code) return { ok: false, error: "Enter a code." }

  const [promo] = await db
    .select()
    .from(promoCodes)
    .where(and(eq(promoCodes.code, code), eq(promoCodes.active, true)))
    .limit(1)

  if (!promo) return { ok: false, error: "That code isn't valid." }
  return { ok: true, code: promo.code, percentOff: promo.percentOff }
}

export type PlaceOrderInput = {
  items: CartLineInput[]
  customerName: string
  customerEmail: string
  region: string
  address: string
  city: string
  postalCode: string
  country: string
  promoCode?: string
}

export type PlaceOrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: string }

function generateOrderNumber() {
  const n = Math.floor(100000 + Math.random() * 900000)
  return `MRW-${n}`
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  // --- Validate shape ---
  if (!input.items?.length) return { ok: false, error: "Your bag is empty." }
  if (!input.customerName?.trim()) return { ok: false, error: "Name is required." }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.customerEmail?.trim() ?? ""))
    return { ok: false, error: "A valid email is required." }
  if (!getRegion(input.region)) return { ok: false, error: "Choose a delivery region." }

  const region = input.region as RegionId

  // --- Validate quantities server-side (never trust the client) ---
  const cleanItems = new Map<number, number>()
  for (const line of input.items) {
    const id = Number(line.productId)
    const qty = Number(line.quantity)
    if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "Invalid product in cart." }
    if (!Number.isInteger(qty) || qty <= 0) return { ok: false, error: "Invalid quantity." }
    cleanItems.set(id, (cleanItems.get(id) ?? 0) + qty)
  }

  let totalUnits = 0
  for (const qty of cleanItems.values()) {
    if (qty > MAX_QTY_PER_PRODUCT)
      return { ok: false, error: `Limit ${MAX_QTY_PER_PRODUCT} per item.` }
    totalUnits += qty
  }
  if (totalUnits > MAX_TOTAL_ITEMS) return { ok: false, error: "Order too large." }

  // --- Fetch authoritative prices + stock from DB ---
  const ids = [...cleanItems.keys()]
  const rows = await db.select().from(products).where(inArray(products.id, ids))
  if (rows.length !== ids.length) return { ok: false, error: "A product is no longer available." }

  // --- Recompute totals from server-side prices, check stock ---
  let subtotalCents = 0
  const lineRecords: {
    productId: number
    productName: string
    unitPriceCents: number
    quantity: number
  }[] = []

  for (const product of rows) {
    const qty = cleanItems.get(product.id)!
    if (product.stock < qty)
      return { ok: false, error: `Only ${product.stock} of "${product.name}" left in stock.` }
    subtotalCents += product.priceCents * qty
    lineRecords.push({
      productId: product.id,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: qty,
    })
  }

  // Delivery is charged on the product subtotal (promo does NOT change the threshold).
  const shippingCents = calcShippingCents(region, subtotalCents)

  // --- Promo (re-validated server-side) — discounts the DELIVERY fee, not the goods ---
  let discountCents = 0
  let appliedCode: string | null = null
  if (input.promoCode?.trim()) {
    const promo = await validatePromoCode(input.promoCode)
    if (promo.ok) {
      // % off delivery. If delivery is already free, there's nothing to discount.
      discountCents = Math.round((shippingCents * promo.percentOff) / 100)
      appliedCode = promo.code
    }
  }

  const totalCents = subtotalCents + shippingCents - discountCents

  // --- Persist order + items, decrement stock guarded by availability ---
  const orderNumber = generateOrderNumber()
  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerName: input.customerName.trim(),
      customerEmail: input.customerEmail.trim(),
      region,
      address: input.address.trim(),
      city: input.city.trim(),
      postalCode: input.postalCode.trim(),
      country: input.country.trim(),
      subtotalCents,
      shippingCents,
      discountCents,
      promoCode: appliedCode,
      totalCents,
      status: "processing",
    })
    .returning()

  await db.insert(orderItems).values(
    lineRecords.map((l) => ({
      orderId: order.id,
      productId: l.productId,
      productName: l.productName,
      unitPriceCents: l.unitPriceCents,
      quantity: l.quantity,
    })),
  )

  // Decrement stock, clamped at zero.
  for (const l of lineRecords) {
    await db
      .update(products)
      .set({ stock: sql`GREATEST(${products.stock} - ${l.quantity}, 0)` })
      .where(eq(products.id, l.productId))
  }

  return { ok: true, orderNumber }
}
