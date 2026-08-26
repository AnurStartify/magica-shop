"use server"

import { after } from "next/server"

import { db } from "@/lib/db"
import { products, promoCodes, orders, orderItems } from "@/lib/db/schema"
import { inArray, eq, and, sql } from "drizzle-orm"
import { calcShippingCents, getRegion, type RegionId } from "@/lib/shipping"
import { sendOrderNotification } from "@/lib/order-notification"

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
    // Availability, never the number: the exact quantity is internal, so the
    // customer is told what to do rather than how much is on the shelf.
    if (product.stock < qty)
      return {
        ok: false,
        error: `"${product.name}" is no longer available in that quantity. Please reduce it and try again.`,
      }
    subtotalCents += product.priceCents * qty
    lineRecords.push({
      productId: product.id,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: qty,
    })
  }

  // --- Promo (re-validated server-side) — % off the product subtotal ---
  let discountCents = 0
  let appliedCode: string | null = null
  if (input.promoCode?.trim()) {
    const promo = await validatePromoCode(input.promoCode)
    if (promo.ok) {
      discountCents = Math.round((subtotalCents * promo.percentOff) / 100)
      appliedCode = promo.code
    }
  }

  // Delivery is charged on the discounted subtotal, mirroring the checkout form
  // so the total quoted to the customer is always the total actually charged.
  const discountedSubtotal = subtotalCents - discountCents
  const shippingCents = calcShippingCents(region, discountedSubtotal)

  const totalCents = discountedSubtotal + shippingCents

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

  // --- Notify the office / warehouse -------------------------------------
  //
  // The client's requirement: "Once the order passed on website im supposed to
  // get the order to my email and so I give it to warehouse."
  //
  // THE ORDER IS ALREADY COMMITTED BY THIS POINT, and that is the whole design.
  // The rows are written, the stock is decremented, the customer is owed their
  // goods — so nothing about sending an email may be able to undo, delay or
  // fail any of it. Three layers make that true:
  //
  //   1. `after()` runs the callback once the response has been sent. The
  //      customer sees their confirmation at the same speed as before, whether
  //      the provider answers in 200ms or times out.
  //   2. The callback catches everything. `sendOrderNotification` is already
  //      written not to throw, and this is the belt to its braces.
  //   3. The `after()` CALL ITSELF is wrapped, so a runtime that does not
  //      provide it cannot take the order down with it. A missing notification
  //      is an operational annoyance; a lost paid order is not.
  //
  // A skipped send (no provider configured yet — we are still waiting on the
  // client's address) is logged at info, not error: it is a supported state.
  try {
    after(async () => {
      try {
        const result = await sendOrderNotification(order, lineRecords)
        if (result.status === "failed") {
          console.error(
            `[order-email] ${orderNumber} NOT delivered: ${result.error}. ` +
              `The order is safe in the database and visible at /admin/orders/${order.id}.`,
          )
        } else if (result.status === "sent") {
          console.info(`[order-email] ${orderNumber} sent (${result.id})`)
        }
      } catch (error) {
        console.error(`[order-email] ${orderNumber} threw unexpectedly:`, error)
      }
    })
  } catch (error) {
    console.error(`[order-email] could not schedule notification for ${orderNumber}:`, error)
  }

  return { ok: true, orderNumber }
}
