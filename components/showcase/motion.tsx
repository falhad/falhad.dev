"use client"
import { useEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { muscatTime, parseStat, stepFromProgress } from "./logic"
import { setStage, stage, useStage } from "./store"

gsap.registerPlugin(ScrollTrigger)

/** Scroll length of the pinned Work section, per product, in viewport heights. */
const STEP_VH = 0.7

type LenisLike = { scrollTo: (y: number, o?: { immediate?: boolean }) => void }
const lenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis

function scrollToY(y: number) {
  const l = lenis()
  if (l) l.scrollTo(y)
  else window.scrollTo({ top: y, behavior: "smooth" })
}

/** Where the pinned Work section starts and ends, so the dots and keys can jump to a product. */
let workRange: { start: number; end: number } | null = null

export function goToStep(i: number, count: number) {
  if (!workRange) return
  const k = Math.min(count - 1, Math.max(0, i))
  // Aim inside the step's slice so rounding cannot land on a neighbour, but early
  // in it: the product's screen is still at the top of its page there.
  scrollToY(workRange.start + ((k + 0.28) / count) * (workRange.end - workRange.start))
}

/**
 * Registers every scroll listener of the page and writes the results to the
 * store. The HTML is the source of truth; the 3D stage only reads the store.
 */
export function useScrollState(count: number) {
  const mode = useStage((s) => s.mode)

  useEffect(() => {
    const triggers: ScrollTrigger[] = []
    const root = document.querySelector<HTMLElement>(".s-root")
    if (!root) return

    // 1. Work: pin and step through the products (live mode only).
    const pin = root.querySelector<HTMLElement>(".s-work-pin")
    if (mode === "live" && pin) {
      const fills = Array.from(root.querySelectorAll<HTMLElement>(".s-rail i"))
      const ghost = root.querySelector<HTMLElement>(".s-ghost-track")
      const st = ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * STEP_VH * count)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const step = stepFromProgress(self.progress, count)
          stage.stepProgress = Math.min(1, Math.max(0, self.progress * count - step))
          setStage({ step })
          // The large name behind the device drifts while the visitor reads the product.
          if (ghost) ghost.style.transform = `translate3d(${(-stage.stepProgress * 16).toFixed(2)}%, 0, 0)`
          // Each product's bar on the rail fills while that product is on screen.
          fills.forEach((el, i) => {
            el.style.transform = `scaleX(${Math.min(1, Math.max(0, self.progress * count - i))})`
          })
        },
        onRefresh: (self) => {
          workRange = { start: self.start, end: self.end }
        },
      })
      triggers.push(st)
    } else {
      workRange = null
    }

    // 2. Which section is at the middle of the screen.
    root.querySelectorAll<HTMLElement>("[data-sec]").forEach((el) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => self.isActive && setStage({ section: el.id }),
        }),
      )
    })

    // 3. Page progress: the thin line under the navigation.
    const bar = root.querySelector<HTMLElement>(".s-progress")
    const nav = root.querySelector<HTMLElement>(".s-nav")
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          stage.pageProgress = self.progress
          if (bar) bar.style.transform = `scaleX(${self.progress})`
          nav?.classList.toggle("is-scrolled", self.scroll() > 80)
        },
      }),
    )

    // 4. Contact: closes the laptop lid as the visitor reaches the end.
    const contact = root.querySelector<HTMLElement>("#contact")
    if (contact) {
      triggers.push(
        ScrollTrigger.create({
          trigger: contact,
          start: "top 35%",
          end: "bottom bottom",
          onUpdate: (self) => {
            stage.endProgress = self.progress
          },
        }),
      )
    }

    // 5. Static mode has no pin: the product at the middle of the screen is the active one.
    let io: IntersectionObserver | null = null
    if (mode === "static") {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) setStage({ step: Number((e.target as HTMLElement).dataset.step) })
        },
        { rootMargin: "-45% 0px -45% 0px" },
      )
      root.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => io!.observe(el))
    }

    const onPointer = (e: PointerEvent) => {
      stage.pointer[0] = (e.clientX / window.innerWidth) * 2 - 1
      stage.pointer[1] = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", onPointer, { passive: true })

    // Arrow keys move one product while the Work section is pinned.
    const onKey = (e: KeyboardEvent) => {
      if (mode !== "live" || !workRange) return
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      const y = window.scrollY
      if (y < workRange.start - 2 || y > workRange.end + 2) return
      const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
      if (!dir) return
      const next = stage.step + dir
      if (next < 0 || next >= count) return // let the page scroll out of the section
      e.preventDefault()
      goToStep(next, count)
    }
    window.addEventListener("keydown", onKey)

    ScrollTrigger.refresh()
    return () => {
      triggers.forEach((t) => t.kill())
      io?.disconnect()
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("keydown", onKey)
    }
  }, [mode, count])
}

