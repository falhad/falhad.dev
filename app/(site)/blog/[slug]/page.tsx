import type { Metadata } from "next"
import { notFound } from "next/navigation"
import ReactMarkdown from "react-markdown"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Cta, PageHero, Row, Tags } from "@/components/site/parts"
import { getPost, listPosts, readingMinutes } from "@/lib/blog-store"
import { abs, blogPostLd, breadcrumbLd, pageMetadata } from "@/lib/seo"
import { routes } from "@/lib/site-content"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return {}
  const base = pageMetadata({ title: post.title, description: post.excerpt, path: routes.post(slug) })
  const image = post.image ? [{ url: abs(`/blog-media/${post.image.file}`), alt: post.image.alt || post.title }] : undefined
  return {
    ...base,
    alternates: { ...base.alternates, types: { "application/rss+xml": `${routes.blog}/rss.xml` } },
    openGraph: { ...base.openGraph, type: "article", publishedTime: post.publishedAt, tags: post.tags, ...(image ? { images: image } : {}) },
    twitter: { ...base.twitter, ...(image ? { images: image.map((i) => i.url) } : {}) },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  const more = (await listPosts()).filter((p) => p.slug !== slug).slice(0, 3)
  const trail = [
    { name: "Home", path: "/" },
    { name: "Blog", path: routes.blog },
    { name: post.title, path: routes.post(slug) },
  ]
  const date = new Date(post.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  const imageUrl = post.image ? `/blog-media/${post.image.file}` : null

  return (
    <PageShell current="blog">
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={blogPostLd({ slug, title: post.title, excerpt: post.excerpt, tags: post.tags, publishedAt: post.publishedAt, image: imageUrl })} />
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Blog", path: routes.blog }, { name: post.title }]} title={post.title} answer={post.excerpt} />
      <dl className="p-facts">
        <div>
          <dt>Published</dt>
          <dd>
            <time dateTime={post.publishedAt}>{date}</time>
          </dd>
        </div>
        <div>
          <dt>Reading time</dt>
          <dd>{readingMinutes(post.bodyMarkdown)} min</dd>
        </div>
        <div>
          <dt>Author</dt>
          <dd>Farhad, Senior Software Engineer, Muscat</dd>
        </div>
      </dl>
      {imageUrl && (
        <figure className="p-shot p-post-image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={post.image?.alt || post.title} width={1024} height={1024} decoding="async" />
        </figure>
      )}
      <article className="p-prose">
        <ReactMarkdown
          components={{
            a: ({ href, children }) => (
              <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {children}
              </a>
            ),
            img: () => null,
          }}
        >
          {post.bodyMarkdown}
        </ReactMarkdown>
      </article>
      {post.tags.length > 0 && (
        <Row index={1} title="Topics">
          <Tags items={post.tags} />
        </Row>
      )}
      {post.sources.length > 0 && (
        <Row index={post.tags.length > 0 ? 2 : 1} title="Sources">
          <ul className="p-sources">
            {post.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="s-link">
                  {s.title || s.url}
                </a>
              </li>
            ))}
          </ul>
        </Row>
      )}
      {more.length > 0 && (
        <Row index={(post.tags.length > 0 ? 1 : 0) + (post.sources.length > 0 ? 1 : 0) + 1} title="More posts">
          <ul className="p-sources">
            {more.map((p) => (
              <li key={p.slug}>
                <a href={routes.post(p.slug)} className="s-link">
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </Row>
      )}
      <Cta />
    </PageShell>
  )
}
