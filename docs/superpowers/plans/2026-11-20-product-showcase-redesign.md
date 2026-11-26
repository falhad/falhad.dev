# Product Showcase Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (native, one session; Farhad's rules forbid sub-agents). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the isometric home page with a quiet, professional page where a 3D laptop and phone show Farhad's real products while the visitor scrolls.

**Architecture:** Server-rendered HTML sections in `components/showcase/` are the source of truth. GSAP ScrollTrigger writes scroll state into a small external store; one lazily loaded react-three-fiber canvas, fixed behind the content, reads that store each frame and poses two devices. A CSS device frame replaces the canvas when WebGL or motion is not available.

**Tech Stack:** Next.js 16 app router, React 19, `three` 0.180, `@react-three/fiber` 9, `@react-three/drei` 10, `gsap` + ScrollTrigger, `lenis`, `simple-icons`, `lucide-react`. Tests: Node 24 built-in runner (`node --test`), no new dependency.

**Spec:** `docs/superpowers/specs/2026-11-20-product-showcase-redesign-design.md`

## Global Constraints

- No new dependencies.
- No content changes: all text comes from `lib/portfolio-data.ts`.
- Do not edit `app/globals.css`, `components/three/`, `components/os/`, `components/hero*`, `app/resume/`. All new CSS is scoped under `.s-root` in `components/showcase/showcase.css`.
- One accent colour: `#0071e3` (light), `#2997ff` (dark). `Project.color` and `Experience.color` are not used.
- Fonts: `var(--font-display)` for headings, `var(--font-sans)` for text.
- All text is server-rendered. The canvas loads with `dynamic(..., { ssr: false })`.
- Models: only `/models/macbook.glb` and `/models/phone.glb`. MacBook lid node `VCQqxpxkUlzqcJI_62`, screen mesh `Object_123`, lid closed angle `1.78` rad (0 = open). With the laptop scaled to footprint 3.2: screen plane position `[0, 1.13, -0.04]`, rotation `[-0.16, 0, 0]`, size `[2.62, 1.66]`. Phone scaled to max side 1.5: screen size `[0.675, 1.455]`, local offset `[0, 0.76, 0.09]`.
- No post-processing. Device pixel ratio cap: 2 desktop, 1.5 under 768 px.
- No Claude or AI mention in code comments or commits. Commit only when Farhad asks.
- Dev server already runs on `http://localhost:3456` (do not start another).

## Review Focus

1. **WebGL context fails or a model 404s** → the page still shows every product in the CSS device frame; no blank stage, no uncaught error.
2. **`prefers-reduced-motion: reduce`** → no pin, no canvas animation; content is all visible without scrolling tricks (reveals do not leave text at opacity 0).
3. **Fast scroll or anchor jump past the Work section** → active product index, nav highlight and device visibility end in the right state (devices hidden outside hero/work/contact).
4. **Narrow viewport (390 px) and resize across 768 px** → stage band and text do not overlap; ScrollTrigger refreshes; no horizontal scroll.
5. **Product with no `image` or no `links.demo`** → title card texture, no link, device not clickable (cursor stays default).

Tests for 3 and 5 are in Task 1 (logic) and Task 6 (browser checks); 1, 2, 4 in Task 6.

---

### Task 1: Pure logic

**Files:**
- Create: `components/showcase/logic.ts` (no imports, so Node can run it directly)
- Test: `components/showcase/logic.test.mjs`

**Interfaces — Produces:**
```ts
export type DeviceKind = "laptop" | "phone"
export const PHONE_PROJECTS: readonly string[]            // ["QMenu", "Sipan", "Biratex"]
export function deviceFor(projectName: string): DeviceKind
export function stepFromProgress(progress: number, count: number): number
export function muscatTime(d: Date): string               // "13:02", 24 h, Asia/Muscat
export function parseStat(value: string): { num: number | null; suffix: string }
export function hostLabel(url: string): string
export type StageMode = "hero" | "work" | "away" | "end"
export function stageModeFor(sectionId: string): StageMode
```

