// Metadata and structured data (schema.org) shared by every page.
// Structured data gives search engines and AI assistants the facts as data:
// who Farhad is, where he works, what he offers. They do not have to guess
// them from the prose.

import type { Metadata } from "next"
import { education, experiences, profile, skills } from "./portfolio-data"
import { caseStudies, projectFor, routes, services, type CaseStudy, type Faq, type Service } from "./site-content"

export const SITE_URL = profile.website // https://farh.ad
export const abs = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`)

export const PERSON_ID = `${SITE_URL}/#person`
export const BUSINESS_ID = `${SITE_URL}/#business`
export const WEBSITE_ID = `${SITE_URL}/#website`

export const DESCRIPTION = `${profile.name} is a Senior Software Engineer in ${profile.location}, with ${profile.years} years building AI/LLM and RAG systems, real-time monitoring platforms, blockchain, and full-stack web & mobile apps for oil & gas and beyond. Open to contract projects and senior roles.`

/** The social preview card. `app/og.png/route.tsx` draws it. */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: `${profile.name} — ${profile.title} in ${profile.location}` }

/** The two language versions of the site, for hreflang. */
export const LANGUAGES = { en: "/", ar: "/ar", "x-default": "/" }

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${profile.name} — Senior Software Engineer in Muscat, Oman | AI, LLM & RAG`,
    template: `%s — ${profile.name}`,
  },
  description: DESCRIPTION,
  applicationName: "farh.ad",
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  publisher: profile.name,
  generator: "Next.js",
  keywords: [
    profile.name,
    "falhad",
    // High-intent search phrases the site targets.
    "Software Developer Oman",
    "Software Developer Muscat",
    "Software Engineer Oman",
    "Software Engineer Muscat",
    "Hire Software Engineer Oman",
    "AI Integration Oman",
    "AI Software Developer",
    "AI Engineer Oman",
    "LLM Developer",
    "RAG Developer",
    "Custom Software Development Oman",
    "Mobile App Developer Oman",
    "Full Stack Developer",
    "Senior Software Engineer",
    "Rust Developer",
    "Next.js Developer",
    "Kotlin Developer",
    "Blockchain Developer",
    "Oil & Gas software",
    "Muscat",
    "Oman",
    ...skills.flatMap((s) => s.items),
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "farh.ad",
    title: `${profile.name} — Senior Software Engineer in Muscat, Oman`,
    description: DESCRIPTION,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — Senior Software Engineer in Muscat, Oman`,
    description: DESCRIPTION,
    creator: "@falhad",
    images: [OG_IMAGE.url],
  },
  category: "technology",
  // Bing Webmaster Tools reads this tag to verify the site. Do not remove it.
  verification: { other: { "msvalidate.01": "DF957CDCC8FD44F65671A95BE96252F8" } },
}

/** Metadata for one content page: its own title, description and canonical URL. */
export function pageMetadata(o: { title: string; description: string; path: string; absoluteTitle?: boolean }): Metadata {
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description: o.description,
    alternates: { canonical: o.path },
    openGraph: { ...baseMetadata.openGraph, title: o.title, description: o.description, url: o.path },
    twitter: { ...baseMetadata.twitter, title: o.title, description: o.description },
  }
}

/* ─────────────────────────────── structured data ─────────────────────────────── */

const address = { "@type": "PostalAddress", addressLocality: "Muscat", addressCountry: "OM" }
const oman = { "@type": "Country", name: "Oman" }

function serviceNode(s: Service) {
  return {
    "@type": "Service",
    "@id": `${abs(routes.service(s.slug))}#service`,
    name: `${s.name} in Oman`,
    serviceType: s.name,
    description: s.answer,
    url: abs(routes.service(s.slug)),
    provider: { "@id": BUSINESS_ID },
    areaServed: [oman, "Worldwide (remote)"],
  }
}

/** Site-wide facts: the website, the person and what he offers. In every page. */
export function siteGraph() {
  const current = experiences[0]
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: `${profile.name} — ${profile.title}`,
        inLanguage: ["en", "ar"],
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: profile.name,
        alternateName: ["falhad", "فرهاد نوايزدان"],
        url: SITE_URL,
        image: abs("/images/portrait.jpg"),
        jobTitle: profile.title,
        description: profile.summary,
        email: `mailto:${profile.email}`,
        telephone: profile.phoneTel,
        address,
        homeLocation: { "@type": "City", name: "Muscat", containedInPlace: oman },
        worksFor: current ? { "@type": "Organization", name: current.company } : undefined,
        hasOccupation: {
          "@type": "Occupation",
          name: profile.title,
          occupationLocation: oman,
          skills: skills.flatMap((s) => s.items).join(", "),
        },
        alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
        knowsLanguage: ["en", "fa"],
        knowsAbout: skills.flatMap((s) => s.items),
        sameAs: [profile.linkedin, profile.github],
      },
      {
        "@type": "ProfessionalService",
        "@id": BUSINESS_ID,
        name: `${profile.name} — Software Engineering and AI Integration`,
        description: DESCRIPTION,
        url: SITE_URL,
        image: abs("/images/portrait.jpg"),
        email: profile.email,
        telephone: profile.phoneTel,
        address,
        areaServed: [oman, "Worldwide (remote)"],
        founder: { "@id": PERSON_ID },
        employee: { "@id": PERSON_ID },
        availableLanguage: ["English", "Persian"],
        knowsAbout: ["AI integration", "LLM applications", "Retrieval-augmented generation (RAG)", "AI agents", "Custom software development", "Mobile app development", "Real-time systems", "Oil and gas software"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services",
          itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: serviceNode(s) })),
        },
        sameAs: [profile.linkedin, profile.github],
      },
    ],
  }
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
  }
}

export function faqLd(faqs: Faq[], lang = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }
}

export function serviceLd(s: Service) {
  return { "@context": "https://schema.org", ...serviceNode(s) }
}

export function caseStudyLd(study: CaseStudy) {
  const p = projectFor(study)
  const url = abs(routes.study(study.slug))
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: `${p.name}: ${study.headline}`,
    description: study.summary,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    image: p.image ? abs(p.image) : undefined,
    keywords: p.technologies.join(", "),
    about: {
      "@type": "SoftwareApplication",
      name: p.name,
      description: p.description,
      applicationCategory: study.sector,
      url: p.links.demo,
      creator: { "@id": PERSON_ID },
    },
  }
}

export function workListLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Products built by ${profile.name}`,
    itemListElement: caseStudies.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.project,
      url: abs(routes.study(s.slug)),
    })),
  }
}

/** One blog post (schema.org BlogPosting). */
export function blogPostLd(post: { slug: string; title: string; excerpt: string; tags: string[]; publishedAt: string; image?: string | null }) {
  const url = abs(routes.post(post.slug))
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    image: post.image ? abs(post.image) : undefined,
    keywords: post.tags.join(", "),
  }
}
