"use client"
import { useEffect, useRef, useState } from "react"
import { profile } from "@/lib/portfolio-data"
import { INTRO_KEY } from "./logic"
import { setStage, stage } from "./store"

/** Shortest time the count takes, and the longest time it waits for the 3D stage. */
const MIN_MS = 1500
const MAX_MS = 4000
const OUT_MS = 950

/**
 * The opening: a count from 0 to 100 while the 3D devices load, then the
 * curtain lifts and the hero text comes in. It is in the server HTML, so it
 * covers the page from the first paint. It plays once per tab, and not at all
 * when the visitor asked for less motion.
 */
export default function Intro() {
  const [gone, setGone] = useState(false)
  const [out, setOut] = useState(false)
  const num = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const seen = document.documentElement.dataset.sSeen === "1"
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (seen || reduced) {
      setGone(true)
      setStage({ intro: false })
      return
    }
    try {
      sessionStorage.setItem(INTRO_KEY, "1")
    } catch {
      /* storage blocked — the intro plays again on the next visit */
    }
    const start = performance.now()
    let raf = 0
    let timer = 0
    const tick = (now: number) => {
      const t = now - start
      // The count runs to 100 on a curve, but waits at 96 until the stage is ready.
      const loaded = stage.ready || stage.failed || (stage.decided && stage.mode === "static") || t > MAX_MS
      const k = Math.min(1, t / MIN_MS)
      const eased = 1 - Math.pow(1 - k, 3)
      const v = loaded ? eased * 100 : Math.min(96, eased * 100)
      if (num.current) num.current.textContent = String(Math.floor(v)).padStart(3, "0")
      if (bar.current) bar.current.style.transform = `scaleX(${v / 100})`
      if (v >= 100) {
        setOut(true)
        // The hero starts to move while the curtain is still on its way up.
        timer = window.setTimeout(() => setStage({ intro: false }), OUT_MS * 0.45)
        window.setTimeout(() => setGone(true), OUT_MS + 80)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [])

  if (gone) return null
  const [first, ...rest] = profile.name.split(" ")
  return (
    <div className="s-intro" data-out={out || undefined} aria-hidden>
      <p className="s-intro-top">
        <span>
          {first} {rest.join(" ")}
        </span>
        <span>Portfolio · {new Date().getFullYear()}</span>
      </p>
      <p className="s-intro-num">
        <span ref={num}>000</span>
      </p>
      <span className="s-intro-bar">
        <span ref={bar} />
      </span>
    </div>
  )
}
