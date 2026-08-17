import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { pool } from "@/lib/db"

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL ??
          // Fallback for local/dev previews where no deployment URL is set.
          "http://localhost:3000"),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  trustedOrigins: async (request) => {
    // Production: only the known deployment origins are trusted.
    const production = [
      ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
      ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
        : []),
    ]
    if (process.env.NODE_ENV === "production") return production

    // Development / v0 preview: the preview host is dynamic and not known
    // ahead of time, so echo the request's own Origin (Better Auth filters
    // out falsy values). This keeps sign-in working inside the preview iframe.
    const requestOrigin = request?.headers.get("origin")
    return [
      ...(requestOrigin ? [requestOrigin] : []),
      ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
      "http://localhost:3000",
    ]
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
  plugins: [nextCookies()],
})