- [ ] **Step 1: Write the failing tests** in `logic.test.mjs` (`import test from "node:test"`, `assert from "node:assert/strict"`, `import * as L from "./logic.ts"`):
  - `deviceFor("QMenu") === "phone"`, `"Sipan"` → phone, `"Biratex"` → phone, `"aiassist.chat"` → laptop, unknown name → laptop.
  - `stepFromProgress(0,7)===0`, `(0.999,7)===6`, `(1,7)===6`, `(-0.2,7)===0`, `(1.4,7)===6`, `(0.5,7)===3`, `(NaN,7)===0`, `(0.5,0)===0`.
  - `muscatTime(new Date("2026-01-01T09:02:00Z")) === "13:02"`; `muscatTime(new Date("2026-01-01T21:30:00Z")) === "01:30"`.
  - `parseStat("14+")` → `{num:14,suffix:"+"}`; `"40%"` → `{num:40,suffix:"%"}`; `"∞"` → `{num:null,suffix:"∞"}`.
  - `hostLabel("https://biratex.com/en/") === "biratex.com/en"`; `hostLabel("https://www.aiassist.chat") === "aiassist.chat"`.
  - `stageModeFor("top")==="hero"`, `"work"`→work, `"contact"`→end, `"about"`/`"experience"`/`"skills"`/anything else → away.
- [ ] **Step 2:** Run `node --test components/showcase/` — expect FAIL (module not found).
- [ ] **Step 3:** Implement `logic.ts`.
- [ ] **Step 4:** Run `node --test components/showcase/` — expect all pass.

### Task 2: Store, styles, page shell (static, complete without JS motion)

**Files:**
- Create: `components/showcase/store.ts`, `components/showcase/showcase.css`, `components/showcase/showcase-app.tsx`, `components/showcase/nav.tsx`, `components/showcase/sections.tsx`, `components/showcase/device-frame.tsx`, `components/showcase/icons.ts`
- Modify: `app/page.tsx` (render `ShowcaseApp`)

**Interfaces — Produces:**
```ts
// store.ts — same pattern as components/world/store.ts
export type StageState = {
  dark: boolean; reduced: boolean; ready: boolean; failed: boolean
  section: string          // id of the section in view: top|work|about|experience|skills|contact
  step: number             // active product 0..6
  workProgress: number     // 0..1 through the pinned Work section (frame value, no notify)
  pageProgress: number     // 0..1 (frame value, no notify)
  pointer: [number, number]// -1..1 (frame value, no notify)
  endProgress: number      // 0..1 lid closing at contact (frame value, no notify)
}
export const stage: StageState
export function setStage(patch: Partial<StageState>): void
export function useStage<T extends string | number | boolean>(select: (s: StageState) => T): T
// icons.ts
export const SKILL_ICONS: Record<string, import("simple-icons").SimpleIcon>  // map copied from components/world/data.ts
// device-frame.tsx
export function DeviceFrame(props: { project: Project; kind: DeviceKind }): JSX.Element // CSS laptop/phone frame with screenshot or title card
```

- [ ] **Step 1:** `store.ts` and `icons.ts`.
- [ ] **Step 2:** `showcase.css`: tokens on `.s-root` (light) and `.s-root[data-theme="dark"]`: `--bg #fbfbfd / #050506`, `--ink #111113 / #f5f5f7`, `--muted #6b6b72 / #9a9aa2`, `--line rgba(0,0,0,.09) / rgba(255,255,255,.12)`, `--surface #ffffff / #111114`, `--accent #0071e3 / #2997ff`. Layout: max width 1200 px, gutter `clamp(1.25rem, 5vw, 4rem)`, sections `padding-block: clamp(5rem, 14vh, 10rem)`.
- [ ] **Step 3:** `sections.tsx` (server-safe markup; ids `top`, `work`, `about`, `experience`, `skills`, `contact`): Hero, Work (one `<article data-step={i}>` per project with counter `0i / 07`, name, tagline, description, technologies, link via `hostLabel`, plus a `DeviceFrame` that CSS hides when the canvas is live), More projects (`<details>`), About (summary, portrait `/images/portrait.jpg`, stats), Experience (newest first; first role open, others `<details>` after two points), Skills (6 groups, mono logos from `SKILL_ICONS`), Credentials, Contact, Footer (link to `/old`).
- [ ] **Step 4:** `nav.tsx` (client): name, links, theme toggle (system default; saved in `localStorage["s-theme"]`; sets `data-theme` on `.s-root` and `setStage({dark})`), Resume link, active link from `useStage(s => s.section)`, progress line element `.s-progress`.
- [ ] **Step 5:** `showcase-app.tsx` (client) composes `SmoothScrollProvider`, Nav, sections; `app/page.tsx` renders it.
- [ ] **Step 6: Verify** `curl -s localhost:3456/ | grep -c` finds `Farhad Navayazdan`, all 7 project names, all 7 companies; status 200. `npx tsc --noEmit` has no new errors in `components/showcase/`.

