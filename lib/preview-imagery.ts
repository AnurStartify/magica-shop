import { existsSync } from "node:fs"
import { join } from "node:path"

import type { EditorialSlot, SiteImage } from "./imagery"

/**
 * PROTOTYPE IMAGERY — the temporary layer, and the only temporary layer.
 *
 * ============================================================================
 * THESE ARE NOT OUR ASSETS. THEY MUST NOT REACH PRODUCTION.
 * ============================================================================
 *
 * The files under `public/egan-preview/` were fetched from the EGAN reference
 * site as COMPS, so the approved design could be judged against the kind of
 * photography the real brand actually publishes rather than against six
 * AI-rendered placeholders. That folder is gitignored and is never committed.
 *
 * This file holds NOTHING BUT those comps and the switch that gates them. The
 * resolver that used to live here — the part the storefront actually calls —
 * moved to lib/imagery.ts, which is permanent. That split is what makes this
 * file deletable in one move: fill the approved tables in lib/imagery.ts,
 * delete this file and `public/egan-preview/`, drop the import at the top of
 * lib/imagery.ts. No call site, component or layout changes.
 *
 * The module used to live under `app/variation/` and was safe there by
 * construction: a prototype route could depend on whatever it liked. The
 * approved design is now the REAL homepage, so the boundary has to hold by
 * design rather than by location. Three rules do that:
 *
 *   1. OFF BY DEFAULT. `PREVIEW_IMAGERY` is read from the environment and is
 *      false unless a developer opts in locally, so a clean checkout, a CI
 *      build and every deploy render the catalogue's own photography with no
 *      code change, no file to delete and nothing to remember. It was a
 *      hard-coded `true` until now, which made production safety depend on
 *      somebody editing one line at exactly the right moment — the class of
 *      safeguard that works until the one release where it doesn't.
 *   2. EVERY SLOT HAS A FALLBACK. This was not true when the module sat under
 *      `app/variation/` — the four editorial slots (hero, scene, focus,
 *      atmosphere) passed their comp straight into `ProductFrame` with no `??`,
 *      so the header's own claim that deleting the folder "falls straight back
 *      to the catalogue" was false: a clean checkout would have rendered the
 *      real homepage with four blank frames, including a full-bleed 21:9 band.
 *      `editorialImage()` in lib/imagery.ts is what makes the claim true.
 *   3. ONE CONSUMER. Nothing imports this file except lib/imagery.ts, so the
 *      blast radius of deleting it is one import line.
 *
 * TURNING IT ON FOR A LOCAL DESIGN REVIEW
 *
 *   Put this in `.env.local` — gitignored, never deployed — and restart
 *   `next dev`:
 *
 *       PREVIEW_IMAGERY=true
 *
 *   Anything else (unset, "1", "TRUE", "false") leaves it off. There is
 *   deliberately no way to switch it on from committed code, because a
 *   committed `true` is exactly what this replaced.
 *
 * BEFORE ANY PRODUCTION DEPLOY
 *
 *   The default protects the RENDER. It does not protect the ARTEFACT:
 *   `public/` is copied verbatim into the build output, so a deploy taken from
 *   a working tree that still holds `public/egan-preview/` ships those files
 *   even though no route links to them. Delete the folder before building on a
 *   machine that has it. Gitignore protects the git path only.
 *
 * SELECTION RULES, as actually applied.
 *
 *   · every packshot is the image from that product's OWN EGAN page, taken from
 *     the same OpenGraph block as its name and price, and then opened and
 *     looked at. A name can therefore not end up over another product's
 *     photograph, which is the failure this set was rebuilt to remove: the
 *     previous mapping had EGAN's Notting Hill serving tray filed under a
 *     product called "Starlight Tumbler".
 *   · licensed characters appear only as PRODUCT PRESENTATION — a packshot of a
 *     licensed product, or that product photographed on a real table. Winnie the
 *     Pooh and the Seven Dwarfs are licensed collections and their PRODUCT
 *     photography is used here on exactly that basis.
 *   · the licensed character KEY-ART BANNERS on that site were deliberately not
 *     downloaded and are not used. Someone else's licensed artwork as decorative
 *     UI is what the brief forbids; a photograph of a plate we would be selling
 *     is not that.
 *   · Disney- and Marvel-branded PACKAGING shots were downloaded, reviewed on a
 *     contact sheet, and then deleted: a box carrying another company's logo is
 *     that company's branding, not product photography.
 *
 * WHAT THIS EXERCISE REVEALED, and the reason `fit` exists at all
 *
 * EGAN's product shots are CUT-OUTS ON PURE WHITE. Our product frames use
 * `object-cover` inside a 4:5 card on an alabaster ground — which crops a
 * cut-out badly and merges its white background into the card. So every
 * packshot below declares `fit: "contain"`, which is what ProductFrame's `fit`
 * prop was built for. That finding is worth more than the comps themselves: the
 * frame needs a per-image fit policy the day real photography lands, and
 * lib/imagery.ts keeps that policy beside every approved asset.
 */

