"use client"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Component, useEffect, type ReactNode } from "react"
import SmoothScrollProvider from "@/components/scroll/smooth-scroll-provider"
import { profile } from "@/lib/portfolio-data"
import { showcaseProjects as projects } from "./order"
import { CursorTip, MuscatClock, useScrollState } from "./motion"
import { Nav, THEME_KEY } from "./nav"
import { About, Contact, Experience, Hero, Skills, StackStrip, Work } from "./sections"
import { setStage, useStage } from "./store"
import "./showcase.css"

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

export default function ShowcaseApp() {
  const mode = useStage((s) => s.mode)
  const dark = useStage((s) => s.dark)
  const ready = useStage((s) => s.ready)
  const failed = useStage((s) => s.failed)

  // Decide once, after mount: theme (saved choice, else the system setting) and
  // whether this device gets the 3D stage.
  useEffect(() => {
    let isDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved) isDark = saved === "dark"
    } catch {
      /* storage blocked — follow the system setting */
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const decide = () =>
      setStage({ mode: !reduced.matches && window.innerHeight >= MIN_LIVE_HEIGHT && hasWebGL() ? "live" : "static" })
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
      <div className="s-root" data-theme={dark ? "dark" : "light"} data-mode={mode} data-ready={ready && !failed}>
        <div className="s-backdrop" aria-hidden />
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
          <StackStrip />
          <Work />
          <About />
          <Experience />
          <Skills />
          <Contact />
        </main>
        <footer className="s-foot">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span>
            {profile.location}
            <MuscatClock />
          </span>
          <Link href="/old" prefetch={false}>
            Previous version
          </Link>
          <a href="#top">Back to top ↑</a>
        </footer>
        <div className="s-grain" aria-hidden />
        {mode === "live" && <CursorTip />}
      </div>
    </SmoothScrollProvider>
  )
}
