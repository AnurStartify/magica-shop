import { cn } from "@/lib/utils"

/**
 * A glint — the one decorative mark in the system.
 *
 * A four-point star, in LAVENDER rather than gold, drawn small and used two or
 * three times on a page at most. Three decisions keep it from being pixie dust:
 *
 *   lavender, not gold   a gold star reads Christmas; a lavender one reads
 *                        magic, and it ties the mark to the colour language
 *                        instead of adding a second ornament.
 *   never over product   it anchors to a typographic element — an eyebrow, the
 *                        seal — and never lands on the merchandise. Animated
 *                        marks over a £89 heirloom read as dust on the lens.
 *   rationed             this was previously a FIELD of four marks that
 *                        twinkled, rotated and scaled. A mark that appears
 *                        everywhere is wallpaper; a mark that appears twice is
 *                        a signature.
 *
 * It breathes rather than twinkles: opacity only, over nine seconds, and it is
 * simply still when the visitor has asked for reduced motion. Purely
 * ornamental, so it is hidden from assistive technology.
 */
export function Glint({
  size = 12,
  className,
  breathe = true,
}: {
  /** Edge length in px. 10–16 is the whole useful range. */
  size?: number
  className?: string
  breathe?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", breathe && "glint-breathe", className)}
    >
      {/* A four-point star with concave sides — the shape light makes, not the
          shape a sticker makes. */}
      <path
        d="M12 0 C13.1 8.4 15.6 10.9 24 12 C15.6 13.1 13.1 15.6 12 24 C10.9 15.6 8.4 13.1 0 12 C8.4 10.9 10.9 8.4 12 0 Z"
        fill="currentColor"
      />
    </svg>
  )
}
