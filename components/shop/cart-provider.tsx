"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"

import { addToCartRevealDelay } from "@/lib/motion"

export type CartItem = {
  productId: number
  slug: string
  name: string
  priceCents: number
  imageUrl: string
  quantity: number
}

/**
 * Per-line cap.
 *
 * The bag used to cap each line at the product's exact stock, which meant the
 * quantity was in the client bundle, in the RSC payload and in the visitor's
 * own localStorage — against the client's rule that customers never see it.
 * A flat, generous cap keeps the stepper sane, and availability is still
 * enforced where it actually matters: app/actions/checkout.ts re-reads stock
 * from the database and re-prices the order server-side before anything is
 * written.
 */
export const MAX_QUANTITY_PER_LINE = 10

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotalCents: number
  isOpen: boolean
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void
  removeItem: (productId: number) => void
  setQuantity: (productId: number, quantity: number) => void
  clear: () => void
  openCart: () => void
  closeCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = "mirawell-cart"

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      // `stock` is stripped on read: bags saved by an earlier build still carry
      // it, and it must not survive into a payload the customer can read.
      if (raw)
        setItems(
          (JSON.parse(raw) as (CartItem & { stock?: number })[]).map(({ stock: _stock, ...i }) => i),
        )
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, hydrated])

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId)
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, MAX_QUANTITY_PER_LINE)
        return prev.map((i) => (i.productId === item.productId ? { ...i, quantity: nextQty } : i))
      }
      return [...prev, { ...item, quantity: Math.min(quantity, MAX_QUANTITY_PER_LINE) }]
    })

    // Presentation only — what goes in the bag is decided above and lands on
    // this tick, so the count in the header and bottom nav updates immediately.
    // The drawer is a full-screen sheet on a phone, so it waits for the
    // add-to-bag flight to reach the bag first; with reduced motion there is no
    // flight and the delay is zero, i.e. the original behaviour.
    const delay = addToCartRevealDelay()
    if (delay === 0) setIsOpen(true)
    else window.setTimeout(() => setIsOpen(true), delay)
  }, [])

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.productId !== productId) return [i]
        const q = Math.max(0, Math.min(quantity, MAX_QUANTITY_PER_LINE))
        return q === 0 ? [] : [{ ...i, quantity: q }]
      }),
    )
  }, [])

  const clear = useCallback(() => setItems([]), [])
  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const count = items.reduce((n, i) => n + i.quantity, 0)
  const subtotalCents = items.reduce((n, i) => n + i.priceCents * i.quantity, 0)

  return (
    <CartContext.Provider
      value={{ items, count, subtotalCents, isOpen, addItem, removeItem, setQuantity, clear, openCart, closeCart }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}