/**
 * THE SWITCH. False empties every table below, and the page renders from the
 * approved assets and the catalogue alone.
 *
 * It takes TWO things to be true, and the second one is not paranoia — it is
 * the fix for a real broken-image failure.
 *
 *   1. `PREVIEW_IMAGERY=true` in the environment. Read as a SERVER variable:
 *      no `NEXT_PUBLIC_` prefix, so the value is never inlined into a client
 *      bundle, and a client-side lookup yields undefined and fails to OFF.
 *   2. `public/egan-preview/` ACTUALLY EXISTS ON DISK.
 *
 * WHY (2) IS NECESSARY.
 *
 * That folder is gitignored and has never been committed — deliberately, it is
 * borrowed photography. The environment variable, however, travels: it sits in
 * a `.env.local` that gets copied to a second machine, or is set on a host, or
 * survives while the folder is cleaned. The moment the flag is on and the files
 * are not there, every single image slot on the site resolves to a path under
 * `/egan-preview/` that 404s.
 *
 * And Next's image optimiser does not fail quietly. Asked for a source it
 * cannot read it answers **400 Bad Request** with the body "The requested
 * resource isn't a valid image" — for every entry in every srcset. The browser
 * renders a broken-image icon inside a correctly-sized frame, on all 142 images
 * of the home page at once. That is a whole storefront of broken pictures
 * caused by one variable being true on a machine that has no pictures.
 *
 * A switch that says "the borrowed imagery is on" must therefore mean "the
 * borrowed imagery is actually here". If it is not, this resolves false, and
 * the entire site falls back to the committed catalogue — the same path
 * production already takes every day. Fail-safe, not fail-broken. Nothing is
 * hidden and no placeholder is substituted: the real, committed photograph is
 * shown instead of a picture that does not exist.
 *
 * The check runs ONCE, at module load, on the server only. This module is
 * server-only by construction — every importer of it and of lib/imagery.ts,
 * lib/preview-catalogue.ts, lib/worlds.ts and lib/products.ts is a server
 * component, and the three client components that touch lib/products.ts do so
 * with `import type`, which erases.
 */
const PREVIEW_DIR = join(process.cwd(), "public", "egan-preview")

function previewAssetsPresent(): boolean {
  try {
    return existsSync(PREVIEW_DIR)
  } catch {
    // A runtime with no filesystem is a runtime that cannot serve these files
    // either, so absence is the correct answer rather than an error.
    return false
  }
}

const PREVIEW_REQUESTED = process.env.PREVIEW_IMAGERY === "true"
const PREVIEW_AVAILABLE = PREVIEW_REQUESTED && previewAssetsPresent()

export const PREVIEW_IMAGERY = PREVIEW_AVAILABLE

/**
 * The one case worth a line in the log: somebody asked for the preview imagery
 * and it is not on this machine. Silent fallback would be correct behaviour and
 * a confusing afternoon — the page would look right but not look like the
 * design review, with no clue why.
 */
