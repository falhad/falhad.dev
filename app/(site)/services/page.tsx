import type { Metadata } from "next"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Blocks, Cta, Em, LinkRows, PageHero, Row } from "@/components/site/parts"
import { profile } from "@/lib/portfolio-data"
import { breadcrumbLd, pageMetadata } from "@/lib/seo"
import { engagement, process, routes, services } from "@/lib/site-content"

const TITLE = "Software Engineering Services in Oman — AI Integration, Web & Mobile"
const ANSWER = `${profile.name} is a senior software engineer in ${profile.location}. He offers two services: AI and LLM integration, and custom software development for web, mobile and real-time systems. He works with companies in Oman on site, and with teams in other countries remotely.`

export const metadata: Metadata = pageMetadata({ title: TITLE, description: ANSWER, path: routes.services })

export default function ServicesIndex() {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Services", path: routes.services },
  ]
  return (
    <PageShell current="services">
      <JsonLd data={breadcrumbLd(trail)} />
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Services" }]} title={<Em text="Software and AI, built for your *business.*" />} answer={ANSWER} />
      <Row index={1} title="Services">
        <LinkRows
          label="Services"
          rows={[
            ...services.map((s) => ({ href: routes.service(s.slug), name: s.name, note: s.deliver.map((d) => d.title).slice(0, 3).join(" · "), meta: "Oman · Remote" })),
            { href: routes.hire, name: "Hire me", note: "Contract projects and senior full-time roles.", meta: "Oman · Remote" },
          ]}
        />
      </Row>
      <Row index={2} title="How I work">
        <Blocks items={process} numbered />
      </Row>
      <Row index={3} title="Ways to work together">
        <Blocks items={engagement} />
      </Row>
      <Cta />
    </PageShell>
  )
}
