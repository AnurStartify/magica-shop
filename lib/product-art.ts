// Focal crops for the catalogue photography.
//
// The renders are 1024x1024 lifestyle photographs, not cut-out product shots:
// the piece sits in a styled scene with a lot of room around it. Measured
// against the source files, the product occupies between 27% and 86% of the
// canvas — the snow globe fills 70% of its frame's height, the tumbler 63%, the
// pin set 27%. Dropping those into a frame at 1:1 is what made the shop look
// like "a small picture floating inside a big decorative container": the empty
// space is inside the JPEG, so no amount of changing the frame's padding,
// aspect ratio or object-fit could ever remove it.
//
// The fix is a crop, not a resize. Each entry recentres the subject and then
// zooms about the frame's centre until the product fills the frame — the same
// thing a photo editor would do, expressed as a transform so the source files
// are untouched.
//
// The numbers were derived from each image's subject bounding box:
//
//   tx, ty   0.5 − subjectCentre, so the subject lands on the frame's centre
//   zoom     chosen ≤ 1 / subjectSize, so the product is never cut, and
//            ≥ 0.5 / (0.5 − |t|), so the recentred image still covers the frame
//
// An image with no entry renders untouched (centred, no zoom), so uploading a
// new product is never blocked on measuring it — it simply does not get a
// focal crop until someone adds one.

export type FocalCrop = {
  /** Uniform zoom about the frame centre. 1 = the whole photograph. */
  zoom: number
  /** Recentring offset, as a fraction of the frame. */
  tx: number
  ty: number
}

const CROPS: Record<string, FocalCrop> = {
  // Globe + base span y 0.19–0.89 and x 0.25–0.76.
  "castle-snow-globe": { zoom: 1.25, tx: -0.005, ty: -0.04 },
  // Tumbler with its straw: x 0.37–0.70, y 0.19–0.82.
  "starlight-tumbler": { zoom: 1.4, tx: -0.035, ty: -0.005 },
  // Ears are wide — x 0.10–0.90 — so width is what limits the zoom.
  "celestial-ears": { zoom: 1.1, tx: 0, ty: -0.03 },
  // Three pins in a row: x 0.09–0.84, and only y 0.36–0.63 tall.
  "enchanted-pin-set": { zoom: 1.15, tx: 0.035, ty: 0.005 },
  // The book already fills x 0.07–0.93; it needs recentring, not zoom.
  "heritage-storybook": { zoom: 1.06, tx: 0, ty: -0.025 },
  // Cup x 0.32–0.68, y 0.38–0.75, with the ribbon running up to y 0.06. The
  // zoom is held at 1.22 so the bow stays inside the frame.
  "spinning-teacup-ornament": { zoom: 1.22, tx: 0, ty: 0.06 },
}

const NEUTRAL: FocalCrop = { zoom: 1, tx: 0, ty: 0 }

/* -------------------------------------------------------------------------- */
/*  Editorial scale                                                           */
/* -------------------------------------------------------------------------- */

/**
 * How large a slot an image may take.
 *
 *   "lead"     may carry the hero and the brand band's large frame. Reserved
 *              for files with NO licensed character, mark or silhouette in
 *              them, verified by eye. A human sets this; nothing computes it.
 *   "support"  second choice when no lead is available.
 *   "grid"     product-card scale only. The DEFAULT, so an unreviewed upload
 *              can never be promoted into a monument by accident.
 *
 * WHY THIS EXISTS. At card scale a licensed product is merchandise — that is
 * what the shop sells, and showing it is the point. At 700px, or inside the
 * arch, or as the anchor of a full-bleed band, the same picture stops being
 * merchandise and becomes a MOTIF, and we have no right to use these characters
 * as motifs. This table is that distinction, mechanised, so that it does not
 * depend on anyone remembering it at the moment they pick a hero image.
 */
export type EditorialScale = "lead" | "support" | "grid"

