"use client"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Component, useEffect, type ReactNode } from "react"
import SmoothScrollProvider from "@/components/scroll/smooth-scroll-provider"
import { profile } from "@/lib/portfolio-data"
import { routes } from "@/lib/site-content"
import { showcaseProjects as projects } from "./order"
import Aurora from "./aurora"
import Cursor from "./cursor"
import Intro from "./intro"
import { MuscatClock, useScrollState } from "./motion"
import { Nav, THEME_KEY } from "./nav"
import { accentFor } from "./palette"
import { About, Contact, Experience, Hero, Services, Skills, StackStrip, Statement, Work } from "./sections"
import { setStage, useStage } from "./store"
import "./showcase.css"
import "@/components/site/pages.css"

// three.js is browser-only and heavy — it loads after the page text has painted.
const StageCanvas = dynamic(() => import("./stage-canvas"), { ssr: false })

/** Shortest viewport that still fits a pinned product (device + text). */
const MIN_LIVE_HEIGHT = 560

function hasWebGL() {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

/** If the 3D stage throws, the page keeps working with the CSS device frames. */
class StageBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  componentDidCatch() {
    setStage({ failed: true, ready: false })
  }
  render() {
    return this.state.broken ? null : this.props.children
  }
}

/** The name of the product on screen, very large, behind the device. Decoration only. */
function Ghost() {
  const step = useStage((s) => s.step)
  const on = useStage((s) => s.section === "work")
  return (
    <div className="s-ghost" data-on={on} aria-hidden>
      <div className="s-ghost-track">
        <span key={step}>{projects[step]?.name}</span>
      </div>
    </div>
  )
}

export default function ShowcaseApp() {
  const mode = useStage((s) => s.mode)
  const dark = useStage((s) => s.dark)
  const ready = useStage((s) => s.ready)
  const failed = useStage((s) => s.failed)
  const intro = useStage((s) => s.intro)
  const section = useStage((s) => s.section)
  const step = useStage((s) => s.step)
  const accent = accentFor(section, step, dark)

  // Decide once, after mount: theme (saved choice, else the system setting) and
  // whether this device gets the 3D stage.
  useEffect(() => {
    // The page is made for the dark: that is the default. A saved choice wins.
    let isDark = true
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved) isDark = saved === "dark"
    } catch {
      /* storage blocked — keep the default */
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const decide = () =>
      setStage({ decided: true, mode: !reduced.matches && window.innerHeight >= MIN_LIVE_HEIGHT && hasWebGL() ? "live" : "static" })
    setStage({ dark: isDark })
    decide()
    reduced.addEventListener("change", decide)
    return () => reduced.removeEventListener("change", decide)
  }, [])

  useEffect(() => {
    document.documentElement.style.colorScheme = dark ? "dark" : "light"
    return () => {
      document.documentElement.style.colorScheme = ""
    }
  }, [dark])

  useScrollState(projects.length)

  return (
    <SmoothScrollProvider>
      <div
        className="s-root"
        data-theme={dark ? "dark" : "light"}
        data-mode={mode}
        data-ready={ready && !failed}
        data-intro={intro ? "run" : "done"}
        style={{ "--s-accent": accent } as React.CSSProperties}
      >
        <noscript>
          <style>{`.s-intro{display:none!important}.s-root .s-line>span,.s-root [data-rise],.s-root .s-nav,.s-root .s-hero-meta>*{transform:none!important;opacity:1!important}`}</style>
        </noscript>
        <div className="s-backdrop" aria-hidden />
        <Aurora animate={mode === "live"} />
        <Ghost />
        {mode === "live" && !failed && (
          <StageBoundary>
            <div className="s-stage" aria-hidden>
              <StageCanvas />
            </div>
          </StageBoundary>
        )}
        <Nav />
        <main className="s-main">
          <Hero />
          <Statement />
          <StackStrip />
          <Work />
          <About />
          <Experience />
          <Skills />
          <Services />
          <Contact />
        </main>
        <footer className="s-foot">
          <p className="s-wordmark" aria-hidden>
            <span>{profile.name}</span>
          </p>
          <div className="s-foot-row">
            <span>
              © {new Date().getFullYear()} {profile.name}
            </span>
            <span>
              {profile.location}
              <MuscatClock />
            </span>
            <Link href={routes.work}>Case studies</Link>
            <Link href={routes.blog}>Blog</Link>
            <Link href={routes.services}>Services</Link>
            <Link href={routes.hire}>Hire</Link>
            {/* A plain link: the Arabic page has its own root layout. */}
            <a href={routes.ar} lang="ar" hrefLang="ar">
              العربية
            </a>
            <Link href="/old" prefetch={false}>
              Previous version
            </Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
        <div className="s-grain" aria-hidden />
        <Intro />
        {mode === "live" && <Cursor />}
      </div>
    </SmoothScrollProvider>
  )
}
