// Checks the signature of a contentflow webhook.
// Header X-Contentflow-Signature = "sha256=" + hex(HMAC-SHA256(secret, `${timestamp}.${rawBody}`)).

import { createHmac, timingSafeEqual } from "node:crypto"

export function verifyContentflow(o: {
  secret: string
  timestamp: string | null
  signature: string | null
  rawBody: string
  /** Seconds since 1970. Only for tests. */
  nowSec?: number
  /** How old a request may be. Stops replays. */
  toleranceSec?: number
}): boolean {
  const { secret, timestamp, signature, rawBody } = o
  if (!secret || !timestamp || !signature || !signature.startsWith("sha256=")) return false
  const ts = Number(timestamp)
  if (!Number.isFinite(ts)) return false
  const now = o.nowSec ?? Date.now() / 1000
  if (Math.abs(now - ts) > (o.toleranceSec ?? 300)) return false
  const want = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")
  const got = signature.slice("sha256=".length)
  if (got.length !== want.length) return false
  return timingSafeEqual(Buffer.from(got, "utf8"), Buffer.from(want, "utf8"))
}
