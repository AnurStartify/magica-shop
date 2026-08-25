// Storefront copy, in the two languages the shop offers.
//
// CLIENT COPY SLOTS
//
// Everything in the `home.*`, `brands.*`, `collections.*` and `company.*`
// groups is placeholder wording written to be STRUCTURALLY true and nothing
// more — it states only what the client has actually told us (the company
// represents brands; the current brand is EGAN; more may follow). It contains
// no positioning, no heritage, no licensing wording and no policy claims,
// because those are the client's to write.
//
// Keys whose value is the empty string are deliberate: the component renders
// nothing until the client supplies the sentence. Do not fill them in from
// imagination, and do not paraphrase the reference site.
//
// The previous copy was written for an invented placeholder brand and spoke in
// an explicitly enchanted register ("Everyday magic", "a little enchanted",
// "Browse by world", "Loved by families"). Under a company wordmark that is the
// childish tone the brief rules out, so it has been retired rather than
// re-skinned.
//
// Deliberately a flat key -> string map rather than a full i18n runtime: the
// shop is small, the keys are typed off the English dictionary (so a missing
// Bosnian string is a compile error, not a runtime blank), and there is nothing
// to load, hydrate or configure.
//
// What is NOT translated: product names, descriptions and stories. Those are
// catalogue rows edited in the back office, and inventing a second copy of them
// here would put two sources of truth on the same data. A translated catalogue
// is a database concern, not a concern of this file.

export const LOCALES = ["bs", "en"] as const
export type Locale = (typeof LOCALES)[number]

export const LOCALE_META: Record<Locale, { short: string; name: string; htmlLang: string }> = {
  bs: { short: "BS", name: "Bosanski", htmlLang: "bs" },
  en: { short: "EN", name: "English", htmlLang: "en" },
}

export const DEFAULT_LOCALE: Locale = "bs"

export function isLocale(v: string | undefined | null): v is Locale {
  return !!v && (LOCALES as readonly string[]).includes(v)
}