if (PREVIEW_REQUESTED && !PREVIEW_AVAILABLE) {
  console.warn(
    "[preview-imagery] PREVIEW_IMAGERY=true but public/egan-preview/ is not on disk — " +
      "falling back to the catalogue. That folder is gitignored and never committed, " +
      "so a fresh clone will not have it. Without this fallback every image on the " +
      "site would render as a broken-image icon (the optimiser returns 400 for a " +
      "missing source).",
  )
}

/**
 * A loud line in the server log if the comps are ever enabled in a production
 * build. It cannot stop a deliberate misconfiguration; it makes one visible in
 * our own logs on the first request rather than in a client's browser.
 */
if (PREVIEW_IMAGERY && process.env.NODE_ENV === "production") {
  console.warn(
    "[preview-imagery] PREVIEW_IMAGERY=true in a production build — the borrowed " +
      "EGAN reference comps are being served. Unset it and delete public/egan-preview/.",
  )
}

const P = "/egan-preview"

/**
 * Editorial slots, now drawn from the collection that LEADS the page.
 *
 * The hero and the collection-in-focus block both carry the hero world's name,
 * so both must carry the hero world's photography — a Winnie the Pooh heading
 * over an unrelated atelier shot is the same mistake as a name over the wrong
 * packshot, only larger. Winnie the Pooh leads (see PREVIEW_WORLDS in
 * lib/preview-catalogue.ts), so hero and focus are both from that collection,
 * and they are two DIFFERENT photographs rather than one used twice.
 *
 * All four are product-in-context shots from EGAN's own lifestyle photography:
 * a real table, real light, the product on it. That is product presentation,
 * which is the one context the brief allows licensed artwork in. None of the
 * licensed character key-art banners on their site was downloaded or used.
 */
export const EDITORIAL_COMPS: Partial<Record<EditorialSlot, SiteImage>> = PREVIEW_IMAGERY
  ? {
      /**
       * The hero. A breakfast table from above: the Winnie the Pooh serving
       * plate with fruit and toast on it, a teapot, an open book, warm wood.
       * The Disney association is carried entirely by the objects on the table
       * — nobody had to put a character into the interface.
       */
      hero: {
        src: `${P}/eg-lifestyle-winnie-table.jpg`,
        fit: "cover",
        crop: "room",
        // Square file. On desktop the frame is square too, so nothing is lost.
        // On a phone it is 4:5 and 20% of the height goes; the plate sits just
        // below centre, so the crop is biased up — it spends the loss on the
        // wooden table at the foot rather than on the teapot and the yoghurt.
        position: "50% 46%",
      },
      /**
       * The collection-in-focus lead. Same collection, different table: a honey
       * pot with its bee finial, a dessert plate, kiwi and clementine.
       * Deliberately not the hero's photograph — the two blocks are two screens
       * apart and reusing one shot reads as a shortage of pictures.
       */
      focus: {
        src: `${P}/eg-lifestyle-winnie-hunny.jpg`,
        fit: "cover",
        crop: "room",
        // Square file into a 4:3 / 5:4 frame, so height is what goes. The honey
        // pot and the dessert plate sit in the lower middle; centring cut the
        // plate's bottom edge. Anchored low enough to keep the whole plate and
        // the pot's bee finial, high enough to keep the nut bowl in shot.
        position: "50% 56%",
      },
      /** The editorial scene card on the Selected shelf. Notting Hill tableware, warm interior. */
      scene: {
        src: `${P}/NottingHill_Egan.jpg`,
        fit: "cover",
        crop: "room",
        // The widest file in the set (2:1) in the widest frame on the page.
        // Even at 7:5 roughly a third of the width goes, and the two cups sit
        // centre-LEFT with the tray running right — so a centred crop clipped
        // the green cup's handle. Anchored slightly left keeps both cups and
        // the tray's scalloped edge, and on a phone (4:5) it keeps the green
        // cup whole instead of splitting the pair.
        position: "44% 50%",
      },
      /** The atmosphere band. A domestic kitchen in daylight — a real room, no type over it. */
      atmosphere: {
        src: `${P}/Egan_SMILE_Barattoli_sito_web.jpg`,
        fit: "cover",
        crop: "room",
        // 2.5:1, so at 21:9 it is very nearly native and this does nothing.
        // It earns its place on narrow screens, where the frame is far taller
        // than the file and the jars would otherwise drift off-centre.
        position: "50% 45%",
      },
    }
  : {}

