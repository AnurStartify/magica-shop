"use client"

import { useMemo, useState } from "react"
import { Search, SlidersHorizontal, Check } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ProductCard } from "./product-card"
import { cn } from "@/lib/utils"
import type { Product } from "@/lib/db/schema"

type SortKey = "featured" | "price-asc" | "price-desc" | "name"

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  name: "Alphabetical",
}

export function Catalog({ products, collections }: { products: Product[]; collections: string[] }) {
  const [query, setQuery] = useState("")
  const [collection, setCollection] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>("featured")

  const filtered = useMemo(() => {
    let list = products
    if (collection) list = list.filter((p) => p.collection === collection)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
    }
    const sorted = [...list]
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.priceCents - b.priceCents)
        break
      case "price-desc":
        sorted.sort((a, b) => b.priceCents - a.priceCents)
        break
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured))
    }
    return sorted
  }, [products, collection, query, sort])

  return (
    <div>
      {/* Search + controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search MAGICA…"
            className="h-11 pl-9"
            aria-label="Search products"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile filter sheet */}
          <Sheet>
            <SheetTrigger
              render={
                <Button variant="outline" size="lg" className="flex-1 sm:hidden">
                  <SlidersHorizontal className="size-4" />
                  {collection ?? "All"}
                </Button>
              }
            />
            <SheetContent side="bottom" className="rounded-t-2xl">
              <SheetHeader>
                <SheetTitle className="font-serif text-2xl">Collections</SheetTitle>
              </SheetHeader>
              <div className="grid gap-1 px-4 pb-8">
                <FilterRow label="All pieces" active={collection === null} onClick={() => setCollection(null)} />
                {collections.map((c) => (
                  <FilterRow key={c} label={c} active={collection === c} onClick={() => setCollection(c)} />
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="h-11 w-full sm:w-52" aria-label="Sort products">
              <SelectValue>{(value: SortKey) => SORT_LABELS[value]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {SORT_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 flex gap-8">
        {/* Desktop sidebar filter */}
        <aside className="hidden w-48 shrink-0 sm:block">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Collections</h2>
          <div className="mt-3 grid gap-1">
            <FilterRow label="All pieces" active={collection === null} onClick={() => setCollection(null)} />
            {collections.map((c) => (
              <FilterRow key={c} label={c} active={collection === c} onClick={() => setCollection(c)} />
            ))}
          </div>
        </aside>

        <div className="flex-1">
          <p className="mb-4 text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </p>
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
              Nothing matches your search yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterRow({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
        active
          ? "bg-secondary font-medium text-foreground ring-1 ring-accent/40"
          : "text-muted-foreground hover:bg-secondary/60",
      )}
    >
      {label}
      {active && <Check className="size-4 text-accent-foreground" />}
    </button>
  )
}
