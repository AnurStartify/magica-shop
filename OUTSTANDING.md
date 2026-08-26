# Outstanding work

Everything the storefront is still waiting on, and where each item lands when it
arrives. Two kinds of thing are on this list and they are not interchangeable:

- **Blocked on the client** — we cannot do these, only ask for them. The slots
  exist in code and render nothing until filled.
- **Not yet built** — we can do these; they are simply out of scope for the
  design pass.

Nothing on this list is invented in the meantime. An empty slot is a visible
question for the client; a plausible placeholder is a question nobody ever asks
again, and it silently becomes an apparent company claim.

---

## Blocked on the client

| # | Item | Where it lands | Current state |
|---|------|----------------|---------------|
| 1 | **Original PBT vector** from the client's designer | `lib/pbt-seal-art.ts` — replace the two path constants | Not blocking. The supplied screenshot was traced to clean vector and ships today. Worth asking for, nothing waits on it. |
| 2 | **Real EGAN collection names** | `lib/worlds.ts` (`WORLDS`), and the `products.collection` column | Seeded with the three names already in the database: Heirlooms, Collectibles, Wearables. These are ours, not EGAN's. |
| 3 | **Collection descriptions** | `World.storyKey` in `lib/worlds.ts` → a key in `lib/i18n/dictionaries.ts` | `null` for every world. The hero and the collection-in-focus block render nothing in its place — no placeholder sentence is authored. |
| 4 | **Company copy** | `company.lead` in `lib/i18n/dictionaries.ts`; the root `<meta description>` | Ships as an empty string. The meta description is omitted rather than written. |
| 5 | **EGAN copy** — one line on what the brand represents | `Brand.description` in `lib/brands.ts` | `null`. The brand band renders the typographic lockup with no paragraph beneath it. |
| 6 | **Approved product and lifestyle photography** | `APPROVED_PRODUCTS`, `APPROVED_COLLECTIONS`, `APPROVED_IN_CONTEXT`, `APPROVED_EDITORIAL` in `lib/imagery.ts` | All four tables empty. See **Imagery** below — this is the single biggest remaining lever. |
| 7 | **Return policy / product-longevity claims** | `home.assure.returns.*` and `home.assure.made.*` in `lib/i18n/dictionaries.ts` | The strings exist in both languages but nothing renders them — the home page shows cash-on-delivery, delivery pricing and regions only. They assert commercial policy nobody has verified, so they stay unrendered until the client confirms them. |
| 8 | **Open Graph image** | `openGraph` in `app/layout.tsx` | Omitted on purpose. An OG card built from placeholder product renders would become the company's link preview everywhere it is shared. |

### Imagery, specifically

`lib/imagery.ts` resolves every picture on the home page in three layers:

1. **Approved** — the client's own assets. Committed, permanent, **empty today**.
2. **Comps** — borrowed EGAN reference images in `public/egan-preview/`.
   Gitignored, and **off unless a developer sets `PREVIEW_IMAGERY=true` in
   `.env.local`**. Never in production. See `lib/preview-imagery.ts`.
3. **Catalogue** — the product row's own `imageUrl`. Committed, always present.

Consequences worth knowing:

- Production renders correctly with layer 2 switched off, which is the default.
  No production route depends on an uncommitted file.
- The **atmosphere band** on the home page is the one slot with no catalogue
  fallback, because it is a photograph of a *room* and the catalogue holds no
  rooms. Its section removes itself until an approved lifestyle image exists.
  That is correct behaviour — do not "fix" it by pointing the slot at a product
  render.
- The catalogue is six placeholder renders in one register. Real photography is
  the biggest remaining lever on the brief's "you can feel it is about children"
  requirement.
- When the approved photography lands: fill the tables in `lib/imagery.ts`,
  delete `lib/preview-imagery.ts` and `public/egan-preview/`, and drop one
  import. No call site, component or layout changes.

---

## Not yet built

Out of scope for the design pass. **None of these were touched** — no schema
change, no migration, no seed or data edit.

| # | Item | Notes |
|---|------|-------|
| 9 | **Order email workflow** | Order confirmation to the customer and notification to the warehouse. Nothing is sent today. |
| 10 | **Warehouse / barcode workflow** | The migration target is sketched at the top of `lib/brands.ts`: `products.sku` and `products.barcode`, both **admin-only** — they must not reach the `PublicProduct` projection in `lib/products.ts`. |
| 11 | **Stock management / back office** | A back office exists at `/admin` with inventory and orders. Stock depth, receiving and adjustments are not built. |
| 12 | **Discount-code reporting** | `promo_codes` exists in the schema and applies at checkout. There is no reporting on redemption. |
| 13 | **Additional brands** | The architecture is already in place and this is the point of it: `lib/brands.ts` holds a private array behind exported functions, and the brand band, footer, nav sheet and brand hub all map over it. Brand two is a config entry, not a rebuild. |

### The database

`lib/db/schema.ts` cannot currently be changed safely — the project has no
drizzle-kit and no migrations folder. That is why the brand and world layers are
config rather than tables. Both were written so they can become cached queries
behind identical exported signatures without touching a single call site.

The migration target, when someone sets up migrations, is written out at the top
of `lib/brands.ts`. Do not execute it as part of a design change.