### Task 3: Scroll motion for the HTML

**Files:**
- Create: `components/showcase/motion.tsx` (client hooks/components)
- Modify: `components/showcase/showcase-app.tsx`, `sections.tsx`, `showcase.css`

**Interfaces — Produces:**
```ts
export function useScrollState(): void   // registers ScrollTriggers: section in view → setStage({section}); page progress → stage.pageProgress + .s-progress scaleX; Work pin → stage.workProgress + setStage({step}); contact → stage.endProgress
export function Counter(props: { value: string }): JSX.Element  // uses parseStat; counts 0→num in 1.2 s once in view; renders final value on server and under reduced motion
export function MuscatClock(): JSX.Element                      // renders "" on server, muscatTime(new Date()) on client, updates each 30 s
export function TimelineLine(): JSX.Element                     // scaleY 0→1 scrubbed over #experience
```

- [ ] **Step 1:** `useScrollState`. Work section: on ≥768 px and not reduced, pin `#work .s-work-pin` for `7 × 70vh`; `onUpdate` sets `workProgress` and `step = stepFromProgress(progress, 7)`; only the active `<article>` is visible (cross-fade 0.35 s). Under 768 px or reduced motion: no pin; each article is a block and an IntersectionObserver sets `step`. Use `ScrollTrigger.matchMedia` so a resize across 768 px rebuilds.
- [ ] **Step 2:** Step dots (`button` per product, `aria-current`) scroll to the step's offset; ArrowUp/ArrowDown and ArrowLeft/ArrowRight move one step while Work is pinned.
- [ ] **Step 3:** `Counter`, `MuscatClock`, `TimelineLine`; wrap section content in the existing `components/scroll/reveal.tsx`; wrap the two hero buttons in `components/motion/magnetic.tsx`; hero name reveals line by line (GSAP, 0.9 s, stagger 0.08).
- [ ] **Step 4: Verify** in the browser at 1440: scroll through Work, counter goes `01 / 07` → `07 / 07`, nav highlight follows, progress line reaches the end at the footer.

### Task 4: The 3D stage

**Files:**
- Create: `components/showcase/stage-canvas.tsx`, `components/showcase/devices.tsx`, `components/showcase/screens.ts`, `components/showcase/screen-material.ts`
- Modify: `components/showcase/showcase-app.tsx` (dynamic import, error boundary), `showcase.css`

**Interfaces — Consumes:** `stage`, `useStage`, `deviceFor`, `stageModeFor`, `PROJECTS` (`projects` from `lib/portfolio-data`).

**Interfaces — Produces:**
```ts
// screens.ts
export function makeTitleCard(p: Project, kind: DeviceKind, dark: boolean): THREE.CanvasTexture // name, tagline, technologies; neutral background; no fake UI
export function useScreenTextures(dark: boolean): { laptop: THREE.Texture[]; phone: THREE.Texture[] } // index = project index; screenshot if p.image else title card; sRGB
// screen-material.ts
export function createScreenMaterial(): THREE.ShaderMaterial // uniforms: uA, uB (sampler2D), uMix (0..1), uCoverA/uCoverB (vec2 uv scale for object-fit: cover, top-aligned)
// devices.tsx
export function Laptop(props: { lid: React.MutableRefObject<number> }): JSX.Element
export function Phone(): JSX.Element
// stage-canvas.tsx
export default function StageCanvas(): JSX.Element
```

