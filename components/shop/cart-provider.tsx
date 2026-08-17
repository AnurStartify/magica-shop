"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"

export type CartItem = {
  productId: number
  slug: string
  name: string
  priceCents: number
  imageUrl: string
  quantity: number
  stock: number
}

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
      if (raw) setItems(JSON.parse(raw))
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
        const nextQty = Math.min(existing.quantity + quantity, item.stock)
        return prev.map((i) => (i.productId === item.productId ? { ...i, quantity: nextQty, stock: item.stock } : i))
      }
      return [...prev, { ...item, quantity: Math.min(quantity, item.stock) }]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.productId !== productId) return [i]
        const q = Math.max(0, Math.min(quantity, i.stock))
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
