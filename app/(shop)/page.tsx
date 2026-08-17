import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Wallet, Truck, RotateCcw, Gem } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/shop/product-card"
import { SparkleField } from "@/components/shop/brand"
import { getFeaturedProducts, getAllProducts } from "@/lib/products"

const TINTS = [
  { bg: "bg-[color-mix(in_oklab,var(--gold)_16%,var(--card))]", ring: "border-[color-mix(in_oklab,var(--gold)_35%,var(--border))]" },
  { bg: "bg-[color-mix(in_oklab,var(--berry)_14%,var(--card))]", ring: "border-[color-mix(in_oklab,var(--berry)_30%,var(--border))]" },
  { bg: "bg-[color-mix(in_oklab,var(--sky)_16%,var(--card))]", ring: "border-[color-mix(in_oklab,var(--sky)_32%,var(--border))]" },
  { bg: "bg-[color-mix(in_oklab,var(--fern)_15%,var(--card))]", ring: "border-[color-mix(in_oklab,var(--fern)_30%,var(--border))]" },
]

export default async function HomePage() {
  const [featured, all] = await Promise.all([getFeaturedProducts(), getAllProducts()])
  const hero = featured[0] ?? all[0]

  // Build collection tiles: representative image + product count per collection.
  const collectionMap = new Map<string, { image: string; count: number }>()
  for (const p of all) {
    const existing = collectionMap.get(p.collection)
    if (existing) existing.count += 1
    else collectionMap.set(p.collection, { image: p.imageUrl, count: 1 })
  }
  const collections = Array.from(collectionMap.entries())

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:px-6 md:py-16">
          <div className="reveal order-2 md:order-1">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-accent-foreground/70">
              <span className="hairline-left" />
              Everyday magic
            </p>
            <h1 className="mt-4 font-serif text-[2.6rem] font-medium leading-[1.02] text-balance md:text-[4rem]">
              Beautiful things, <em className="italic text-primary">a little enchanted.</em>
            </h1>
            <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
              MAGICA is a considered home &amp; lifestyle shop — bottles, lunch boxes, mugs and gifts, made with care.
              One clear price, cash on delivery, and delivery you can see from the first screen.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/products">
                  Shop the collection
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/products">Browse by world</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Cash on delivery <span className="mx-2 text-accent">·</span> Delivery from €3.95
              <span className="mx-2 text-accent">·</span> 30-day returns
            </p>
          </div>

          <div className="reveal order-1 md:order-2" style={{ animationDelay: "120ms" }}>
            <div className="relative mx-auto max-w-sm">
              <SparkleField />
              <div className="arch-soft relative aspect-[4/5] overflow-hidden border border-accent/30 bg-secondary shadow-[0_30px_60px_-25px_rgba(23,27,46,0.45)]">
                <div className="float h-full w-full">
                  <Image
                    src={hero?.imageUrl || "/hero-collection.png"}
                    alt={hero?.name ?? "A MAGICA keepsake"}
                    fill
                    priority
                    sizes="(max-width: 768px) 90vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four quiet promises */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-6 px-4 py-8 md:grid-cols-4 md:px-6">
          <Assurance icon={<Wallet className="size-5" />} title="Cash on delivery">
            Pay when it arrives.
          </Assurance>
          <Assurance icon={<Truck className="size-5" />} title="Delivery from €3.95">
            Priced honestly, up front.
          </Assurance>
          <Assurance icon={<RotateCcw className="size-5" />} title="30-day returns">
            Change of heart is fine.
          </Assurance>
          <Assurance icon={<Gem className="size-5" />} title="Made to keep">
            Considered, never mass-made.
          </Assurance>
        </div>
      </section>

      {/* Shop by collection */}
      {collections.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Six worlds, one shelf</p>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl">Shop by collection</h2>
            <div className="mx-auto mt-4 h-px w-16 bg-accent" />
          </div>
          <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {collections.map(([name, info], i) => {
              const tint = TINTS[i % TINTS.length]
              return (
                <Link key={name} href="/products" className="group flex flex-col items-center text-center">
                  <div
                    className={`arch relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden border ${tint.ring} ${tint.bg} transition-transform duration-500 group-hover:-translate-y-2`}
                  >
                    <div className="relative size-3/4 transition-transform duration-700 group-hover:scale-105">
                      <Image
                        src={info.image || "/placeholder.svg"}
                        alt={name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-contain drop-shadow-md"
                      />
                    </div>
                  </div>
                  <h3 className="mt-3.5 font-serif text-lg leading-tight">{name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {info.count} {info.count === 1 ? "piece" : "pieces"}
                  </p>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 pb-14 md:px-6 md:pb-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Handpicked</p>
            <h2 className="mt-1 font-serif text-3xl md:text-4xl">Popular right now</h2>
          </div>
          <Link
            href="/products"
            className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex"
          >
            View all <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  )
}

function Assurance({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent-foreground">
        {icon}
      </span>
      <div>
        <h3 className="font-serif text-base leading-tight">{title}</h3>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  )
}