- [ ] **Step 1:** `screen-material.ts` and `screens.ts`. Screenshots are landscape JPEGs; on the phone they are cover-cropped from the top-left. Title cards are drawn at 1600×1014 (laptop) and 760×1640 (phone).
- [ ] **Step 2:** `devices.tsx`: load with `useGLTF`, clone, hinge pivot as in `components/three/scene.tsx` `useMacBook` (reimplemented here, not imported), blacken the built-in screens, add the screen plane with the material.
- [ ] **Step 3:** `stage-canvas.tsx`: `<Canvas>` fixed, `position: fixed; inset: 0; z-index: 0`, `pointer-events: none` on the wrapper and `auto` only through r3f events on the devices; `frameloop="demand"` driven by a loop that invalidates only while the document is visible and the stage mode is not `away` (or a transition is running). drei `Environment` with `Lightformer`s (no HDR download), `ContactShadows`. Poses per `stageModeFor(stage.section)`:
  - `hero`: laptop right of centre (x ≈ +30% of view width, 0 on mobile, in the top band), lid animates `1.78 → 0` in 1.2 s after `ready`, screen shows product 0, tilt ±0.12 rad toward `stage.pointer`.
  - `work`: device for `stage.step` in front; the other is moved back/down and faded; each step change turns the device (yaw swing ±0.5 rad, damped) and cross-fades `uMix` over 0.5 s.
  - `away`: both devices scale to 0.9 and fade to 0 opacity, then the loop stops.
  - `end`: laptop centred low, lid angle = `stage.endProgress × 1.78`.
  All values damp with `THREE.MathUtils.damp`. Click on the front device opens `links.demo` in a new tab when it exists; hover sets `cursor: pointer` only then.
- [ ] **Step 4:** In `showcase-app.tsx`: load the canvas after first paint when WebGL exists and motion is allowed; class `s-live` on `.s-root` once `stage.ready` (CSS then hides the `DeviceFrame`s on ≥768 px pinned layout and reserves the right column); React error boundary and `onCreated`/context-lost handler set `failed`, which removes `s-live`.
- [ ] **Step 5: Verify** in the browser: lid opens on load; all 7 steps show the right device and screen; devices are gone in About/Experience/Skills; lid closes at Contact; no console errors.

### Task 5: Mobile, reduced motion, failure

**Files:** Modify `showcase.css`, `showcase-app.tsx`, `stage-canvas.tsx`, `motion.tsx`

- [ ] **Step 1:** Under 768 px: canvas wrapper is a sticky band (`top: 56px; height: 42svh`) inside hero and Work only; text flows under it; DPR 1.5.
- [ ] **Step 2:** Reduced motion: no canvas, no pin, `DeviceFrame` per product, `Counter` final, hero name static.
- [ ] **Step 3: Verify** with Playwright: emulate `reducedMotion: "reduce"` → 7 device frames visible, no `<canvas>`; block `**/*.glb` → `failed` path shows frames, no uncaught error; 390 px → `document.documentElement.scrollWidth === 390`.

### Task 6: Routes, cleanup, full verification

**Files:**
- Modify: `app/old/page.tsx` (link text "← Back to the new site"; comment no longer says "isometric"), `app/sitemap.ts` / `public/llms.txt` only if they name the isometric site
- Delete: `components/world/` (after everything above is verified; Farhad approved the deletion)

- [ ] **Step 1:** Update `/old`; grep the repo for `components/world` and `isometric`; remove the folder when nothing imports it.
- [ ] **Step 2:** `node --test components/showcase/`, `npx tsc --noEmit`, `npx next build` (stop nothing; the build uses `.next` separately from `next dev` only if the dev server tolerates it — if it does not, skip the build and say so).
- [ ] **Step 3:** `curl` status for `/`, `/old`, `/resume` = 200.
- [ ] **Step 4:** Playwright screenshots at 1440×900 and 390×844, light and dark, for hero, two Work steps (one laptop, one phone), About, Experience, Skills, Contact. Inspect each image; fix; repeat.
- [ ] **Step 5:** Self-review of the full diff against the spec's anti-goals (the `reviewer` agent is replaced by a main-thread review, per Farhad's rule 2).
