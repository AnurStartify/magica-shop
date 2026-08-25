import { CollectionTiles } from "@/components/shop/collection-tiles"
import { getAllProducts, summariseCollections } from "@/lib/products"
import { getShopContext } from "@/lib/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata() {
  const { t } = await getShopContext()
  return { title: t("collections.title") }
}

/**
 * The collections index.
 *
 * "Which collections exist" is one of the five things the brief says a visitor
 * must be able to answer immediately, and until now a collection had no address
 * at all — it was a scroll position on the home page and a query string on the
 * catalogue. This is the door.
 *
 * It is deliberately not a new content type: every tile is derived from the
 * live catalogue and links straight into the filtered catalogue, so there is no
 * second place to maintain, and nothing here has to be re-authored when the
 * client's real collections replace the placeholders.
 */
export default async function CollectionsPage() {
  const [all, { t }] = await Promise.all([getAllProducts(), getShopContext()])
  const collections = summariseCollections(all)

  return (
    <div className="mx-auto max-w-6xl px-5 py-section md:px-8 md:py-section-lg">
      <header className="mb-8 md:mb-12">
        <p className="eyebrow eyebrow-rule">{t("collections.eyebrow")}</p>
        <h1 className="mt-3 font-serif text-h2 font-normal md:text-h1">
          {t("collections.title")}
        </h1>
        {t("collections.lead") && (
          <p className="mt-3 max-w-md text-body leading-relaxed text-muted-foreground">
            {t("collections.lead")}
          </p>
        )}
      </header>

      {collections.length > 0 ? (
        /* The full directory, in the calm register: uniform tiles, denser
           columns, no stagger and no glow. The home page carries the editorial
           treatment for the featured worlds; this page has to stay readable
           when the catalogue holds forty collections rather than three. */
        <CollectionTiles
          variant="index"
          collections={collections}
          countLabel={(n) => `${n} ${t(n === 1 ? "common.piece" : "common.pieces")}`}
        />
      ) : (
        <p className="text-meta text-muted-foreground">{t("collections.empty")}</p>
      )}
    </div>
  )
}
