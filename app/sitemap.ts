import type { MetadataRoute } from "next"
import { abs, LANGUAGES } from "@/lib/seo"
import { listPosts } from "@/lib/blog-store"
import { caseStudies, routes, services } from "@/lib/site-content"

// The blog posts live on disk and change without a deploy, so the sitemap is built on each request.
export const dynamic = "force-dynamic"

// Compiles to /sitemap.xml. Every page that search engines must find is here.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listPosts()
  const languages = Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, abs(v)]))
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: abs(path), changeFrequency: "monthly", priority })
  return [
    { ...page("/", 1), alternates: { languages } },
    { ...page(routes.ar, 0.8), alternates: { languages } },
    page(routes.hire, 0.9),
    page(routes.services, 0.9),
    ...services.map((s) => page(routes.service(s.slug), 0.9)),
    page(routes.work, 0.8),
    ...caseStudies.map((s) => page(routes.study(s.slug), 0.7)),
    page("/resume", 0.8),
    ...(posts.length > 0 ? [page(routes.blog, 0.8)] : []),
    ...posts.map((p) => ({ ...page(routes.post(p.slug), 0.7), lastModified: p.publishedAt })),
  ]
}
