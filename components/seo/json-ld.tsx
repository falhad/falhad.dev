// Structured data (schema.org) as a <script type="application/ld+json">.
// The builders are in `lib/seo.ts`.
export function JsonLd({ data }: { data: object }) {
  // The data is static, but escape `<` anyway: a stray "</script>" in a field
  // can then never break out of the tag.
  const safe = JSON.stringify(data).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe }} />
}