/** Counts up to a stat once, when it enters the view. The server and static mode show the final value. */
export function Counter({ value }: { value: string }) {
  const { num, suffix } = parseStat(value)
  const ref = useRef<HTMLSpanElement>(null)
  const mode = useStage((s) => s.mode)

  useEffect(() => {
    const el = ref.current
    if (!el || num === null || mode !== "live") return
    const o = { v: 0 }
    el.textContent = "0"
    const tween = gsap.to(o, {
      v: num,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onUpdate: () => {
        el.textContent = String(Math.round(o.v))
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      el.textContent = String(num)
    }
  }, [num, mode])

  if (num === null) return <span>{suffix}</span>
  return (
    <span>
      <span ref={ref}>{num}</span>
      {suffix}
    </span>
  )
}

/** Local time in Muscat. Empty on the server (the time is not known there), filled in after mount. */
export function MuscatClock() {
  const [time, setTime] = useState("")
  useEffect(() => {
    const tick = () => setTime(muscatTime(new Date()))
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])
  if (!time) return null
  return (
    <span className="s-clock">
      {" · "}
      <time>{time}</time> local
    </span>
  )
}

/** The career line: draws down the side of the Experience section as the visitor scrolls. */
export function TimelineLine() {
  const ref = useRef<HTMLSpanElement>(null)
  const mode = useStage((s) => s.mode)
  useEffect(() => {
    const el = ref.current
    if (!el || mode !== "live") return
    const tween = gsap.fromTo(
      el,
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top 70%", end: "bottom 70%", scrub: true } },
    )
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      gsap.set(el, { clearProps: "transform" })
    }
  }, [mode])
  return <span ref={ref} className="s-timeline-line" aria-hidden />
}

/**
 * A paragraph that lights up word by word as it crosses the screen. It guides
 * the eye through the text. The server and static mode show it fully lit.
 */
export function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const mode = useStage((s) => s.mode)
  useEffect(() => {
    const el = ref.current
    if (!el || mode !== "live") return
    const words = el.querySelectorAll<HTMLElement>("span")
    const tween = gsap.fromTo(
      words,
      { opacity: 0.22 },
      { opacity: 1, ease: "none", stagger: 0.5, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 55%", scrub: true } },
    )
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      gsap.set(words, { clearProps: "opacity" })
    }
  }, [mode, text])
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i}>{w} </span>
      ))}
    </p>
  )
}

/**
 * A heading whose words rise out of a mask when it enters the view. "\n" in
 * the text starts a new line. A word between stars (*word*) is set in the
 * italic serif, in the accent colour. The server and static mode show it in place.
 */
export function Words({ text, as: Tag = "h2", className }: { text: string; as?: "h2" | "h3"; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.dataset.in = "true"
        io.disconnect()
      },
      { rootMargin: "0px 0px -12% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  let i = 0
  return (
    <Tag ref={ref} className={`s-words ${className ?? ""}`}>
      {text.split("\n").map((line, li) => (
        <span key={li} className="s-words-line">
          {line.split(" ").map((w, wi) => {
            const em = /^\*(.+)\*$/.exec(w)
            return (
              <span key={wi}>
                <span className="s-w">
                  <span className={em ? "s-em" : undefined} style={{ "--i": i++ } as React.CSSProperties}>
                    {em ? em[1] : w}
                  </span>
                </span>{" "}
              </span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}

/**
 * A band of very large words that never stops. The page scroll pushes it: it
 * speeds up, leans, and changes direction with the scroll. Without motion it
 * is a still line of words.
 */
export function Marquee({ items }: { items: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const mode = useStage((s) => s.mode)

  useEffect(() => {
    const el = ref.current
    const track = el?.firstElementChild as HTMLElement | null
    if (!el || !track || mode !== "live") return
    let x = 0
    let raf = 0
    let dir = -1
    let vel = 0
    let lastY = window.scrollY
    let last = performance.now()
    let on = false
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      if (dy) dir = dy > 0 ? -1 : 1
      vel += (Math.abs(dy) - vel) * 0.12
      x += dir * (70 * dt + vel * 0.8)
      const half = track.scrollWidth / 2
      if (x <= -half) x += half
      if (x > 0) x -= half
      const lean = Math.max(-9, Math.min(9, -dir * vel * 0.22))
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${lean.toFixed(2)}deg)`
      raf = on ? requestAnimationFrame(tick) : 0
    }
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      if (on && !raf) {
        last = performance.now()
        lastY = window.scrollY
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(el)
    return () => {
      on = false
      io.disconnect()
      cancelAnimationFrame(raf)
      track.style.transform = ""
    }
  }, [mode])

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={t} data-line={i % 2 === 1 || undefined}>
          {t}
        </li>
      ))}
    </ul>
  )
  return (
    <div ref={ref} className="s-marquee">
      <div className="s-marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