const EDITORIAL: Record<string, EditorialScale> = {
  // Gilt-embossed oxblood storybook on linen. No IP, the most luxurious object
  // in the catalogue, and a BOOK — the most legible children's signal available
  // anywhere in this set without photographing a child.
  "heritage-storybook": "lead",
  // Porcelain and gold suspended from a ribbon in a gold-lit scene. No IP, and
  // the only image in which an object hangs in air.
  "spinning-teacup-ornament": "lead",
  // Castle line-art engraved on the vessel: unremarkable as a product, a
  // skyline at monument scale.
  "starlight-tumbler": "support",
  // Contains a spired castle. Card scale only.
  "castle-snow-globe": "grid",
  // An ears silhouette. Card scale only, and never inside the arch.
  "celestial-ears": "grid",
  // A lamp, a glass slipper and a rose under a bell jar. Card scale only.
  "enchanted-pin-set": "grid",

  /* ---------------------------------------------------------------------
     PREVIEW PHOTOGRAPHY (lib/preview-catalogue.ts).

     Inert in production: no file is named this way there, so these entries
     never match and nothing on the live site can reach them. They exist so
     that the approved composition — one scene, three plates on the Selected
     shelf — survives the preview content overlay instead of silently
     collapsing to a uniform four-up, which is what happened when every
     preview filename fell through to the "grid" default.

     Every judgement below was made by opening the file and looking at it,
     against the same rule as the entries above: at lead scale a licensed
     product stops being merchandise and becomes a motif.
     --------------------------------------------------------------------- */

  // Rooms. A table, real light, the product standing on it — the whole
  // reason the lead tier exists. Character artwork appears only at the size
  // it is printed on the object.
  "eg-lifestyle-winnie-table": "lead",
  "eg-lifestyle-winnie-hunny": "lead",
  "eg-lifestyle-nani-table": "lead",
  "eg-lifestyle-notting-hill": "lead",

  // Notting Hill packshots: EGAN's own pattern, stripes and scallops, no
  // licensed character anywhere on them. Safe at any size.
  "eg-nh-set2-mug-blu-verde": "lead",
  "eg-nh-tisaniera": "lead",

  // Licensed packshots. Each is a single character filling most of the
  // object — a metre-wide Pooh face or Doc's spectacles is a motif, not
  // merchandise. Card scale only.
  "eg-pooh-cookie-jar": "grid",
  "eg-pooh-led-lamp-green": "grid",
  "eg-pooh-serving-plate": "grid",
  "eg-nani-mug-doc": "grid",
  "eg-nani-bowl-dopey": "grid",
  "eg-nani-cappuccino-happy": "grid",
}

const RANK: Record<EditorialScale, number> = { lead: 0, support: 1, grid: 2 }

export function editorialScale(src?: string | null): EditorialScale {
  if (!src) return "grid"
  const file = src.split("/").pop() ?? ""
  const key = file.replace(/\.[a-z0-9]+$/i, "")
  return EDITORIAL[key] ?? "grid"
}

/** Lead-eligible first, original order preserved within a tier. Stable sort. */
export function byEditorialScale<T extends { imageUrl: string }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) => RANK[editorialScale(a.imageUrl)] - RANK[editorialScale(b.imageUrl)],
  )
}

/** The focal crop for an image URL, or a neutral one if it has no entry. */
export function focalCrop(src: string | undefined | null): FocalCrop {
  if (!src) return NEUTRAL
  const file = src.split("/").pop() ?? ""
  const key = file.replace(/\.[a-z0-9]+$/i, "")
  return CROPS[key] ?? NEUTRAL
}

/**
 * The crop as a CSS transform.
 *
 * `scale()` before `translate()` is deliberate: the translation is then applied
 * in the image's own coordinates and scaled with it, which makes tx/ty a plain
 * "move the subject to the middle" offset that does not have to be recomputed
 * when the zoom changes.
 */
export function focalTransform(crop: FocalCrop): string | undefined {
  if (crop.zoom === 1 && crop.tx === 0 && crop.ty === 0) return undefined
  return `scale(${crop.zoom}) translate(${(crop.tx * 100).toFixed(2)}%, ${(crop.ty * 100).toFixed(2)}%)`
}

/**
 * THE DEFAULT FIT FOR AN IMAGE, decided by the image rather than by the caller.
 *
 * `ProductFrame` defaults to `fit="cover"`, which is right for the catalogue's
 * own renders — they are objects photographed in rooms, and they are meant to
 * fill the frame. It is wrong for a CUT-OUT ON PURE WHITE: cover crops the
 * object and merges its white ground into the card.
 *
 * The homepage never hit this, because it resolves pictures through
 * lib/imagery.ts and that layer carries an explicit `fit` beside every image.
 * The catalogue grid, the product page and the bag do not — they render
 * `product.imageUrl` straight — so with the preview content overlay on they
 * would have shown six cut-outs cropped inside 4:5 frames.
 *
 * Rather than thread a fit through every one of those call sites, the policy
 * lives here beside the other per-image policies (focal crop, editorial scale),
 * and `ProductFrame` consults it when the caller has no opinion. An explicit
 * `fit` prop always wins.
 *
 * The rule is a filename convention, which is deliberate and is the same
 * mechanism `focalCrop` and `editorialScale` already use: files under the
 * preview folder named `eg-*` are the verified EGAN packshots, and every one of
 * them is a cut-out. Nothing in production is named that way, so in production
 * this returns undefined for everything and no frame moves.
 */
export function defaultFit(src?: string | null): "cover" | "contain" | undefined {
  if (!src) return undefined
  const file = src.split("/").pop() ?? ""
  // Lifestyle shots are rooms and must still fill their frame.
  if (file.startsWith("eg-lifestyle-")) return undefined
  return file.startsWith("eg-") ? "contain" : undefined
}
