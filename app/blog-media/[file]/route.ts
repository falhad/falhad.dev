// Images of blog posts. contentflow keeps the files; this route hands them to the public.
//
// Hardening (the response is on the site's own origin, so it must never be able to run script):
//  - only files that a saved post references are served,
//  - only raster image types, and the Content-Type comes from the file extension, never from the upstream reply,
//  - nosniff + a sandboxing CSP, so even a wrong file cannot execute.
import { MEDIA_FILE_RE, isPostImage } from "@/lib/blog-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }

const notFound = () => new Response("Not found", { status: 404, headers: { "X-Content-Type-Options": "nosniff" } })

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params
  if (!MEDIA_FILE_RE.test(file) || file.includes("..")) return notFound()
  const type = TYPES[file.split(".").pop()?.toLowerCase() ?? ""]
  if (!type) return notFound()
  if (!(await isPostImage(file))) return notFound()

  const base = (process.env.CONTENTFLOW_ENGINE_URL || "http://127.0.0.1:18700").replace(/\/$/, "")
  const upstream = await fetch(`${base}/media/${encodeURIComponent(file)}`, { cache: "no-store" }).catch(() => null)
  if (!upstream || !upstream.ok) return notFound()

  return new Response(upstream.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Disposition": "inline",
    },
  })
}
