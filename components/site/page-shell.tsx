import Link from "next/link"
import type React from "react"
import { Mail } from "lucide-react"
import { profile } from "@/lib/portfolio-data"
import { routes } from "@/lib/site-content"
import { ThemeToggle } from "./theme-toggle"
import "@/components/showcase/showcase.css"
import "./pages.css"

// The frame of every content page (services, hire, case studies, Arabic).
// It uses the colours and the type of the home page, but it is plain
// server-rendered HTML: no 3D, no scroll effects. The text is what counts here.

/** Before the first paint: use the theme the visitor chose on the home page. Dark is the default. */
const THEME_SCRIPT = `try{var r=document.getElementById("p-root");if(localStorage.getItem("s-theme")==="light"){r.dataset.theme="light";document.documentElement.style.colorScheme="light"}else{document.documentElement.style.colorScheme="dark"}}catch(e){}`

export type NavKey = "work" | "blog" | "services" | "hire"

type Labels = {
  home: string
  work: string
  blog: string
  services: string
  hire: string
  contact: string
  other: string
  otherHref: string
  otherLang: string
  location: string
  sections: string
  theme: [string, string]
}

const EN: Labels = {
  home: "Home",
  work: "Work",
  blog: "Blog",
  services: "Services",
  hire: "Hire",
  contact: "Contact",
  other: "العربية",
  otherHref: routes.ar,
  otherLang: "ar",
  location: profile.location,
  sections: "Pages",
  theme: ["Switch to light theme", "Switch to dark theme"],
}

const AR: Labels = {
  home: "الرئيسية",
  work: "الأعمال",
  blog: "Blog",
  services: "الخدمات",
  hire: "التوظيف",
  contact: "تواصل",
  other: "English",
  otherHref: "/",
  otherLang: "en",
  location: "مسقط، سلطنة عُمان",
  sections: "الصفحات",
  theme: ["الوضع الفاتح", "الوضع الداكن"],
}

export function PageShell({
  children,
  current,
  color,
  locale = "en",
}: {
  children: React.ReactNode
  current?: NavKey
  /** A product colour (#rrggbb). The page accent follows it. */
  color?: string
  locale?: "en" | "ar"
}) {
  const t = locale === "ar" ? AR : EN
  const links: { key: NavKey; href: string; label: string }[] = [
    { key: "work", href: routes.work, label: t.work },
    ...(locale === "en" ? [{ key: "blog" as NavKey, href: routes.blog, label: t.blog }] : []),
    { key: "services", href: routes.services, label: t.services },
    { key: "hire", href: routes.hire, label: t.hire },
  ]
  const initials = profile.name
    .split(" ")
    .map((w) => w[0])
    .join("")

  return (
    <div
      id="p-root"
      className="s-root p-root"
      data-theme="dark"
      data-color={color ? "" : undefined}
      style={color ? ({ "--p-color": color } as React.CSSProperties) : undefined}
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <div className="s-backdrop" aria-hidden />
      <header className="s-nav p-nav">
        <Link href="/" className="s-brand" aria-label={`${profile.name} — ${t.home}`}>
          <b aria-hidden>{initials}</b>
          <span dir="ltr">{profile.name}</span>
        </Link>
        <nav aria-label={t.sections}>
          <Link href="/">{t.home}</Link>
          {links.map((l) => (
            <Link key={l.key} href={l.href} aria-current={current === l.key ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="s-nav-actions">
          {/* A plain link: the other language has its own root layout, so the browser loads a new document. */}
          <a href={t.otherHref} lang={t.otherLang} hrefLang={t.otherLang} className="s-btn s-btn-sm p-lang">
            {t.other}
          </a>
          <ThemeToggle labels={t.theme} />
          <a href={`mailto:${profile.email}`} className="s-btn s-btn-solid s-btn-sm p-nav-mail">
            <Mail size={14} /> {t.contact}
          </a>
        </div>
      </header>
      <main className="s-main p-main">{children}</main>
      <footer className="s-foot">
        <p className="s-wordmark" aria-hidden dir="ltr">
          <span>{profile.name}</span>
        </p>
        <div className="s-foot-row">
          <span dir="ltr">
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span>{t.location}</span>
          <Link href="/">{t.home}</Link>
          <Link href={routes.work}>{t.work}</Link>
          {locale === "en" && <Link href={routes.blog}>{t.blog}</Link>}
          <Link href={routes.services}>{t.services}</Link>
          <Link href={routes.hire}>{t.hire}</Link>
          <a href={t.otherHref} lang={t.otherLang} hrefLang={t.otherLang}>
            {t.other}
          </a>
        </div>
      </footer>
    </div>
  )
}
