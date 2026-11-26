"use client"
import { useEffect, useRef } from "react"
import { useStage } from "./store"

/**
 * The page's own pointer: a dot that sits exactly on the pointer, and a ring
 * that follows it with a short delay. The ring grows over links and buttons.
 * Over an element with `data-cursor="text"` (or a 3D device that opens a live
 * product) it becomes a filled disc with that text.
 *
 * It also feeds the "spotlight" cards: an element with class `s-spot` gets the
 * pointer position as --mx / --my.
 *
 * Only for a mouse or trackpad. Touch screens keep their normal behaviour.
 */
export default function Cursor() {
  const dot = useRef<HTMLSpanElement>(null)
  const ring = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const tip = useStage((s) => s.tip)
  const tipRef = useRef(tip)
  tipRef.current = tip

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
    const root = document.querySelector<HTMLElement>(".s-root")
    if (!fine.matches || !root || !dot.current || !ring.current) return
    const d = dot.current
    const r = ring.current
    root.classList.add("s-cur")

    let x = -100
    let y = -100
    let rx = x
    let ry = y
    let raf = 0
    let seen = false
    let over: Element | null = null

    const state = () => {
      const tagged = over?.closest<HTMLElement>("[data-cursor]")
      const text = tagged?.dataset.cursor ?? (tipRef.current ? "Open ↗" : "")
      const link = !text && !!over?.closest("a, button, summary, [role='button']")
      r.dataset.state = text ? "label" : link ? "link" : ""
      d.dataset.state = r.dataset.state
      if (label.current && text) label.current.textContent = text
    }

    const tick = () => {
      rx += (x - rx) * 0.2
      ry += (y - ry) * 0.2
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      state()
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(tick) : 0
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      x = e.clientX
      y = e.clientY
      over = e.target as Element | null
      if (!seen) {
        seen = true
        rx = x
        ry = y
        root.dataset.pointer = "on"
      }
      d.style.transform = `translate3d(${x}px, ${y}px, 0)`
      const spot = over?.closest<HTMLElement>(".s-spot")
      if (spot) {
        const b = spot.getBoundingClientRect()
        spot.style.setProperty("--mx", `${x - b.left}px`)
        spot.style.setProperty("--my", `${y - b.top}px`)
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const leave = () => {
      seen = false
      delete root.dataset.pointer
    }
    const press = () => (r.dataset.down = "true")
    const release = () => delete r.dataset.down
    // The page moves under a still pointer: look again at what is under it.
    const onScroll = () => {
      if (!seen) return
      over = document.elementFromPoint(x, y)
      if (!raf) raf = requestAnimationFrame(tick)
    }

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", press, { passive: true })
    window.addEventListener("pointerup", release, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove("s-cur")
      delete root.dataset.pointer
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", press)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("scroll", onScroll)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [])

  // The device tip comes from the 3D stage, not from an element under the pointer.
  useEffect(() => {
    const r = ring.current
    if (!r || !r.isConnected) return
    if (tip) {
      r.dataset.state = "label"
      if (dot.current) dot.current.dataset.state = "label"
      if (label.current) label.current.textContent = "Open ↗"
    } else if (r.dataset.state === "label") {
      r.dataset.state = ""
      if (dot.current) dot.current.dataset.state = ""
    }
  }, [tip])

  return (
    <>
      <span ref={ring} className="s-cursor-ring" aria-hidden>
        <span ref={label} />
      </span>
      <span ref={dot} className="s-cursor-dot" aria-hidden />
    </>
  )
}
