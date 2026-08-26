import "server-only"

import { formatEur } from "@/lib/format"
import { regionLabel } from "@/lib/shipping"
import { sendEmail, type SendResult } from "@/lib/email"

/**
 * THE NEW-ORDER NOTIFICATION.
 *
 * The client's requirement, in their words: "Once the order passed on website
 * im supposed to get the order to my email and so I give it to warehouse."
 *
 * So this message has to be a PICKING DOCUMENT, not a marketing receipt. It is
 * forwarded to a warehouse by someone who should not have to log into anything
 * first, which decides everything about it:
 *
 *   · every line item with its quantity, because that is what gets picked
 *   · the full delivery address in one block, because that is what gets written
 *     on the parcel
 *   · the money broken down, because cash on delivery means the courier has to
 *     collect the exact total
 *   · a plain-text part that survives being pasted into any system
 *
 * WHAT IS DELIBERATELY NOT IN IT.
 *
 *   · STOCK. The client's rule is that quantities are internal, and an email is
 *     forwarded to third parties. Availability was already enforced server-side
 *     before the order was written; nobody downstream needs the number.
 *   · SKU / barcode. There is no such column yet — that is a schema decision
 *     being deliberately postponed. When it lands, it belongs in the item table
 *     below and nowhere else changes.
 *   · Invented copy. Every string here is operational: a label, a figure or a
 *     value the customer typed. No brand voice is written on the client's behalf.
 *
 * It reports in EUR via `formatEur` because that is the currency the order was
 * priced and stored in. The storefront's currency selector is a display
 * convenience and must not reach a document the warehouse acts on.
 */

export type NotifiableOrder = {
  orderNumber: string
  customerName: string
  customerEmail: string
  region: string
  address: string
  city: string
  postalCode: string
  country: string
  subtotalCents: number
  shippingCents: number
  discountCents: number
  promoCode: string | null
  totalCents: number
  createdAt: Date
}

export type NotifiableItem = {
  productName: string
  unitPriceCents: number
  quantity: number
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

function stamp(d: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Sarajevo",
  }).format(d)
}

export function buildOrderNotification(order: NotifiableOrder, items: NotifiableItem[]) {
  const units = items.reduce((n, i) => n + i.quantity, 0)
  const subject = `New order ${order.orderNumber} — ${units} item${units === 1 ? "" : "s"} — ${formatEur(order.totalCents)}`

  const address = [
    order.customerName,
    order.address,
    `${order.postalCode} ${order.city}`.trim(),
    order.country,
  ].filter(Boolean)

  /* ------------------------------- plain text ------------------------------ */
  const text = [
    `NEW ORDER  ${order.orderNumber}`,
    stamp(order.createdAt),
    "",
    "ITEMS TO PICK",
    ...items.map(
      (i) =>
        `  ${String(i.quantity).padStart(3)} x  ${i.productName}` +
        `   @ ${formatEur(i.unitPriceCents)}  = ${formatEur(i.unitPriceCents * i.quantity)}`,
    ),
    "",
    "DELIVER TO",
    ...address.map((l) => "  " + l),
    `  Region: ${regionLabel(order.region)}`,
    "",
    "CONTACT",
    `  ${order.customerEmail}`,
    "",
    "TOTALS",
    `  Subtotal   ${formatEur(order.subtotalCents)}`,
    ...(order.discountCents > 0
      ? [`  Discount   -${formatEur(order.discountCents)}${order.promoCode ? ` (${order.promoCode})` : ""}`]
      : []),
    `  Delivery   ${order.shippingCents === 0 ? "Free" : formatEur(order.shippingCents)}`,
    `  TOTAL      ${formatEur(order.totalCents)}`,
    "",
    "Payment is cash on delivery — the courier collects the total above.",
  ].join("\n")

  /* ---------------------------------- html --------------------------------- */
  const row = (label: string, value: string, strong = false) => `
    <tr>
      <td style="padding:4px 0;color:#6e6b72;font-size:13px;">${esc(label)}</td>
      <td style="padding:4px 0;text-align:right;font-size:${strong ? "18px" : "13px"};${strong ? "font-weight:600;" : ""}">${esc(value)}</td>
    </tr>`

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#faf7f2;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#16161a;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e4dbcb;border-radius:8px;padding:28px;">
    <p style="margin:0;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#6e6b72;">New order</p>
    <h1 style="margin:6px 0 2px;font-size:26px;">${esc(order.orderNumber)}</h1>
    <p style="margin:0 0 22px;font-size:13px;color:#6e6b72;">${esc(stamp(order.createdAt))}</p>

    <h2 style="margin:0 0 8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6e6b72;">Items to pick</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:22px;">
      <thead>
        <tr style="border-bottom:1px solid #e4dbcb;">
          <th align="left"  style="padding:6px 0;font-size:11px;color:#6e6b72;font-weight:500;">Product</th>
          <th align="center" style="padding:6px 8px;font-size:11px;color:#6e6b72;font-weight:500;">Qty</th>
          <th align="right" style="padding:6px 0;font-size:11px;color:#6e6b72;font-weight:500;">Line</th>
        </tr>
      </thead>
      <tbody>
        ${items
          .map(
            (i) => `<tr style="border-bottom:1px solid #f2ece1;">
          <td style="padding:9px 0;font-size:14px;">${esc(i.productName)}<br><span style="font-size:12px;color:#6e6b72;">${esc(formatEur(i.unitPriceCents))} each</span></td>
          <td align="center" style="padding:9px 8px;font-size:16px;font-weight:600;">${i.quantity}</td>
          <td align="right" style="padding:9px 0;font-size:14px;">${esc(formatEur(i.unitPriceCents * i.quantity))}</td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>

    <h2 style="margin:0 0 8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6e6b72;">Deliver to</h2>
    <p style="margin:0 0 4px;font-size:14px;line-height:1.55;">${address.map(esc).join("<br>")}</p>
    <p style="margin:0 0 22px;font-size:13px;color:#6e6b72;">${esc(regionLabel(order.region))} · <a href="mailto:${esc(order.customerEmail)}" style="color:#8a6a1f;">${esc(order.customerEmail)}</a></p>

    <table style="width:100%;border-collapse:collapse;border-top:1px solid #e4dbcb;padding-top:8px;">
      ${row("Subtotal", formatEur(order.subtotalCents))}
      ${order.discountCents > 0 ? row(order.promoCode ? `Discount (${order.promoCode})` : "Discount", `-${formatEur(order.discountCents)}`) : ""}
      ${row("Delivery", order.shippingCents === 0 ? "Free" : formatEur(order.shippingCents))}
      ${row("Total", formatEur(order.totalCents), true)}
    </table>

    <p style="margin:20px 0 0;font-size:12px;color:#6e6b72;line-height:1.6;">Payment is cash on delivery — the courier collects the total above.</p>
  </div>
</body></html>`

  return { subject, text, html }
}

/**
 * Build and send. Never throws — the caller is the order path.
 */
export async function sendOrderNotification(
  order: NotifiableOrder,
  items: NotifiableItem[],
): Promise<SendResult> {
  const { subject, text, html } = buildOrderNotification(order, items)
  return sendEmail({ subject, text, html, replyTo: order.customerEmail })
}