/**
 * Collection doorways — one lifestyle photograph per real collection, keyed
 * lower-case on the name the content overlay gives it.
 *
 * A doorway is an arch onto a world, so it needs a ROOM. A cut-out packshot on
 * pure white inside a tinted arch reads as a white card standing in a doorway,
 * which is why these are all product-in-context and never the packshots below.
 */
export const COLLECTION_COMPS: Record<string, SiteImage> = PREVIEW_IMAGERY
  ? {
      // A dressed table from above: Seven Dwarfs plates and bowls on linen.
      "sette nani": {
        src: `${P}/eg-lifestyle-nani-table.jpg`,
        fit: "cover",
        crop: "room",
        // Square file, square doorway ("distant"). Near-native; the nudge left
        // keeps the Seven Dwarfs charger whole rather than shaving its rim.
        position: "47% 50%",
      },
      // EGAN's own menu image for the collection.
      "notting hill": {
        src: `${P}/eg-lifestyle-notting-hill.jpg`,
        fit: "cover",
        crop: "room",
        // 4:5 file in the 4:5 "near" doorway — native, nothing cropped at all.
        // Left here explicitly so a later doorway change is a visible decision
        // rather than a silent re-crop of a photograph that currently fits.
        position: "50% 50%",
      },
      // The third Winnie table, so no photograph appears twice on the page.
      "winnie the pooh": {
        src: `${P}/183013_3_1616d881-6ed2-4098-91e2-c33a419cc8a2.jpg`,
        fit: "cover",
        crop: "room",
        // Square file into the tall "portal" doorway (3:4), so a quarter of the
        // width goes. The plate is centred and the open book on the right is
        // the first thing a centred crop loses; holding the anchor central
        // keeps the plate whole, which is the object that has to survive.
        position: "50% 48%",
      },
    }
  : {}

/**
 * Packshots, keyed by DATABASE SLUG — the same key the content overlay uses, so
 * a product's name and its photograph are set from one row and cannot drift
 * apart. Each was taken from that product's own EGAN page, then opened and
 * looked at to confirm it shows the object its name claims.
 *
 * All are cut-outs on pure white, hence `fit: "contain"` throughout: our frames
 * are 4:5 on an alabaster ground, and `object-cover` on a cut-out crops the
 * object and merges its white background into the card.
 */
export const PRODUCT_COMPS: Record<string, SiteImage> = PREVIEW_IMAGERY
  ? {
      // Winnie the Pooh Cookie Jar — lidded ceramic jar, Pooh and Piglet.
      "heritage-storybook": { src: `${P}/eg-pooh-cookie-jar.jpg`, fit: "contain" },
      // Winnie the Pooh LED Lamp Green — shade and green base, shown twice.
      "spinning-teacup-ornament": { src: `${P}/eg-pooh-led-lamp-green.jpg`, fit: "contain" },
      // Mug Doc — tapered mug, Doc in his green cap and glasses.
      "celestial-ears": { src: `${P}/eg-nani-mug-doc.jpg`, fit: "contain" },
      // Bowl Dopey — conical bowl, Dopey ("Cucciolo") in watercolour.
      "enchanted-pin-set": { src: `${P}/eg-nani-bowl-dopey.jpg`, fit: "contain" },
      // Set 2 Mug Blu E Verde Notting Hill — the pair, blue and green stripes.
      "starlight-tumbler": { src: `${P}/eg-nh-set2-mug-blu-verde.jpg`, fit: "contain" },
      // Tisaniera Notting Hill — striped tisane mug with lid and infuser.
      "castle-snow-globe": { src: `${P}/eg-nh-tisaniera.jpg`, fit: "contain" },
    }
  : {}

