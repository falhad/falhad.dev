import { Mail } from "lucide-react"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Blocks, Cta, FaqList, LinkRows, Row } from "@/components/site/parts"
import { profile } from "@/lib/portfolio-data"
import { faqLd } from "@/lib/seo"
import { caseStudies, projectFor, routes } from "@/lib/site-content"
import { ar } from "@/lib/site-content-ar"

// The Arabic page. One page with the main facts: who Farhad is, what he
// offers, what he built, and how to reach him. The detail pages are in English.
// The metadata is in the layout.
export default function ArabicPage() {
  return (
    <PageShell locale="ar">
      <JsonLd data={faqLd(ar.faqs, "ar")} />
      <header className="p-hero">
        <p className="s-eyebrow">
          <span>{ar.name}</span> / {ar.eyebrow}
        </p>
        <h1 className="p-h1">
          {ar.title} <em className="s-em">{ar.titleEm}</em>
        </h1>
        <p className="p-answer">{ar.answer}</p>
        <div className="s-actions">
          <a href={`mailto:${profile.email}`} className="s-btn s-btn-solid s-btn-lg">
            <Mail size={16} /> {ar.ctaMail}
          </a>
          <a href="#work" className="s-btn s-btn-lg">
            {ar.ctaWork}
          </a>
        </div>
      </header>
      <Row index={1} title={ar.servicesTitle}>
        <LinkRows rows={ar.services.map((s) => ({ href: s.href, name: s.title, note: s.text }))} />
      </Row>
      <Row index={2} title={ar.whyTitle}>
        <Blocks items={ar.why} />
      </Row>
      <div id="work">
        <Row index={3} title={ar.workTitle}>
          <LinkRows
            rows={caseStudies.map((s) => {
              const p = projectFor(s)
              return { href: routes.study(s.slug), name: p.name, note: ar.work[s.slug] ?? "", color: p.color }
            })}
          />
        </Row>
      </div>
      <Row index={4} title={ar.faqTitle}>
        <FaqList faqs={ar.faqs} />
      </Row>
      <Cta title={ar.contactTitle} lead={ar.contactLead} mail={ar.ctaMail} />
    </PageShell>
  )
}