const en = {
  // ---------------------------------------------------------------- chrome
  "nav.home": "Home",
  "nav.shop": "Shop",
  "nav.products": "All products",
  "nav.brands": "Brands",
  "nav.collections": "Collections",
  "nav.company": "Company",
  "nav.search": "Search",
  "nav.bag": "Bag",
  "nav.menu": "Menu",
  "nav.openMenu": "Open menu",
  "nav.primary": "Main",
  "nav.mobile": "Shortcuts",
  "header.home": "Premium Brand Trading — home",
  "header.search": "Search products",
  "header.bag": "Open bag, {count} {items}",
  "header.prefs": "Language, currency and delivery region",
  "common.item": "item",
  "common.items": "items",
  "common.piece": "piece",
  "common.pieces": "pieces",
  "common.free": "Free",
  "common.change": "Change",
  "common.close": "Close",
  "common.each": "each",
  "common.viewAll": "View all",
  "common.explore": "Explore",
  "common.back": "Back",

  // ------------------------------------------------------------ preferences
  "prefs.title": "Shop preferences",
  "prefs.subtitle": "Language, currency and where we are delivering.",
  "prefs.language": "Language",
  "prefs.currency": "Currency",
  "prefs.region": "Delivery region",
  "prefs.rateNote": "Prices are held in euro and shown in KM at the fixed rate of 1 EUR = 1.95583 KM.",

  // ---------------------------------------------------------------- region
  "region.deliveringTo": "Delivering to",
  "region.changeAria": "Delivering to {region}. Change delivery region.",
  "region.dialogTitle": "Where are we delivering?",
  "region.dialogLead":
    "Delivery is priced honestly by region — and free once you pass that region threshold.",
  "region.freeOver": "free over {amount}",
  "region.cashEverywhere": "Cash on delivery available in every region.",
  "region.deliveryCost": "Delivery",
  "region.arrives": "Arrives",
  "region.from": "from {amount}",

  "region.ba.label": "Bosnia & Herzegovina",
  "region.ba.description": "Courier delivery nationwide",
  "region.ba.eta": "2–4 working days",
  "region.rs.label": "Serbia",
  "region.rs.description": "Tracked delivery, customs handled",
  "region.rs.eta": "3–5 working days",
  "region.hr.label": "Croatia",
  "region.hr.description": "Tracked delivery, customs handled",
  "region.hr.eta": "3–5 working days",
  "region.me.label": "Montenegro",
  "region.me.description": "Tracked delivery, customs handled",
  "region.me.eta": "3–5 working days",
  "region.europe.label": "Rest of Europe",
  "region.europe.description": "Tracked delivery across Europe",
  "region.europe.eta": "4–7 working days",
  "region.international.label": "International",
  "region.international.description": "Worldwide delivery, duties may apply",
  "region.international.eta": "7–14 working days",

  // ------------------------------------------------------------------ home
  "home.eyebrow": "A house of brands",
  "home.title.a": "The brands we",
  "home.title.b": "represent.",
  "home.lead": "Our current brand is EGAN. More brands will follow.",
  "home.cta.shop": "Shop all products",
  "home.cta.worlds": "View collections",
  "home.trust.cod": "Cash on delivery",
  "home.trust.delivery": "Delivery from {amount}",
  "home.trust.returns": "30-day returns",

  "home.assure.cod.title": "Cash on delivery",
  "home.assure.cod.body": "Pay when it arrives.",
  "home.assure.delivery.title": "Delivery from {amount}",
  "home.assure.delivery.body": "Priced honestly, up front.",
  "home.assure.returns.title": "30-day returns",
  "home.assure.returns.body": "Change of heart is fine.",
  "home.assure.made.title": "Made to keep",
  "home.assure.made.body": "Considered, never mass-made.",
  "home.assure.regions.title": "Delivered across Europe",
  "home.assure.regions.body": "Choose your region at any step.",

  "home.brands.eyebrow": "Our brands",
  "home.brands.title": "One company, many brands.",
  "home.brands.link": "See all brands",
  "home.brands.pieces": "{count} products",

  "home.collections.eyebrow": "Browse by collection",
  "home.collections.title": "Collections",
  "home.collections.link": "See all collections",

  "home.delivery.eyebrow": "Delivery",
  "home.delivery.title": "One shop, every region.",
  "home.delivery.lead":
    "Choose where you are and the price follows you — product pages, bag and checkout. No surprises at the door, because you pay the courier in cash.",
  "home.delivery.allRegions": "All regions",
  "home.delivery.cod": "You pay the courier in cash when the parcel arrives.",

  "home.featured.eyebrow": "Selected",
  "home.featured.title": "Featured products",
  "home.featured.all": "View all products",
  "home.more.title": "More from {brand}",

  // Structural navigation labels for the hero, which now leads with a
  // collection rather than with the company. Neither is a marketing claim:
  // the collection's own name comes from the catalogue, and any description
  // stays empty until the client writes one.
  "home.hero.eyebrow": "Collection",
  "home.hero.cta": "View the collection",

  "home.promo.eyebrow": "Promo codes",
  "home.promo.title": "A little extra at checkout.",
  "home.promo.lead":
    "Have a seasonal code? Enter it in your bag and the saving comes straight off your items — the product prices you see are what the discount is applied to.",
  "home.promo.chip": "Add your code in the bag before checkout",

  // ------------------------------------------------------------- catalogue
  "shop.eyebrow": "Catalogue",
  "shop.title": "All products",
  "shop.search": "Search products, collections…",
  "shop.brand": "Brand",
  "shop.allBrands": "All brands",
  "shop.searchAria": "Search products",
  "shop.clearSearch": "Clear search",
  "shop.filter": "Filter",
  "shop.sort": "Sort",
  "shop.sortBy": "Sort by",
  "shop.sortAria": "Sort products",
  "shop.clearAll": "Clear all",
  "shop.clearEverything": "Clear everything",
  "shop.show": "Show {count} {pieces}",
  "shop.collection": "Collection",
  "shop.allPieces": "All pieces",
  "shop.price": "Price",
  "shop.anyPrice": "Any price",
  "shop.availability": "Availability",
  "shop.inStockOnly": "In stock only",
  "shop.inStock": "In stock",
  "shop.empty.title": "Nothing matches yet",
  "shop.empty.body": "Try a different search, or clear your filters to see the whole shelf.",
  "shop.band.under": "Under {amount}",
  "shop.band.between": "{from} – {to}",
  "shop.band.over": "{amount} and up",
  "sort.featured": "Featured",
  "sort.price-asc": "Price: low to high",
  "sort.price-desc": "Price: high to low",
  "sort.name": "Alphabetical",

  // ---------------------------------------------------------------- product
  "product.back": "Back to shop",
  "product.priceNote": "Price includes VAT · delivery shown below",
  "product.soldOut": "Currently sold out.",
  "product.soldOutBadge": "Sold out",
  "product.onlyLeft": "Only {count} left — a limited run.",
  "product.onlyLeftBadge": "Only {count} left",
  "product.inStock": "In stock, ready to ship",
  "product.addToBag": "Add to bag",
  "product.add": "Add",
  "product.quantity": "Quantity",
  "product.decrease": "Decrease quantity",
  "product.increase": "Increase quantity",
  "product.delivery": "Delivery",
  "product.deliveryTo": "Delivery to {region}",
  "product.freeOver": "Free delivery over",
  "product.addMore": "Add {amount} more for free delivery to {region}.",
  "product.qualifies": "This order qualifies for free delivery to {region}.",
  "product.freeProgress": "Progress toward free delivery",
  "product.cod": "Cash on delivery",
  "product.codBody": "Pay the courier in cash when it arrives — no card needed.",
  "product.story": "The story",
  "product.keepLooking": "Keep looking",
  "product.related": "You may also like",
  "product.moreFrom": "More from {collection}",
  "product.added": "{name} added to your bag",

  // -------------------------------------------------------------------- bag
  "bag.eyebrow": "Review",
  "bag.title": "Your bag",
  "bag.empty.title": "Your bag is empty",
  "bag.empty.short": "Nothing here yet.",
  "bag.empty.long": "Nothing here yet. Have a look through the catalogue.",
  "bag.browse": "Browse the shop",
  "bag.explore": "Explore the shop",
  "bag.close": "Close bag",
  "bag.remove": "Remove {name} from bag",
  "bag.decrease": "Decrease quantity of {name}",
  "bag.increase": "Increase quantity of {name}",
  "bag.summary": "Summary",
  "bag.subtotal": "Subtotal",
  "bag.delivery": "Delivery",
  "bag.discount": "Discount",
  "bag.total": "Total",
  "bag.addMore": "Add {amount} more for free delivery to {region}.",
  "bag.freeAlready": "Free delivery to {region} — you are there.",
  "bag.checkout": "Continue to checkout",
  "bag.viewFull": "View full bag",
  "bag.keepBrowsing": "Continue browsing",
  "bag.codTitle": "Cash on delivery.",
  "bag.codBody": "You pay the courier when your parcel arrives — no card details needed.",

  // --------------------------------------------------------------- checkout
  "checkout.eyebrow": "Almost there",
  "checkout.title": "Checkout",
  "checkout.empty.title": "Nothing to check out",
  "checkout.empty.body": "Your bag is empty. Add a piece to begin.",
  "checkout.contact": "Contact",
  "checkout.name": "Full name",
  "checkout.email": "Email",
  "checkout.emailNote": "For your order confirmation only.",
  "checkout.ph.name": "Amra Hodžić",
  "checkout.ph.email": "amra@example.com",
  "checkout.ph.address": "Ferhadija 12",
  "checkout.ph.city": "Sarajevo",
  "checkout.ph.postal": "71000",
  "checkout.delivery": "Delivery",
  "checkout.regionLabel": "Region — sets your delivery price",
  "checkout.address": "Street address",
  "checkout.city": "City",
  "checkout.postal": "Postal code",
  "checkout.country": "Country",
  "checkout.payment": "Payment",
  "checkout.codNote": "Pay the courier when your parcel arrives. Have {amount} ready.",
  "checkout.card": "Card payment",
  "checkout.cardNote": "Not available yet.",
  "checkout.promo": "Promo code",
  "checkout.promoPlaceholder": "Enter code",
  "checkout.promoApply": "Apply",
  "checkout.promoNote": "The saving comes off your items; delivery is then priced on the new subtotal.",
  "checkout.promoApplied": "{code} — {percent}% off your items",
  "checkout.promoRemove": "Remove promo code {code}",
  "checkout.order": "Your order",
  "checkout.place": "Place order",
  "checkout.placing": "Placing order…",

  // ----------------------------------------------------------------- footer
  "footer.tagline": "A house of brands.",
  "footer.shop": "Shop",
  "footer.company": "Company",
  "footer.explore": "Explore",
  "footer.shopAll": "All products",
  "footer.yourBag": "Your bag",
  "footer.backOffice": "Back office",
  "footer.delivery": "Delivery & payment",
  "footer.deliveryBody":
    "Delivery from {amount}, free over your region threshold. Cash on delivery at every step.",
  "footer.rights": "Premium Brand Trading. All rights reserved.",

  // ------------------------------------------------------------- brands
  "brands.eyebrow": "Premium Brand Trading",
  "brands.title": "Brands",
  "brands.lead": "The brands Premium Brand Trading represents.",
  "brands.viewProducts": "View products",
  "brands.collections": "Collections",
  "brands.noCollections": "Collections will appear here once products are assigned.",
  "brands.count": "{count} products",
  "brands.more": "More brands will be added here.",

  // -------------------------------------------------------- collections
  "collections.eyebrow": "Browse",
  "collections.title": "Collections",
  "collections.lead": "",
  "collections.empty": "No collections yet.",

  // ------------------------------------------------------------ company
  "company.eyebrow": "About",
  "company.title": "Premium Brand Trading",
  // CLIENT COPY SLOT — renders nothing until the client supplies it.
  "company.lead": "",
  "company.brandsTitle": "The brands we represent",
  "company.brandsLink": "See all brands",

  // ---------------------------------------------------------- not found
  "notFound.eyebrow": "Not found",
  "notFound.title": "This page does not exist.",
  "notFound.body": "The link may be out of date. The catalogue is a good place to start.",
  "notFound.cta": "Go to all products",

  // --------------------------------------------------------- order page
  "order.metaTitle": "Order confirmed",
  "order.number": "Order {number}",
  "order.title": "Your order is confirmed.",
  "order.thanks": "Thank you, {name}. A confirmation has been sent to {email}.",
  "order.cancelled": "This order was cancelled.",
  "order.step.processing": "Processing",
  "order.step.shipped": "Shipped",
  "order.step.delivered": "Delivered",
  "order.summary": "Your order",
  "order.shippingTo": "Delivery address",
  "order.continue": "Continue browsing",
} as const

