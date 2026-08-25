import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * The house type scale, declared as `--text-*` tokens in app/globals.css.
 *
 * tailwind-merge has to be told about these explicitly. Out of the box it sees
 * `text-body` and assumes it is a text COLOUR — the `text-{color}` group
 * matches any unknown suffix — so merging `cn("text-primary-foreground", …)`
 * with a call site that passes `text-body` silently drops the colour and the
 * element falls back to inheriting `--foreground`.
 *
 * That is not theoretical: it painted the "Add to bag" label near-black on the
 * near-black primary button, which is invisible. Registering the scale under
 * `font-size` makes these conflict with each other and with `text-sm` /
 * `text-lg`, and stop conflicting with colours.
 *
 * Any new step added to the `--text-*` block in globals.css must be added here
 * too.
 */
const FONT_SIZES = [
  'text-eyebrow',
  'text-caption',
  'text-meta',
  'text-body',
  'text-lead',
  'text-subhead',
  'text-h3',
  'text-h2',
  'text-h1',
  'text-display',
]

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': FONT_SIZES,
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
