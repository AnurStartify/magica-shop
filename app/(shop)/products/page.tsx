import { Catalog } from "@/components/shop/catalog"
import { getAllProducts, getCollections } from "@/lib/products"

export const metadata = {
  title: "Shop — MAGICA",
  description: "Browse the full MAGICA collection of premium themed bottles, lunch boxes, mugs, home pieces and gifts.",
}

export default async function ProductsPage() {
  const [products, collections] = await Promise.all([getAllProducts(), getCollections()])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <header className="mb-8">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="hairline-left" />
          Everyday magic, every shelf
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium md:text-5xl">The shop</h1>
      </header>
      <Catalog products={products} collections={collections} />
    </div>
  )
}
