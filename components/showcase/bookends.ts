import { useEffect, useMemo, useState } from "react"
import * as THREE from "three"
import { profile, stats } from "@/lib/portfolio-data"
import { showcaseProjects } from "./order"
import { fonts, glow, wrap } from "./screens"

/**
 * The two screens that belong to the laptop itself, not to a product: the
 * desktop the visitor lands on (hero) and the mail window waiting at the end
 * (contact). Drawn in the style of a macOS desktop, on the same canvas size as
 * a product screen.
 */
const SIZE: [number, number] = [1600, 1018]

type Ctx = CanvasRenderingContext2D
type Fonts = ReturnType<typeof fonts>

/** Wallpaper, menu bar and dock: the part both screens share. Returns the layout unit. */
function drawDesktop(ctx: Ctx, w: number, h: number, f: Fonts, menu: string[]): number {
  const u = w / 100
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, "#0a0f24")
  bg.addColorStop(0.55, "#16245c")
  bg.addColorStop(1, "#2a1a5e")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  glow(ctx, w * 0.85, h * 0.1, w * 0.55, "#2997ff", 0.55)
  glow(ctx, w * 0.1, h * 0.95, w * 0.5, "#a78bfa", 0.4)
  glow(ctx, w * 0.5, h * 1.1, w * 0.4, "#22d3ee", 0.18)

  // Menu bar.
  const bar = u * 2.7
  ctx.fillStyle = "rgba(8,10,20,0.45)"
  ctx.fillRect(0, 0, w, bar)
  ctx.textBaseline = "middle"
  ctx.fillStyle = "#f5f5f7"
  ctx.beginPath()
  ctx.arc(u * 2.2, bar / 2, u * 0.55, 0, Math.PI * 2)
  ctx.fill()
  let mx = u * 4.4
  menu.forEach((label, i) => {
    ctx.font = `${i === 0 ? 700 : 500} ${u * 1.25}px ${f.sans}`
    ctx.fillStyle = i === 0 ? "#ffffff" : "rgba(245,245,247,0.85)"
    ctx.fillText(label, mx, bar / 2 + 1)
    mx += ctx.measureText(label).width + u * 2.2
  })
  ctx.font = `500 ${u * 1.15}px ${f.sans}`
  ctx.fillStyle = "rgba(245,245,247,0.85)"
  ctx.textAlign = "right"
  ctx.fillText(profile.location, w - u * 2, bar / 2 + 1)
  ctx.textAlign = "start"

  // Dock: one tile per product, in the product's own colour.
  const tile = u * 4.6
  const gap = u * 1.1
  const items = showcaseProjects.slice(0, 7)
  const dockW = items.length * tile + (items.length + 1) * gap
  const dockH = tile + gap * 1.4
  const dx = (w - dockW) / 2
  const dy = h - dockH - u * 1.4
  ctx.fillStyle = "rgba(255,255,255,0.14)"
  ctx.strokeStyle = "rgba(255,255,255,0.22)"
  ctx.lineWidth = Math.max(1, u * 0.1)
  ctx.beginPath()
  ctx.roundRect(dx, dy, dockW, dockH, u * 1.9)
  ctx.fill()
  ctx.stroke()
  items.forEach((p, i) => {
    const x = dx + gap + i * (tile + gap)
    const y = dy + gap * 0.7
    const g = ctx.createLinearGradient(x, y, x, y + tile)
    g.addColorStop(0, p.color)
    g.addColorStop(1, "#0b0b12")
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(x, y, tile, tile, tile * 0.24)
    ctx.fill()
    ctx.fillStyle = "rgba(255,255,255,0.92)"
    ctx.font = `700 ${tile * 0.5}px ${f.display}`
    ctx.textAlign = "center"
    ctx.fillText(p.name[0].toUpperCase(), x + tile / 2, y + tile * 0.54)
    ctx.textAlign = "start"
  })
  return u
}

