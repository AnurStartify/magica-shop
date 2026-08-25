"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Search, SlidersHorizontal, ArrowUpDown, Check, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ProductCard } from "./product-card"
import { useMoney, useT } from "./preferences-provider"
import { swapFade } from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  applyFilters,
  buildPriceBands,
  sortProducts,
  SORT_KEYS,
  type CatalogFilters,
  type PriceBand,
  type SortKey,
} from "@/lib/catalog-filters"
import type { PublicProduct } from "@/lib/products"
import type { MessageKey } from "@/lib/i18n/dictionaries"
import {
  brandForCollection,
  getBrand,
  getBrands,
  groupCollectionsByBrand,
  isMultiBrand,
} from "@/lib/brands"

export function Catalog({
  products,
  collections,
  initialCollection,
  initialBrand,
}: {
  products: PublicProduct[]
  collections: string[]
  initialCollection?: string
  initialBrand?: string
}) {
  const [query, setQuery] = useState("")
  // Only honour the incoming collection if it actually exists in the catalogue,
  // so a stale or hand-edited URL can never filter the grid down to nothing.
  const [collection, setCollection] = useState<string | null>(
    initialCollection && collections.includes(initialCollection) ? initialCollection : null,
  )
  const [brand, setBrand] = useState<string | null>(getBrand(initialBrand)?.id ?? null)
  const [band, setBand] = useState<string | null>(null)
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState<SortKey>("featured")
  const [filterOpen, setFilterOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)

  const t = useT()
  const { money } = useMoney()

  // Collection -> brand id. Passed as a plain function so lib/catalog-filters
  // stays pure and knows nothing about the brand config.
  const brandOf = (c: string) => brandForCollection(c)?.id
  const multiBrand = isMultiBrand()

  // Band labels are built here, not in lib/catalog-filters: the band knows its
  // cut points in EUR cents, the UI knows the language and the currency.
  const bandLabel = (b: PriceBand) =>
    b.kind === "under"
      ? t("shop.band.under", { amount: money(b.to!) })
      : b.kind === "over"
        ? t("shop.band.over", { amount: money(b.from!) })
        : t("shop.band.between", { from: money(b.from!), to: money(b.to!) })

  const bands = useMemo(() => buildPriceBands(products), [products])
  const filters: CatalogFilters = { query, brand, collection, band, inStock }

  const filtered = useMemo(
    () =>
      sortProducts(
        applyFilters(
          products,
          { query, brand, collection, band, inStock },
          bands,
          undefined,
          brandOf,
        ),
        sort,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- brandOf reads static config
    [products, bands, query, brand, collection, band, inStock, sort],
  )

  // Faceted counts: for each option, how many products would remain if it were
  // the choice for its own group, with every other active filter still applied.
  const countFor = {
    brand: (id: string) =>
      applyFilters(products, filters, bands, "brand", brandOf).filter(
        (p) => brandOf(p.collection) === id,
      ).length,
    collection: (name: string) =>
      applyFilters(products, filters, bands, "collection", brandOf).filter(
        (p) => p.collection === name,
      ).length,
    band: (id: string) => {
      const b = bands.find((x) => x.id === id)
      return b
        ? applyFilters(products, filters, bands, "band", brandOf).filter((p) => b.test(p.priceCents))
            .length
        : 0
    },
    inStock: () =>
      applyFilters(products, filters, bands, "inStock", brandOf).filter((p) => p.inStock).length,
  }

  // Filtering and sorting swap the grid contents in place. Cards keep their
  // keys (and their loaded images), and the column they live in is eased back
  // in, so pieces fade through the change instead of blinking in and out.
  const resultsRef = useRef<HTMLDivElement>(null)
  const settled = useRef(false)
  const resultSignature = [query, collection ?? "", band ?? "", inStock, sort].join("|")
  useEffect(() => {
    // Skip the very first pass: the page has its own entrance, and re-running
    // it here would double up on load.
    if (!settled.current) {
      settled.current = true
      return
    }
    swapFade(resultsRef.current)
  }, [resultSignature])

  const activeCount = (brand ? 1 : 0) + (collection ? 1 : 0) + (band ? 1 : 0) + (inStock ? 1 : 0)
  const activeBand = bands.find((b) => b.id === band)
  const activeBrand = getBrand(brand)

  function clearAll() {
    setBrand(null)
    setCollection(null)
    setBand(null)
    setInStock(false)
  }

  const panel = (
    <FilterPanel
      collections={collections}
      bands={bands}
      t={t}
      bandLabel={bandLabel}
      multiBrand={multiBrand}
      brand={brand}
      collection={collection}
      band={band}
      inStock={inStock}
      countFor={countFor}
      onBrand={setBrand}
      onCollection={setCollection}
      onBand={setBand}
      onInStock={setInStock}
    />
  )

  return (
    <div>
      {/* ----------------------------------------------------- Search + controls */}
      {/* One row on a phone, not three. Search, filter and sort stacked
          full-width spent ~300px of a 812px screen before the first product;
          the two sheets are recognisable enough as icons with the active-filter
          count riding the sliders. */}
      <div className="sticky top-[var(--header-h)] z-30 flex items-center gap-2 border-b border-border/70 bg-background/95 px-5 py-2.5 backdrop-blur-md md:px-8 lg:static lg:border-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:backdrop-blur-none">
        {/* At lg the field stops spanning the whole 1152px container: a search
            input a metre wide is not a premium control, it is an unstyled one.
            It sits over the filter rail instead, reading as that column's head. */}
        <div className="relative min-w-0 flex-1 lg:w-56 lg:flex-none">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("shop.search")}
            className="h-12 w-full scroll-mt-32 rounded-full border-transparent bg-secondary/45 pl-10 text-base transition-colors focus-visible:border-ring focus-visible:bg-card"
            aria-label={t("shop.searchAria")}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label={t("shop.clearSearch")}
              className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Filter + Sort — phones and tablets. The sidebar takes over at lg, and
            sort returns as a select in the results header from md, so the
            768–1023 band is never left without one. */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  aria-label={t("shop.filter")}
                  className="relative size-12 shrink-0 justify-center rounded-full p-0"
                >
                  <SlidersHorizontal className="size-[1.15rem]" />
                  {activeCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground tabular-nums">
                      {activeCount}
                    </span>
                  )}
                </Button>
              }
            />
            <BottomSheet title={t("shop.filter")}>
              <div className="px-5">{panel}</div>
              <SheetFooterBar>
                <Button
                  variant="ghost"
                  className="h-12 flex-1 rounded-full"
                  onClick={clearAll}
                  disabled={activeCount === 0}
                >
                  {t("shop.clearAll")}
                </Button>
                <Button className="h-12 flex-[1.4] rounded-full" onClick={() => setFilterOpen(false)}>
                  {t("shop.show", {
                    count: filtered.length,
                    pieces: t(filtered.length === 1 ? "common.piece" : "common.pieces"),
                  })}
                </Button>
              </SheetFooterBar>
            </BottomSheet>
          </Sheet>

          <Sheet open={sortOpen} onOpenChange={setSortOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  aria-label={t("shop.sortBy")}
                  className="size-12 shrink-0 justify-center rounded-full p-0 md:hidden"
                >
                  <ArrowUpDown className="size-[1.15rem]" />
                </Button>
              }
            />
            <BottomSheet title={t("shop.sortBy")}>
              <div className="grid gap-1 px-5">
                {SORT_KEYS.map((key) => (
                  <OptionRow
                    key={key}
                    label={t(("sort." + key) as MessageKey)}
                    active={sort === key}
                    onClick={() => {
                      setSort(key)
                      setSortOpen(false)
                    }}
                  />
                ))}
              </div>
              <div className="h-[max(1rem,env(safe-area-inset-bottom))]" />
            </BottomSheet>
          </Sheet>
        </div>
      </div>

      {/* ---------------------------------------------------------- Active chips */}
      {activeCount > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 px-5 md:px-8 lg:mt-4 lg:px-0">
          {activeBrand && <Chip label={activeBrand.name} onRemove={() => setBrand(null)} />}
          {collection && (
            <Chip label={collection} onRemove={() => setCollection(null)} />
          )}
          {activeBand && <Chip label={bandLabel(activeBand)} onRemove={() => setBand(null)} />}
          {inStock && <Chip label={t("shop.inStock")} onRemove={() => setInStock(false)} />}
          <button
            onClick={clearAll}
            className="ml-0.5 h-9 rounded-full px-2 text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
          >
            {t("shop.clearAll")}
          </button>
        </div>
      )}

      <div className="mt-4 px-5 md:px-8 lg:mt-6 lg:flex lg:gap-10 lg:px-0">
        {/* Desktop sidebar — lg and up only, never on phone or tablet. */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{t("shop.filter")}</h2>
            {activeCount > 0 && (
              <button
                onClick={clearAll}
                className="text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                {t("shop.clearAll")}
              </button>
            )}
          </div>
          <div className="mt-4">{panel}</div>
        </aside>

        <div ref={resultsRef} className="min-w-0 flex-1">
          <div className="hidden items-baseline justify-between gap-4 md:flex">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">{filtered.length}</span>{" "}
              {t(filtered.length === 1 ? "common.piece" : "common.pieces")}
            </p>
            {/* Sort lives in the sidebar column on desktop. */}
            <div>
              <label className="sr-only" htmlFor="sort-desktop">
                {t("shop.sortAria")}
              </label>
              <select
                id="sort-desktop"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-10 rounded-full border border-border bg-card px-5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {SORT_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t(("sort." + key) as MessageKey)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
              <p className="font-serif text-xl">{t("shop.empty.title")}</p>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
                {t("shop.empty.body")}
              </p>
              <Button
                variant="outline"
                className="mt-5 h-11 rounded-full"
                onClick={() => {
                  clearAll()
                  setQuery("")
                }}
              >
                {t("shop.clearEverything")}
              </Button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:mt-5 xl:grid-cols-4">
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 2} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */

/** Filter groups, shared verbatim by the mobile sheet and the desktop sidebar. */
function FilterPanel({
  collections,
  bands,
  t,
  bandLabel,
  multiBrand,
  brand,
  collection,
  band,
  inStock,
  countFor,
  onBrand,
  onCollection,
  onBand,
  onInStock,
}: {
  collections: string[]
  bands: PriceBand[]
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  bandLabel: (b: PriceBand) => string
  multiBrand: boolean
  brand: string | null
  collection: string | null
  band: string | null
  inStock: boolean
  countFor: {
    brand: (id: string) => number
    collection: (name: string) => number
    band: (id: string) => number
    inStock: () => number
  }
  onBrand: (v: string | null) => void
  onCollection: (v: string | null) => void
  onBand: (v: string | null) => void
  onInStock: (v: boolean) => void
}) {
  // While the company has one live brand this renders exactly as it always has:
  // no brand group, no brand sub-headings, one flat list of collections. Both
  // appear on the day a second brand goes live, which is the whole reason the
  // axis is built now rather than later.
  const groups = groupCollectionsByBrand(collections)

  return (
    <div className="grid gap-6">
      {multiBrand && (
        <FilterGroup label={t("shop.brand")}>
          <OptionRow
            label={t("shop.allBrands")}
            active={brand === null}
            onClick={() => onBrand(null)}
          />
          {getBrands().map((b) => (
            <OptionRow
              key={b.id}
              label={b.name}
              count={countFor.brand(b.id)}
              active={brand === b.id}
              onClick={() => onBrand(brand === b.id ? null : b.id)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup label={t("shop.collection")}>
        <OptionRow
          label={t("shop.allPieces")}
          active={collection === null}
          onClick={() => onCollection(null)}
        />
        {groups.map((group) => (
          <div key={group.brand?.id ?? "unclaimed"} className="grid gap-1">
            {multiBrand && group.brand && (
              <p className="mt-2 font-serif text-caption uppercase tracking-[0.14em] text-muted-foreground">
                {group.brand.name}
              </p>
            )}
            {group.collections.map((c) => (
              <OptionRow
                key={c}
                label={c}
                count={countFor.collection(c)}
                active={collection === c}
                onClick={() => onCollection(collection === c ? null : c)}
              />
            ))}
          </div>
        ))}
      </FilterGroup>

      {bands.length > 0 && (
        <FilterGroup label={t("shop.price")}>
          <OptionRow label={t("shop.anyPrice")} active={band === null} onClick={() => onBand(null)} />
          {bands.map((b) => (
            <OptionRow
              key={b.id}
              label={bandLabel(b)}
              count={countFor.band(b.id)}
              active={band === b.id}
              onClick={() => onBand(band === b.id ? null : b.id)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup label={t("shop.availability")}>
        <OptionRow
          label={t("shop.inStockOnly")}
          count={countFor.inStock()}
          active={inStock}
          onClick={() => onInStock(!inStock)}
        />
      </FilterGroup>
    </div>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow">{label}
      </p>
      <div className="mt-2 grid gap-1">{children}</div>
    </div>
  )
}

/** A 48px-tall selectable row — comfortable for a thumb, quiet at rest. */
function OptionRow({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count?: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 text-left text-sm transition-colors",
        active
          ? "bg-secondary font-medium text-foreground ring-1 ring-accent/40"
          : "text-muted-foreground hover:bg-secondary/60",
      )}
    >
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex shrink-0 items-center gap-2">
        {count !== undefined && (
          <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
        )}
        {active && <Check className="size-4 text-accent-foreground" />}
      </span>
    </button>
  )
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 pl-3.5 pr-1.5 text-xs font-medium text-accent-foreground">
      {label}
      <button
        onClick={onRemove}
        aria-label={label}
        className="grid size-6 place-items-center rounded-full transition-colors hover:bg-accent/25"
      >
        <X className="size-3.5" />
      </button>
    </span>
  )
}

/** Bottom sheet shell: grabber, serif title, scrollable body, safe-area aware. */
function BottomSheet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <SheetContent
      side="bottom"
      showCloseButton={false}
      className="max-h-[85svh] gap-0 overflow-y-auto rounded-t-3xl pb-0"
    >
      <div className="sticky top-0 z-10 bg-popover pt-2.5">
        <div className="mx-auto h-1 w-10 rounded-full bg-border" aria-hidden />
        <SheetTitle className="px-5 pb-3 pt-3 font-serif text-2xl font-medium">{title}</SheetTitle>
      </div>
      {children}
    </SheetContent>
  )
}

/** Sticky action bar pinned to the bottom of a sheet. */
function SheetFooterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 mt-6 flex gap-2.5 border-t border-border bg-popover px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
}
