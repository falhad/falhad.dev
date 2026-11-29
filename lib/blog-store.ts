// Blog posts that arrive from contentflow (see app/api/contentflow/route.ts).
// They are stored as one JSON file per post, in a folder OUTSIDE the deploy folder
// (BLOG_DATA_DIR), so a deploy with `rsync --delete` can never remove them.

import { promises as fs } from "node:fs"
import path from "node:path"

export type BlogPost = {
  id: string
  slug: string
  title: string
  excerpt: string
  bodyMarkdown: string
  tags: string[]
  sources: { title: string; url: string }[]
  /** A file name served by /blog-media/<file>. */
  image: { file: string; alt: string } | null
  publishedAt: string
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const MEDIA_FILE_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/

const root = () => process.env.BLOG_DATA_DIR || path.join(process.cwd(), ".blog-data")
const postsDir = () => path.join(root(), "posts")

export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(wordCount(text) / 220))
}

export async function listPosts(): Promise<BlogPost[]> {
  let names: string[]
  try {
    names = await fs.readdir(postsDir())
  } catch {
    return []
  }
  const posts: BlogPost[] = []
  for (const n of names) {
    if (!n.endsWith(".json")) continue
    try {
      posts.push(JSON.parse(await fs.readFile(path.join(postsDir(), n), "utf8")) as BlogPost)
    } catch {
      // A broken file must not take the whole blog down.
    }
  }
  return posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  if (!SLUG_RE.test(slug)) return null
  try {
    return JSON.parse(await fs.readFile(path.join(postsDir(), `${slug}.json`), "utf8")) as BlogPost
  } catch {
    return null
  }
}

/** Writes through a temporary file and renames it, so a reader never sees half a post. */
export async function savePost(post: BlogPost): Promise<void> {
  if (!SLUG_RE.test(post.slug)) throw new Error("invalid slug")
  await fs.mkdir(postsDir(), { recursive: true })
  const final = path.join(postsDir(), `${post.slug}.json`)
  const tmp = `${final}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(post, null, 2), "utf8")
  await fs.rename(tmp, final)
}

/** True when a saved post uses this image. /blog-media serves nothing else. */
export async function isPostImage(file: string): Promise<boolean> {
  return (await listPosts()).some((p) => p.image?.file === file)
}