/**
 * IN-CONTEXT shots, for the dark brand band only.
 *
 * The band is a dark room with one light in it. Cut-out packshots on white read
 * there as white stickers pasted onto plum — precisely the failure the band was
 * rebuilt to remove. These are pieces photographed on a real surface, so they
 * have a ground to stand on and a foot that can sink into the night.
 *
 * A finding worth keeping: the BAND needs lifestyle frames and the GRID needs
 * cut-outs. One catalogue, two registers.
 */
export const IN_CONTEXT_COMPS: Record<string, SiteImage> = PREVIEW_IMAGERY
  ? {
      /**
       * THE DOMINANT FRAME'S PHOTOGRAPH, and the one the whole cluster is
       * judged against. It is a 4:5 file in a 4:5 frame: NOTHING IS CROPPED.
       * That is the entire reason this frame reads as an editorial photograph
       * and the others read as product cards — the garden through the window,
       * the wheat in the vase, the toast at the edge and the linen runner all
       * survive, so the eye is given a room rather than an object.
       */
      /**
       * THE DOMINANT FRAME — and the only photograph on the site with a person
       * in it, which is why it earns the largest lit frame rather than a
       * supporting one.
       *
       * A hand lifting a Notting Hill sugar bowl out of its striped gift box:
       * flowers, a stack of books, a perfume bottle on a wooden table. It reads
       * as GIVING — the moment a present is opened — and that is the register
       * the brief is actually asking for. Every other image in the set is
       * objects on a table with nobody there; a page of them is beautifully
       * photographed inventory. One human hand turns the same shelf into
       * somebody's home.
       *
       * It is also the answer to "children's brand without cartoon UI": a gift
       * being unwrapped says childhood and occasion without a single character,
       * star or graphic entering the interface.
       *
       * Square file into a 4:5 frame, so 20% of the height goes. Anchored just
       * above centre because the hand enters top-left and the box sits low —
       * centring clipped the fingers, which are the whole point of the picture.
       */
      "starlight-tumbler": {
        src: `${P}/135011_3.jpg`,
        fit: "cover",
        crop: "room",
        position: "50% 45%",
      },
      /**
       * WAS THE WORST CROP ON THE PAGE, and it was a shape mismatch rather than
       * a bad photograph: `NottingHill_Egan.jpg` is 1600x800 — a 2:1 landscape
       * — and this frame is 4:5. Filling a 0.8 frame from a 2.0 file discards
       * SIXTY PERCENT OF THE WIDTH, which left a vertical slice through the
       * middle of a tray: both cups clipped, the book gone, the flowers gone.
       * No object-position rescues that; the file simply does not fit a
       * portrait frame.
       *
       * So the wide photograph keeps the one wide frame it has (the Selected
       * shelf's scene card, 7:5) and this slot takes a SQUARE file instead,
       * which loses 20% of its height rather than 60% of its width.
       */
      /**
       * Moved down from the dominant frame to make room for the gift moment
       * above. Still the right photograph for a Notting Hill product and still
       * native 4:5 in a 4:5 frame, so nothing is cropped.
       *
       * 183013_3 — which held this slot — is not lost: it is the Winnie the
       * Pooh doorway on /collections, so it still appears, once, where it
       * belongs to its own collection.
       */
      "castle-snow-globe": {
        src: `${P}/eg-lifestyle-notting-hill.jpg`,
        fit: "cover",
        crop: "room",
        position: "50% 50%",
      },
      "heritage-storybook": {
        src: `${P}/eg-lifestyle-winnie-table.jpg`,
        fit: "cover",
        crop: "room",
        position: "50% 46%",
      },
      "spinning-teacup-ornament": {
        src: `${P}/eg-lifestyle-winnie-hunny.jpg`,
        fit: "cover",
        crop: "room",
        position: "50% 56%",
      },
      "celestial-ears": {
        src: `${P}/eg-lifestyle-nani-table.jpg`,
        fit: "cover",
        crop: "room",
        position: "47% 50%",
      },
      "enchanted-pin-set": {
        src: `${P}/eg-lifestyle-nani-table.jpg`,
        fit: "cover",
        crop: "room",
        position: "47% 50%",
      },
    }
  : {}
