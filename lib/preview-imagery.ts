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
 * Selection rules applied when choosing them:
 *   · only EGAN's OWN collections (Notting Hill, Smile, Giramondo) and their
 *     atelier photography are used in editorial slots
 *   · the licensed-character banners on that site (Winnie the Pooh, Stitch,
 *     Flintstones) were deliberately NOT downloaded — using someone else's
 *     licensed artwork as decorative UI is exactly what the brief forbids
 *   · Disney- and Marvel-branded PACKAGING shots were downloaded, reviewed on a
 *     contact sheet, and then deleted: a box carrying another company's logo is
 *     that company's branding, not product photography
 *   · product photography is used as product photography, never as decoration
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
 * Read from the environment rather than declared, and read as a SERVER
 * variable: no `NEXT_PUBLIC_` prefix, so the value is never inlined into a
 * client bundle. If this module is ever reached from a client component the
 * lookup yields undefined and the switch fails to OFF — the direction a safety
 * switch has to fail in.
 */
export const PREVIEW_IMAGERY = process.env.PREVIEW_IMAGERY === "true"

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
 * Editorial slots. Each is a SLOT, so an approved image drops into the matching
 * table in lib/imagery.ts and outranks whatever is here.
 *
 * Typed as Partial on purpose: absence has to be expressible, or the resolver
 * cannot be written to survive it.
 */
export const EDITORIAL_COMPS: Partial<Record<EditorialSlot, SiteImage>> = PREVIEW_IMAGERY
  ? {
      /**
       * The hero. An atelier shot: two hands carving a small ceramic figure on a
       * turntable, warm light, real depth of field. It carries craft, human warmth
       * and a small charming object all at once — which is the whole brief in one
       * frame, and it contains no licensed artwork.
       */
      hero: { src: `${P}/P1311378.jpg`, fit: "cover", crop: "room" },
      /**
       * The collection-in-focus lead, and the single most on-brief image in the
       * set: a breakfast table in morning light — real fruit, real linen, warm
       * wood — where the Disney association is carried ENTIRELY by the products
       * sitting on it. Nobody had to put a character into the interface.
       *
       * It sits in the collection-in-focus block because that block IS product
       * presentation ("here is a collection, here are its pieces"), which is the
       * one context the brief allows licensed artwork in. Never a decorative banner.
       */
      focus: {
        src: `${P}/183013_3_1616d881-6ed2-4098-91e2-c33a419cc8a2.jpg`,
        fit: "cover",
        crop: "room",
      },
      /** The editorial scene card on the Selected shelf. Tableware in a warm interior. */
      scene: { src: `${P}/NottingHill_Egan.jpg`, fit: "cover", crop: "room" },
      /** The atmosphere band. A domestic kitchen in daylight — a real room. */
      atmosphere: {
        src: `${P}/Egan_SMILE_Barattoli_sito_web.jpg`,
        fit: "cover",
        crop: "room",
      },
    }
  : {}

/** Collection doorways — lifestyle, one per world. Keyed lower-case. */
export const COLLECTION_COMPS: Record<string, SiteImage> = PREVIEW_IMAGERY
  ? {
      heirlooms: { src: `${P}/Notting-Hill-menu.jpg`, fit: "cover", crop: "room" },
      collectibles: { src: `${P}/Giramondo_menu.jpg`, fit: "cover", crop: "room" },
      wearables: {
        src: `${P}/smile_e87abd76-fa1f-40a7-b41a-b83f771b6b89.jpg`,
        fit: "cover",
        crop: "room",
      },
    }
  : {}

/**
 * Products. All cut-outs on white, hence `fit: "contain"` throughout — see the
 * note at the top of this file.
 */
export const PRODUCT_COMPS: Record<string, SiteImage> = PREVIEW_IMAGERY
  ? {
      "heritage-storybook": { src: `${P}/183013.jpg`, fit: "contain" },
      "spinning-teacup-ornament": { src: `${P}/135005.jpg`, fit: "contain" },
      "castle-snow-globe": { src: `${P}/130013.jpg`, fit: "contain" },
      "celestial-ears": { src: `${P}/136042.jpg`, fit: "contain" },
      "enchanted-pin-set": { src: `${P}/135011.jpg`, fit: "contain" },
      "starlight-tumbler": { src: `${P}/135010.jpg`, fit: "contain" },
    }
  : {}

/**
 * IN-CONTEXT shots, for the brand band only.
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
      // Hands lifting a piece out of its box in a kitchen — the only comp with a
      // person in it, and the one that earns the largest lit frame.
      "heritage-storybook": { src: `${P}/135011_3.jpg`, fit: "cover", crop: "room" },
      // A dressed table with a vase behind it.
      "spinning-teacup-ornament": { src: `${P}/135005_3.jpg`, fit: "cover", crop: "room" },
      // An open set with flowers alongside.
      "starlight-tumbler": {
        src: `${P}/135004_3_0ec162eb-fa5c-4e7f-b9d2-f68f4d2f6b51.jpg`,
        fit: "cover",
        crop: "room",
      },
    }
  : {}
