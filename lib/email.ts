import "server-only"

/**
 * TRANSACTIONAL EMAIL — the provider adapter, and nothing else.
 *
 * One job: hand a message to Resend and never, under any circumstance, throw.
 * What gets sent lives in lib/order-notification.ts; when it gets sent lives in
 * app/actions/checkout.ts. Keeping the three apart is what lets the provider be
 * swapped without touching the order path.
 *
 * WHY RESEND OVER ITS OWN HTTPS API RATHER THAN THE SDK.
 *
 * The SDK is a thin wrapper over exactly this endpoint. Calling the endpoint
 * directly adds no dependency and no lockfile churn to a project that is about
 * to be handed over, works on the edge and node runtimes alike, and means the
 * order path cannot be broken by a package upgrade. If the SDK is wanted later,
 * this file is the only thing that changes.
 *
 * CONFIGURATION. Three variables, none of them committed:
 *
 *   RESEND_API_KEY     from resend.com
 *   ORDER_EMAIL_TO     who receives new-order notifications. Comma-separated,
 *                      so the client and the warehouse can both be on it.
 *   ORDER_EMAIL_FROM   a verified sender on a domain verified with Resend
 *
 * UNCONFIGURED IS A SUPPORTED STATE, not an error. We do not yet have the
 * client's address — it is on the outstanding list — so with any of the three
 * missing this logs once per process and returns `skipped`. A shop that cannot
 * send email must still be able to take an order.
 */

const ENDPOINT = "https://api.resend.com/emails"

export type SendResult =
  | { status: "sent"; id: string }
  | { status: "skipped"; reason: string }
  | { status: "failed"; error: string }

function config() {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const to = process.env.ORDER_EMAIL_TO?.trim()
  const from = process.env.ORDER_EMAIL_FROM?.trim()
  return { apiKey, to, from }
}

/** True when a notification could actually be delivered. */
export function isEmailConfigured(): boolean {
  const { apiKey, to, from } = config()
  return Boolean(apiKey && to && from)
}

let warnedUnconfigured = false

/**
 * Send one transactional message.
 *
 * Returns a result rather than throwing, and every internal failure — bad
 * credentials, a provider outage, a network error, a malformed response — is
 * caught and reported as `failed`. Callers are expected to log it and carry on.
 */
export async function sendEmail({
  subject,
  html,
  text,
  replyTo,
}: {
  subject: string
  html: string
  text: string
  /** The customer, so a reply from the back office reaches them directly. */
  replyTo?: string
}): Promise<SendResult> {
  const { apiKey, to, from } = config()

  if (!apiKey || !to || !from) {
    const missing = [
      !apiKey && "RESEND_API_KEY",
      !to && "ORDER_EMAIL_TO",
      !from && "ORDER_EMAIL_FROM",
    ]
      .filter(Boolean)
      .join(", ")
    if (!warnedUnconfigured) {
      warnedUnconfigured = true
      console.warn(
        `[email] not configured (${missing}) — order notifications are disabled. ` +
          `Orders are still placed and stored normally and can be read in the back office.`,
      )
    }
    return { status: "skipped", reason: `missing ${missing}` }
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        // Resend takes an array; the variable is comma-separated so one
        // deployment can notify the office and the warehouse at once.
        to: to.split(",").map((a) => a.trim()).filter(Boolean),
        subject,
        html,
        text,
        ...(replyTo ? { reply_to: replyTo } : null),
      }),
    })

    if (!res.ok) {
      const body = await res.text().catch(() => "")
      return { status: "failed", error: `HTTP ${res.status} ${body.slice(0, 300)}` }
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string }
    return { status: "sent", id: data.id ?? "(no id returned)" }
  } catch (error) {
    return {
      status: "failed",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}