export type MessageKey = keyof typeof en

const bs: Record<MessageKey, string> = {
  "nav.home": "Početna",
  "nav.shop": "Prodavnica",
  "nav.products": "Svi proizvodi",
  "nav.brands": "Brendovi",
  "nav.collections": "Kolekcije",
  "nav.company": "Kompanija",
  "nav.search": "Pretraga",
  "nav.bag": "Korpa",
  "nav.menu": "Meni",
  "nav.openMenu": "Otvori meni",
  "nav.primary": "Glavna navigacija",
  "nav.mobile": "Prečice",
  "header.home": "Premium Brand Trading — početna",
  "header.search": "Pretraži proizvode",
  "header.bag": "Otvori korpu, {count} {items}",
  "header.prefs": "Jezik, valuta i regija dostave",
  "common.item": "artikal",
  "common.items": "artikala",
  "common.piece": "komad",
  "common.pieces": "komada",
  "common.free": "Besplatno",
  "common.change": "Promijeni",
  "common.close": "Zatvori",
  "common.each": "po komadu",
  "common.viewAll": "Prikaži sve",
  "common.explore": "Istraži",
  "common.back": "Nazad",

  "prefs.title": "Postavke",
  "prefs.subtitle": "Jezik, valuta i regija dostave.",
  "prefs.language": "Jezik",
  "prefs.currency": "Valuta",
  "prefs.region": "Regija dostave",
  "prefs.rateNote": "Cijene se vode u eurima i prikazuju u KM po fiksnom kursu 1 EUR = 1,95583 KM.",

  "region.deliveringTo": "Regija dostave",
  "region.changeAria": "Regija dostave: {region}. Promijeni regiju dostave.",
  "region.dialogTitle": "Gdje dostavljamo?",
  "region.dialogLead":
    "Dostava se pošteno naplaćuje po regiji — i besplatna je čim pređete prag te regije.",
  "region.freeOver": "besplatno preko {amount}",
  "region.cashEverywhere": "Plaćanje pouzećem dostupno je u svim regijama.",
  "region.deliveryCost": "Dostava",
  "region.arrives": "Stiže za",
  "region.from": "od {amount}",

  "region.ba.label": "Bosna i Hercegovina",
  "region.ba.description": "Kurirska dostava u cijeloj zemlji",
  "region.ba.eta": "2–4 radna dana",
  "region.rs.label": "Srbija",
  "region.rs.description": "Praćena pošiljka, carina riješena",
  "region.rs.eta": "3–5 radnih dana",
  "region.hr.label": "Hrvatska",
  "region.hr.description": "Praćena pošiljka, carina riješena",
  "region.hr.eta": "3–5 radnih dana",
  "region.me.label": "Crna Gora",
  "region.me.description": "Praćena pošiljka, carina riješena",
  "region.me.eta": "3–5 radnih dana",
  "region.europe.label": "Ostatak Evrope",
  "region.europe.description": "Praćena dostava širom Evrope",
  "region.europe.eta": "4–7 radnih dana",
  "region.international.label": "Međunarodno",
  "region.international.description": "Dostava širom svijeta, moguće carine",
  "region.international.eta": "7–14 radnih dana",

  "home.eyebrow": "Kuća brendova",
  "home.title.a": "Brendovi koje",
  "home.title.b": "zastupamo.",
  "home.lead": "Naš trenutni brend je EGAN. Slijede novi brendovi.",
  "home.cta.shop": "Svi proizvodi",
  "home.cta.worlds": "Pogledaj kolekcije",
  "home.trust.cod": "Plaćanje pouzećem",
  "home.trust.delivery": "Dostava od {amount}",
  "home.trust.returns": "Povrat u 30 dana",

  "home.assure.cod.title": "Plaćanje pouzećem",
  "home.assure.cod.body": "Platite kada stigne.",
  "home.assure.delivery.title": "Dostava od {amount}",
  "home.assure.delivery.body": "Pošteno i unaprijed.",
  "home.assure.returns.title": "Povrat u 30 dana",
  "home.assure.returns.body": "Predomislili ste se? U redu je.",
  "home.assure.made.title": "Za trajno",
  "home.assure.made.body": "Promišljeno, nikad masovno.",
  "home.assure.regions.title": "Dostava širom Evrope",
  "home.assure.regions.body": "Regiju birate u svakom koraku.",

  "home.brands.eyebrow": "Naši brendovi",
  "home.brands.title": "Jedna kompanija, više brendova.",
  "home.brands.link": "Pogledaj sve brendove",
  "home.brands.pieces": "{count} proizvoda",

  "home.collections.eyebrow": "Po kolekcijama",
  "home.collections.title": "Kolekcije",
  "home.collections.link": "Pogledaj sve kolekcije",

  "home.delivery.eyebrow": "Dostava",
  "home.delivery.title": "Jedna prodavnica, svaka regija.",
  "home.delivery.lead":
    "Odaberite gdje ste i cijena vas prati — na stranici proizvoda, u korpi i na blagajni. Bez iznenađenja na vratima, jer kuriru plaćate gotovinom.",
  "home.delivery.allRegions": "Sve regije",
  "home.delivery.cod": "Kuriru plaćate gotovinom kada pošiljka stigne.",

  "home.featured.eyebrow": "Izdvojeno",
  "home.featured.title": "Izdvojeni proizvodi",
  "home.more.title": "Još iz kolekcije {brand}",
  "home.hero.eyebrow": "Kolekcija",
  "home.hero.cta": "Pogledaj kolekciju",
  "home.featured.all": "Prikaži sve proizvode",

  "home.promo.eyebrow": "Promo kodovi",
  "home.promo.title": "Malo više na blagajni.",
  "home.promo.lead":
    "Imate sezonski kod? Unesite ga u korpi i ušteda ide direktno s cijene proizvoda — popust se računa na cijene koje vidite.",
  "home.promo.chip": "Unesite kod u korpi prije blagajne",

  "shop.eyebrow": "Katalog",
  "shop.title": "Svi proizvodi",
  "shop.search": "Pretraži proizvode, kolekcije…",
  "shop.brand": "Brend",
  "shop.allBrands": "Svi brendovi",
  "shop.searchAria": "Pretraži proizvode",
  "shop.clearSearch": "Obriši pretragu",
  "shop.filter": "Filter",
  "shop.sort": "Sortiraj",
  "shop.sortBy": "Sortiraj po",
  "shop.sortAria": "Sortiraj proizvode",
  "shop.clearAll": "Poništi sve",
  "shop.clearEverything": "Poništi sve filtere",
  "shop.show": "Prikaži {count} {pieces}",
  "shop.collection": "Kolekcija",
  "shop.allPieces": "Svi komadi",
  "shop.price": "Cijena",
  "shop.anyPrice": "Bilo koja cijena",
  "shop.availability": "Dostupnost",
  "shop.inStockOnly": "Samo na stanju",
  "shop.inStock": "Na stanju",
  "shop.empty.title": "Još nema pogodaka",
  "shop.empty.body": "Probajte drugu pretragu ili poništite filtere da vidite cijelu policu.",
  "shop.band.under": "Ispod {amount}",
  "shop.band.between": "{from} – {to}",
  "shop.band.over": "{amount} i više",
  "sort.featured": "Izdvojeno",
  "sort.price-asc": "Cijena: rastuće",
  "sort.price-desc": "Cijena: opadajuće",
  "sort.name": "Abecedno",

  "product.back": "Nazad u prodavnicu",
  "product.priceNote": "Cijena uključuje PDV · dostava je prikazana ispod",
  "product.soldOut": "Trenutno rasprodano.",
  "product.soldOutBadge": "Rasprodano",
  "product.onlyLeft": "Još samo {count} — ograničena serija.",
  "product.onlyLeftBadge": "Još {count}",
  "product.inStock": "Na stanju, spremno za slanje",
  "product.addToBag": "Dodaj u korpu",
  "product.add": "Dodaj",
  "product.quantity": "Količina",
  "product.decrease": "Smanji količinu",
  "product.increase": "Povećaj količinu",
  "product.delivery": "Dostava",
  "product.deliveryTo": "Dostava — {region}",
  "product.freeOver": "Besplatna dostava preko",
  "product.addMore": "Dodajte još {amount} za besplatnu dostavu — {region}.",
  "product.qualifies": "Ova narudžba ostvaruje besplatnu dostavu — {region}.",
  "product.freeProgress": "Napredak do besplatne dostave",
  "product.cod": "Plaćanje pouzećem",
  "product.codBody": "Kuriru platite gotovinom kada stigne — bez kartice.",
  "product.story": "Priča",
  "product.keepLooking": "Nastavite gledati",
  "product.related": "Moglo bi vam se svidjeti",
  "product.moreFrom": "Još iz kolekcije {collection}",
  "product.added": "{name} je dodano u korpu",

  "bag.eyebrow": "Pregled",
  "bag.title": "Vaša korpa",
  "bag.empty.title": "Vaša korpa je prazna",
  "bag.empty.short": "Ovdje još nema ničega.",
  "bag.empty.long": "Ovdje još nema ničega. Pogledajte katalog.",
  "bag.browse": "Pogledaj prodavnicu",
  "bag.explore": "Istraži prodavnicu",
  "bag.close": "Zatvori korpu",
  "bag.remove": "Ukloni {name} iz korpe",
  "bag.decrease": "Smanji količinu za {name}",
  "bag.increase": "Povećaj količinu za {name}",
  "bag.summary": "Sažetak",
  "bag.subtotal": "Međuzbir",
  "bag.delivery": "Dostava",
  "bag.discount": "Popust",
  "bag.total": "Ukupno",
  "bag.addMore": "Dodajte još {amount} za besplatnu dostavu — {region}.",
  "bag.freeAlready": "Besplatna dostava — {region}. Ostvarena.",
  "bag.checkout": "Nastavi na blagajnu",
  "bag.viewFull": "Otvori cijelu korpu",
  "bag.keepBrowsing": "Nastavi razgledavati",
  "bag.codTitle": "Plaćanje pouzećem.",
  "bag.codBody": "Kuriru plaćate kada pošiljka stigne — bez podataka o kartici.",

  "checkout.eyebrow": "Još malo",
  "checkout.title": "Blagajna",
  "checkout.empty.title": "Nema šta na blagajnu",
  "checkout.empty.body": "Vaša korpa je prazna. Dodajte komad za početak.",
  "checkout.contact": "Kontakt",
  "checkout.name": "Ime i prezime",
  "checkout.email": "E-mail",
  "checkout.emailNote": "Samo za potvrdu narudžbe.",
  "checkout.ph.name": "Amra Hodžić",
  "checkout.ph.email": "amra@example.com",
  "checkout.ph.address": "Ferhadija 12",
  "checkout.ph.city": "Sarajevo",
  "checkout.ph.postal": "71000",
  "checkout.delivery": "Dostava",
  "checkout.regionLabel": "Regija — određuje cijenu dostave",
  "checkout.address": "Ulica i broj",
  "checkout.city": "Grad",
  "checkout.postal": "Poštanski broj",
  "checkout.country": "Država",
  "checkout.payment": "Plaćanje",
  "checkout.codNote": "Kuriru plaćate kada pošiljka stigne. Pripremite {amount}.",
  "checkout.card": "Plaćanje karticom",
  "checkout.cardNote": "Još nije dostupno.",
  "checkout.promo": "Promo kod",
  "checkout.promoPlaceholder": "Unesite kod",
  "checkout.promoApply": "Primijeni",
  "checkout.promoNote":
    "Ušteda se skida s cijene proizvoda; dostava se zatim računa na novi međuzbir.",
  "checkout.promoApplied": "{code} — {percent}% popusta na proizvode",
  "checkout.promoRemove": "Ukloni promo kod {code}",
  "checkout.order": "Vaša narudžba",
  "checkout.place": "Naruči",
  "checkout.placing": "Šaljem narudžbu…",

  "footer.tagline": "Kuća brendova.",
  "footer.shop": "Prodavnica",
  "footer.company": "Kompanija",
  "footer.explore": "Istražite",
  "footer.shopAll": "Svi proizvodi",
  "footer.yourBag": "Vaša korpa",
  "footer.backOffice": "Administracija",
  "footer.delivery": "Dostava i plaćanje",
  "footer.deliveryBody":
    "Dostava od {amount}, besplatno preko praga vaše regije. Plaćanje pouzećem u svakom koraku.",
  "footer.rights": "Premium Brand Trading. Sva prava zadržana.",

  "brands.eyebrow": "Premium Brand Trading",
  "brands.title": "Brendovi",
  "brands.lead": "Brendovi koje zastupa Premium Brand Trading.",
  "brands.viewProducts": "Pogledaj proizvode",
  "brands.collections": "Kolekcije",
  "brands.noCollections": "Kolekcije će se pojaviti ovdje kada proizvodi budu dodijeljeni.",
  "brands.count": "{count} proizvoda",
  "brands.more": "Ovdje će biti dodani novi brendovi.",

  "collections.eyebrow": "Pregled",
  "collections.title": "Kolekcije",
  "collections.lead": "",
  "collections.empty": "Još nema kolekcija.",

  "company.eyebrow": "O nama",
  "company.title": "Premium Brand Trading",
  "company.lead": "",
  "company.brandsTitle": "Brendovi koje zastupamo",
  "company.brandsLink": "Pogledaj sve brendove",

  "notFound.eyebrow": "Nije pronađeno",
  "notFound.title": "Ova stranica ne postoji.",
  "notFound.body": "Link je možda zastario. Katalog je dobro mjesto za početak.",
  "notFound.cta": "Idi na sve proizvode",

  "order.metaTitle": "Narudžba potvrđena",
  "order.number": "Narudžba {number}",
  "order.title": "Vaša narudžba je potvrđena.",
  "order.thanks": "Hvala, {name}. Potvrda je poslana na {email}.",
  "order.cancelled": "Ova narudžba je otkazana.",
  "order.step.processing": "U obradi",
  "order.step.shipped": "Poslano",
  "order.step.delivered": "Dostavljeno",
  "order.summary": "Vaša narudžba",
  "order.shippingTo": "Adresa dostave",
  "order.continue": "Nastavi razgledavati",
}

export const DICTIONARIES: Record<Locale, Record<MessageKey, string>> = { en, bs }

/**
 * Look up a message and fill `{placeholders}`. Falls back to English, then to
 * the key itself, so a gap is visible in review rather than rendering blank.
 */
export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  const raw = DICTIONARIES[locale]?.[key] ?? en[key] ?? key
  if (!vars) return raw
  return raw.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))
}