/** A window with traffic lights and a centred title. Returns the inner top-left corner. */
function drawWindow(ctx: Ctx, f: Fonts, u: number, x: number, y: number, W: number, H: number, title: string): { x: number; y: number } {
  ctx.fillStyle = "rgba(0,0,0,0.35)"
  ctx.filter = `blur(${u * 1.6}px)`
  ctx.beginPath()
  ctx.roundRect(x, y + u * 1.4, W, H, u * 1.4)
  ctx.fill()
  ctx.filter = "none"
  ctx.fillStyle = "rgba(16,18,30,0.86)"
  ctx.strokeStyle = "rgba(255,255,255,0.14)"
  ctx.lineWidth = Math.max(1, u * 0.1)
  ctx.beginPath()
  ctx.roundRect(x, y, W, H, u * 1.4)
  ctx.fill()
  ctx.stroke()
  const bar = u * 3.6
  ;["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(x + u * 2 + i * u * 1.9, y + bar / 2, u * 0.6, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = "rgba(245,245,247,0.6)"
  ctx.font = `500 ${u * 1.2}px ${f.sans}`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(title, x + W / 2, y + bar / 2 + 1)
  ctx.textAlign = "start"
  ctx.textBaseline = "alphabetic"
  ctx.strokeStyle = "rgba(255,255,255,0.08)"
  ctx.beginPath()
  ctx.moveTo(x, y + bar)
  ctx.lineTo(x + W, y + bar)
  ctx.stroke()
  return { x, y: y + bar }
}

function pill(ctx: Ctx, f: Fonts, u: number, x: number, y: number, text: string, color = "rgba(245,245,247,0.9)"): number {
  ctx.font = `500 ${u * 1.35}px ${f.mono}`
  const w = ctx.measureText(text).width + u * 2.6
  const h = u * 3
  ctx.fillStyle = "rgba(255,255,255,0.07)"
  ctx.strokeStyle = "rgba(255,255,255,0.18)"
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, h / 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = color
  ctx.fillText(text, x + u * 1.3, y + h * 0.64)
  return w
}

/** The hero screen: the desktop, with an "About" window that introduces the person. */
export function drawHero(canvas: HTMLCanvasElement, q: number) {
  const w = Math.round(SIZE[0] * q)
  const h = Math.round(SIZE[1] * q)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const f = fonts()
  const u = drawDesktop(ctx, w, h, f, ["Finder", "File", "Edit", "View", "Go", "Window"])
  const W = u * 90
  const H = u * 48
  const win = drawWindow(ctx, f, u, (w - W) / 2, u * 4.8, W, H, "About Farhad")

  const pad = u * 5.5
  const x = win.x + pad
  let y = win.y + u * 4.6

  // Avatar mark and name.
  const av = u * 11
  const g = ctx.createLinearGradient(x, y, x + av, y + av)
  g.addColorStop(0, "#2997ff")
  g.addColorStop(1, "#a78bfa")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x + av / 2, y + av / 2, av / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#ffffff"
  ctx.font = `700 ${av * 0.52}px ${f.display}`
  ctx.textAlign = "center"
  ctx.fillText(profile.name[0], x + av / 2, y + av * 0.68)
  ctx.textAlign = "start"

  const tx = x + av + u * 2.6
  ctx.fillStyle = "#f5f5f7"
  ctx.font = `700 ${u * 6.4}px ${f.display}`
  ctx.fillText(profile.name, tx, y + u * 5)
  ctx.fillStyle = "#2997ff"
  ctx.font = `500 ${u * 1.8}px ${f.mono}`
  ctx.letterSpacing = `${u * 0.18}px`
  ctx.fillText(`${profile.title.toUpperCase()} · ${profile.location.toUpperCase()}`, tx, y + u * 9)
  ctx.letterSpacing = "0px"

  // Tagline.
  y += av + u * 5.5
  ctx.fillStyle = "rgba(245,245,247,0.82)"
  const body = u * 3
  ctx.font = `400 ${body}px ${f.sans}`
  for (const line of wrap(ctx, profile.tagline, W - pad * 2)) {
    ctx.fillText(line, x, y)
    y += body * 1.5
  }

  // Numbers.
  y += u * 1.6
  let cx = x
  for (const s of stats.slice(0, 3)) {
    ctx.fillStyle = "#f5f5f7"
    ctx.font = `700 ${u * 5.4}px ${f.display}`
    ctx.fillText(s.value, cx, y + u * 4)
    const vw = ctx.measureText(s.value).width
    ctx.fillStyle = "rgba(245,245,247,0.55)"
    ctx.font = `500 ${u * 1.6}px ${f.mono}`
    ctx.fillText(s.label.toUpperCase(), cx, y + u * 7)
    cx += Math.max(vw, ctx.measureText(s.label.toUpperCase()).width) + u * 5
  }
}

/** The end screen: a new mail to the person, ready to send. */
export function drawEnd(canvas: HTMLCanvasElement, q: number) {
  const w = Math.round(SIZE[0] * q)
  const h = Math.round(SIZE[1] * q)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const f = fonts()
  const u = drawDesktop(ctx, w, h, f, ["Mail", "File", "Edit", "View", "Message", "Window"])
  const W = u * 88
  const H = u * 49
  const wx = (w - W) / 2
  const win = drawWindow(ctx, f, u, wx, u * 4.6, W, H, "New Message")
  const pad = u * 4
  const x = wx + pad
  const right = wx + W - pad
  let y = win.y

  // Header fields.
  const row = (label: string, value: string, strong = false) => {
    y += u * 5
    ctx.fillStyle = "rgba(245,245,247,0.45)"
    ctx.font = `500 ${u * 1.8}px ${f.sans}`
    ctx.fillText(label, x, y)
    ctx.fillStyle = strong ? "#f5f5f7" : "#2997ff"
    ctx.font = `${strong ? 600 : 500} ${u * 2}px ${f.sans}`
    ctx.fillText(value, x + u * 9, y)
    ctx.strokeStyle = "rgba(255,255,255,0.08)"
    ctx.beginPath()
    ctx.moveTo(x, y + u * 1.5)
    ctx.lineTo(right, y + u * 1.5)
    ctx.stroke()
  }
  row("To:", profile.email)
  row("Subject:", "Let’s build something", true)

  // Body.
  y += u * 7.6
  ctx.fillStyle = "#f5f5f7"
  ctx.font = `700 ${u * 5.8}px ${f.display}`
  ctx.fillText("Let’s build something.", x, y)
  y += u * 5
  ctx.fillStyle = "rgba(245,245,247,0.72)"
  const body = u * 2.5
  ctx.font = `400 ${body}px ${f.sans}`
  for (const line of wrap(ctx, "Open to AI and LLM systems, real-time platforms, and products from zero to launch. Tell me what you are making.", W - pad * 2)) {
    ctx.fillText(line, x, y)
    y += body * 1.55
  }

  // Links and the send button.
  const foot = win.y + (H - u * 3.6) - u * 4.6
  let px = x
  for (const t of ["LinkedIn", "GitHub", "Resume"]) px += pill(ctx, f, u, px, foot, t) + u * 1.1
  ctx.font = `600 ${u * 1.7}px ${f.sans}`
  const label = "Send"
  const bw = ctx.measureText(label).width + u * 5
  const bh = u * 3.6
  ctx.fillStyle = "#0071e3"
  ctx.beginPath()
  ctx.roundRect(right - bw, foot - u * 0.3, bw, bh, bh / 2)
  ctx.fill()
  ctx.fillStyle = "#ffffff"
  ctx.textAlign = "center"
  ctx.fillText(label, right - bw / 2, foot - u * 0.3 + bh * 0.66)
  ctx.textAlign = "start"
}

/** The hero and end textures. `version` goes up when the web fonts arrive and the screens are drawn again. */
export function useBookendTextures(): { hero: THREE.Texture; end: THREE.Texture; version: number } {
  const q = useMemo(() => (typeof window !== "undefined" && window.innerWidth < 768 ? 0.6 : 1), [])
  const tex = useMemo(() => {
    const make = (draw: (c: HTMLCanvasElement, q: number) => void) => {
      const canvas = document.createElement("canvas")
      draw(canvas, q)
      const t = new THREE.CanvasTexture(canvas)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      return t
    }
    return { hero: make(drawHero), end: make(drawEnd) }
  }, [q])
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    const { display, sans, mono } = fonts()
    Promise.all([
      document.fonts.load(`700 48px ${display}`),
      document.fonts.load(`400 24px ${sans}`),
      document.fonts.load(`500 24px ${sans}`),
      document.fonts.load(`500 24px ${mono}`),
    ])
      .catch(() => undefined) // a font that fails to load leaves the first draw in place
      .then(() => {
        if (!alive) return
        drawHero(tex.hero.image as HTMLCanvasElement, q)
        drawEnd(tex.end.image as HTMLCanvasElement, q)
        tex.hero.needsUpdate = true
        tex.end.needsUpdate = true
        setVersion((v) => v + 1)
      })
    return () => {
      alive = false
      tex.hero.dispose()
      tex.end.dispose()
    }
  }, [tex, q])

  return { ...tex, version }
}
