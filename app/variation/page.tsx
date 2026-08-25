import HomePage from "../(shop)/page"

/**
 * /variation — now an ALIAS of the real homepage.
 *
 * This route existed so a design candidate could be opened beside the live site
 * and compared. That candidate was approved and promoted: `app/(shop)/page.tsx`
 * IS the design, rendering real catalogue data through the real shop shell.
 *
 * So there is nothing left here to implement. Rather than keep a second copy of
 * the homepage — which would drift within a week, and which is exactly the
 * failure mode the promotion was meant to end — the route renders the canonical
 * component. Any change to the homepage appears at both URLs by construction,
 * and the two can still be opened side by side to confirm it.
 *
 * It is safe to delete this directory. Nothing in the codebase links to
 * /variation; it is kept only so the review link the client has still resolves.
 */

// Re-declared rather than re-exported: Next reads segment config off the
// module's own AST, so it has to be a literal in this file.
export const dynamic = "force-dynamic"

// The only intentional difference between the two routes — so the browser tab
// says which URL is open during a side-by-side review.
export const metadata = { title: "Variation" }

export default HomePage
