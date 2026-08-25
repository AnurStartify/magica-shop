import { Catalog } from "@/components/shop/catalog"
import { getAllProducts, getCollections } from "@/lib/products"
import { getBrand } from "@/lib/brands"
import { getShopContext } from "@/lib/i18n/server"

// Storefront data is live (stock is edited in the back office), so this page
// is rendered per request rather than prerendered at build time.
export const dynamic = "force-dynamic"

// The title used to be a static English literal on a site whose default locale
// is Bosnian — the one piece of chrome that ignored the language switch. The
// description was invented placeholder-brand product copy and has been dropped
// rather than re-authored: what this company sells is theirs to describe.
export async function generateMetadata() {
  const { t } = await getShopContext()
  return { title: t("shop.title") }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string; brand?: string }>
}) {
  const [{ collection, brand }, products, collections, { t }] = await Promise.all([
    searchParams,
    getAllProducts(),
    getCollections(),
    getShopContext(),
  ])

  const validBrand = getBrand(brand)?.id

  return (
    // No horizontal padding here: Catalog pads its own sections so its sticky
    // search/filter bar spans the full width without a negative margin.
    <div className="mx-auto max-w-6xl py-5 md:py-section">
      {/* The eyebrow is desktop-only. On a phone it cost a line above the fold
          in a header that is already competing with three rows of controls. */}
      <header className="mb-4 px-5 md:mb-9 md:px-8">
        <p className="eyebrow eyebrow-rule hidden md:flex">{t("shop.eyebrow")}</p>
        <h1 className="font-serif text-h2 font-normal md:mt-3 md:text-h1">{t("shop.title")}</h1>
      </header>

      {/* `key` remounts the catalogue when the incoming filter changes.
          Catalog seeds its state from these props in a useState initialiser,
          which runs once at mount — so a second in-page navigation to a
          different ?collection= (from the collections grid, the brand hub or a
          product's collection link) re-rendered the server page and changed
          nothing on screen. Every door the new navigation opens leads here, so
          this had to be reliable before any of them were worth building. */}
      <Catalog
        key={`${validBrand ?? ""}|${collection ?? ""}`}
        products={products}
        collections={collections}
        initialCollection={collection}
        initialBrand={validBrand}
      />
    </div>
  )
}
