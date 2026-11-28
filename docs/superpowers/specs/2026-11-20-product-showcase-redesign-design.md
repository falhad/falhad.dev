# Product showcase redesign — design

Date: 2026-11-20
Status: approved 2026-11-20

## Intent

Farhad wants a polished portfolio. Each element must have a purpose for the
visitor. He wants many animations and three.js elements, but the page must stay
clean and professional.

The current home page (the isometric world, uncommitted) does not feel right to
him. The diagnosis, from a section-by-section look at the page:

- It looks like a toy: rainbow blocks, a rocket, a gate, coins. The visitor
  cannot tell what the objects mean.
- The 3D scene and the text compete. Neither helps the other.
- Each card and pedestal has its own colour. There is no single accent.
- The seven real products are not visible. The visitor sees symbols.

The new design turns this around: **the 3D shows the real work.** A realistic
laptop and phone show the real products on their screens. All other motion is
quiet and supports reading.

## Goals

- The visitor understands in 5 seconds who Farhad is and what he builds.
- The visitor sees the real products, on real-looking devices.
- Each animation has a job: show a product, show progress, or show that
  something reacts to the visitor.
- Clean and professional in light and dark, on desktop (1440) and mobile (390).
- Text stays server-rendered HTML. SEO, JSON-LD and metadata stay as they are.

## Non-goals

- No content changes. All text comes from `lib/portfolio-data.ts`, as today.
- No blog, no CMS, no contact form backend.
- No intro sequence, no sound, no custom cursor.
- No changes to `/resume`.

## Anti-goals (a failure even if it works)

- A 3D object that the visitor cannot explain in one sentence.
- More than one accent colour.
- 3D or motion that makes the text harder to read.
- Scroll-jacking. Scroll speed stays native; sections may pin, nothing more.
- A slow first paint. Text must be readable before WebGL loads.

## Approaches

| | Approach | Trade-off | Result |
|---|---|---|---|
| A | **Product showcase.** Quiet page, 3D laptop and phone that show the real products while the visitor scrolls. | Needs a screenshot for each product. | **Picked by Farhad.** The 3D carries real content, so it has meaning. |
| B | Abstract hero. Quiet page with one abstract 3D shape that changes form for each section. | Looks good, but the shape means little. | Rejected: works against "each element has meaning". |
| C | Repair the isometric world: one palette, fewer objects, better materials. | Least work. | Rejected: the toy style stays. |

## Constraints

- Stack stays: Next.js 16 (app router), React 19, Tailwind 3, `three` 0.180,
  `@react-three/fiber` 9, `drei` 10, `gsap`, `lenis`. No new dependencies.
- Reuse `public/models/macbook.glb` (1.2 MB) and `public/models/phone.glb`
  (343 KB). `components/three/scene.tsx` already knows the lid hinge node, the
  screen mesh name and the screen plane positions for both models. Reuse those
  numbers; do not import the old scene.
- `app/globals.css` holds the warm dark theme for the desk site at `/old` and
  for `/resume`. The new page must not change it. All new CSS is scoped under
  one root class, as `components/world/world.css` does today.
- Screenshots exist for 4 of 7 products (`public/images/projects/`): aiassist,
  ellix, ai-energy, qmenu. Biratex's site does not answer. Sipan and Parswater
  have no public link.

## The page

One page at `/`. Sections, top to bottom:

```
┌──────────────────────────────────────────────────────────────┐
│ Farhad Navayazdan      Work  About  Experience  Contact  ◐  CV│
├──────────────────────────────────────────────────────────────┤
│ ● Muscat, Oman · 13:02 local                                 │
│                                                              │
│ Farhad                              ┌───────────────┐        │
│ Navayazdan                          │ real product  │        │
│                                     │ on the screen │        │
│ Senior Software Developer.          └───────────────┘        │
│ I build fast, delightful software   ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔        │
│ [See my work]  [Get in touch]         laptop opens on load   │
├──────────────────────────────────────────────────────────────┤
│ 02 / 07                                                      │
│ ellix.ai                             device turns, screen    │
│ Generative-AI platform               cross-fades to this     │
│ description…                         product                 │
│ Next.js · LLMs · RAG     ellix.ai ↗  (phone for mobile apps) │
├──────────────────────────────────────────────────────────────┤
│ About · counters   │ Experience timeline │ Skills │ Contact  │
└──────────────────────────────────────────────────────────────┘
```

### 1. Navigation

Name on the left, section links in the centre, theme toggle and a Resume link
on the right. The active section is marked. A thin progress line under the bar
shows how far the visitor is down the page. The link to the old sites moves to
the footer.

### 2. Hero

- Left: location with the live local time in Muscat (tells a client the time
  zone), name, title and tagline, two buttons ("See my work", "Get in touch").
- Right: the laptop. On load the lid opens (about 1.2 s) and the screen shows
  the first product. The laptop tilts a few degrees toward the pointer.
- The name reveals line by line. Nothing else moves until the visitor acts.

### 3. Work — the showcase

This is the main part of the page.

- The section pins. The text column is on the left; the device stage is on the
  right and stays in place.
- The 7 products are scroll steps. For each step the text changes (name,
  tagline, description, technologies, live link) and a counter shows `02 / 07`.
- On each step the device turns and its screen cross-fades to that product.
- Web products show on the laptop. Mobile products show on the phone: the
  laptop moves back and the phone comes forward. Device per product:
  aiassist.chat, ellix.ai, AI Energy, Parswater → laptop; QMenu, Sipan → phone;
  Biratex → phone (it is built with Jetpack Compose for Android and desktop).
- A click on the device opens the live site, when a link exists.
- Step dots at the side let the visitor jump to a product. Arrow keys work too.
- After the last product the section unpins and the devices leave the stage.
- Below it: "More projects" — the 12 older projects as a compact, collapsed
  list, as today.

**Screens.** Each product gets a texture. If `image` exists in the data, the
screen shows that screenshot. If not, the screen shows a title card drawn on a
canvas: product name, tagline and technologies on a neutral background. The
title card is clearly a card, not a fake interface. When Farhad adds an `image`
later, the real screenshot replaces the card with no code change. *(My call.)*

### 4. About

Summary text, portrait, and the four stats. The numbers count up once when
they enter the view. Resume and GitHub buttons.

### 5. Experience

A vertical timeline, newest first. A line draws down the side as the visitor
scrolls; the dot of the current role fills. Each role shows company, position,
dates, place and responsibilities. The newest role is open; older roles show
the first two points and expand on click. No 3D here: this section is for
reading.

### 6. Skills

Six groups, as in the data. Skills that have a brand logo show it in one
colour (ink); the logo takes the accent colour on hover. No colour strips, no
3D wall.

### 7. Credentials and contact

- Education, certifications (each links to its document), awards.
- Contact: email with a copy button, phone, LinkedIn, GitHub, Resume.
- The laptop returns here and its lid closes as the visitor reaches the end of
  the page. It marks the end of the visit.
- Footer: copyright, a link to `/old`.

## Look

- Neutral palette. Light: near-white background, near-black ink. Dark:
  near-black background, near-white ink. Light and dark both follow the system
  setting; the toggle overrides it and the choice is saved.
- One accent colour: blue (`#0071e3` light, `#2997ff` dark). It marks links,
  the primary button, the active nav item and progress. *(My call. The
  per-project colours in the data are not used on this page.)*
- Type: Bricolage Grotesque for headings, Inter for text. Both load already.
- Large type, much white space, a 12-column grid, hairline borders. Depth comes
  from the devices and soft shadows, not from glass cards.

## Motion

Each motion has one job.

| Motion | Job |
|---|---|
| Laptop lid opens on load | Introduces the device that will show the work |
| Device turns, screen cross-fades per product | Shows the product |
| Laptop ↔ phone swap | Says "this one is a mobile app" |
| Device tilts toward the pointer | Shows the scene is live |
| Text reveals on entry (once) | Guides the eye to new content |
| Stat counters | Draws attention to the numbers once |
| Timeline line draws | Shows position in the career |
| Nav progress line, step counter | Shows position on the page |
| Magnetic primary buttons | Shows what is clickable |
| Lid closes at the end | Marks the end |

GSAP ScrollTrigger drives scroll motion. Lenis gives smooth scroll, as it does
today through `components/scroll/smooth-scroll-provider.tsx`.

## Architecture

New folder `components/showcase/`. The isometric world (`components/world/`) is
deleted after the new page is verified. Copy what is useful first (the store
pattern, the brand-icon map in `data.ts`).

- `showcase-app.tsx` — the page: sections as server-rendered HTML.
- `showcase.css` — all styles, scoped under `.s-root`, with light and dark
  tokens.
- `stage-canvas.tsx` — the one WebGL canvas, loaded with
  `dynamic(..., { ssr: false })` after the text has painted. Fixed behind the
  content, pointer events only on the devices.
- `devices.tsx` — laptop (with lid hinge) and phone, each with a screen plane.
- `screen-material.ts` — a small shader material that cross-fades between two
  textures.
- `screens.ts` — builds the texture for each product: screenshot or title card.
- `store.ts` — a small external store (same pattern as `components/world/
  store.ts`): active product index, stage pose, theme. The HTML writes to it;
  the canvas reads from it each frame. React does not re-render on scroll.
- `timeline.tsx`, `skills.tsx`, `counter.tsx`, `nav.tsx` — section parts.

Data flow: scroll → ScrollTrigger → store → canvas frame loop. The HTML is the
source of truth; the canvas only follows it.

### Routes

- `/` — the new showcase. Canonical, indexed.
- `/old` — the desk site, as today, `noindex`.
- The isometric world gets no route. Farhad decided: delete it if it is not
  needed. It is deleted as the last step, after the new page is verified.

## States and fallbacks

- **Loading:** text is visible at once. The stage shows a soft placeholder
  shape until the models are ready, then the laptop fades in and opens.
- **No WebGL, or the canvas fails:** an error boundary swaps the stage for a
  CSS device frame that shows the same screenshots and title cards. The page
  works in full.
- **Reduced motion:** no pinning, no lid animation, no turns. Products are a
  plain list; each shows its screenshot in the CSS device frame. Reveals and
  counters show their final state.
- **Mobile (390):** the stage is a sticky band in the top 42% of the screen;
  the product text scrolls under it. Device pixel ratio is capped at 2 (1.5 on
  mobile).
- **Product with no link:** no link is shown and the device is not clickable.
- **Tab hidden or stage off-screen:** the render loop stops.

## Performance budget

- Models: 1.55 MB total (today's desk scene loads 11 models, about 8 MB).
- Screenshots: served from `public/images/projects/`, largest side 1600 px.
- Canvas code is in its own chunk and loads after first paint.
- No post-processing passes. Soft contact shadow and an environment light only.

## Verification

- `tsc --noEmit` and `next build` pass.
- `curl` on `/`, `/old`, `/resume` returns 200. The HTML of `/`
  contains the name, all 7 project names and all 7 companies (server-rendered).
- Playwright screenshots at 1440 and 390, light and dark, of each section;
  inspect them and fix what is wrong.
- Step through all 7 products and check the right device and screen show.
- Emulate reduced motion and a WebGL failure; check both fallbacks.
- No console errors.

## Left to the builder

- Exact camera poses, easing curves and durations.
- The exact layout of the title card.
- Whether the timeline expand uses `<details>` or a button.

## Decided by Farhad

1. No screenshots exist for Biratex, Sipan and Parswater. These three show
   title cards.
2. The isometric world is deleted if the new page does not need it.

## Changes made during the build

- **Work pins on mobile too.** The spec said "no pin under 768 px". One layout
  rule for all widths is simpler and the product text fits under the device.
  The plain list is used only for reduced motion, no WebGL, or a viewport
  shorter than 560 px.
- **Devices follow layout boxes.** Each part of the page has a box
  (`.s-anchor[data-stage]`). The 3D device reads the box position each frame.
  This replaced fixed poses and the "sticky band" for mobile.
- **Laptop screen position is measured from the model.** The numbers copied
  from the desk scene put the picture about 1 unit in front of the lid. The
  code now reads the display mesh and places the plane on it.
- **Browser bar on laptop screenshots.** The screenshots are 16:9 and the
  display is about 3:2. A bar with the product address fills the difference,
  so the page is not cut at the sides.
- **No contact shadow.** It was not visible from the camera angle.
- **Hero text uses CSS animation, not GSAP**, so the name does not flash
  before the script loads.
- **The isometric world is deleted** (`components/world/`).

## Second pass: more professional (2026-11-20)

Farhad liked the first build but wanted it more professional. Ideas came from
current award winners (Awwwards portfolio category, Siteinspire) and from
guides for senior engineer portfolios. No site was copied.

- **Atmosphere:** faint column grid lines, a soft accent light at the top of
  the page, film grain, a light behind each 3D device, a ground shadow under
  the laptop, and a slow float.
- **Fine detail:** a mono font (JetBrains Mono) for labels; section labels with
  a hairline and a count.
- **Hero meta strip:** role, years, projects, and the product now on the
  laptop screen.
- **Stack strip:** one slow line of the tools that have a logo.
- **Work:** a facts table per product (stack, live link or "Not public") and a
  named rail with a progress fill per product. The rail replaces the dots.
- **Pointer label** "Open live site" over a device that has a link.
- **About:** the summary lights up word by word with scroll.
- **Experience:** index rows with a period column.
- **Contact:** a large call to action with the email as the main link; footer
  with place, local time, and "back to top".
- Tried and removed: large outlined numbers behind the product text. They
  crossed the text and hurt reading.

## Third pass: live screens, motion, skills (2026-11-20)

- **Scrolling screens.** `Project.screen` is an optional tall capture of the live product (`public/images/screens/*.webp`, page width 1425 px). The screen shader shows a window of the texture and scrolls it under a fixed browser bar (`ScreenWindow` in `screen-material.ts`). In Work, the visitor's scroll through a product's step drives the scroll (`stage.stepProgress`, after a hold at the top). In the hero, it drifts slowly. Captures exist for aiassist.chat and ellix.ai.
- **Cover cards.** A product with no screenshot shows a designed card in its own colour (`Project.color`), with a status line: its address, or "Private product".
- **Smaller textures on small screens.** Below 768 px all screen canvases use a 0.6 scale.
- **Motion.** Headings rise word by word out of a mask (`Words`). The product text changes line by line, and the name rises out of a mask. The navigation and the hero meta strip arrive in order at page load.
- **Skills.** `coreSkills` in `lib/portfolio-data.ts` lists the tools used most. They show first and large, each with the products that use it (matched against `projects[].technologies`). The same tools are stronger in the group lists.
- **Email.** The contact address is `hi@farhad.work` (`profile.email`, `public/llms.txt`, and the note in the old site scene).
- **Known gaps.** `biratex.com` and `nova.ai-energy.om` had no DNS record on 2026-11-20. `qmenu.us` blocks automated capture. These products keep their old image or a cover card.

## Fourth pass: cinematic art direction (2026-11-26)

Farhad asked for a page that makes the visitor say "wow", and gave full freedom. The three earlier passes polished a safe look (white page, one blue accent, quiet motion). This pass changes the art direction. It **cancels these earlier rules**: one accent colour, no intro, no custom cursor. The engine stays: server-rendered text, one 3D canvas for the devices, the scroll → store → canvas data flow, and the static fallback.

Approaches considered: (A) cinematic showcase on the current engine — picked; (B) a particle field that forms a shape per topic — rejected, it hides the real products and is near the "toy" look; (C) type only, no 3D — rejected, it drops the 3D Farhad likes.

- **Dark by default.** The page no longer follows the system setting. The toggle still works and the choice is saved. Light is a warm paper theme.
- **Signal colour.** Outside Work the accent is orange (`BASE_ACCENT` in `palette.ts`). Inside Work each product brings its own colour (`Project.color`): links, rail, the light behind the device and the background all glide to it. The colour is the registered CSS property `--s-accent` (the old routes use `--accent` for their own theme).
- **Living background** (`aurora.tsx`). Slow coloured smoke, drawn by a small fragment shader in its own canvas at 0.34 of the screen size. It takes the accent colour, a soft light follows the pointer, and the page scroll pushes it. It is separate from the 3D canvas, so the devices still draw on demand only. With reduced motion it draws a still picture. With no WebGL the CSS gradients of `.s-backdrop` show.
- **Poster type.** Bricolage Grotesque now loads its width axis (`wdth`), and large type is condensed (75–82%). Key words in headings are set in Instrument Serif italic in the accent colour: write `*word*` in a `Words` text.
- **Hero.** The name fills the page width (container units). It is white with a "difference" blend, so it inverts where it crosses the 3D cards, which now float over its top right corner. `.s-main` has no z-index, or the blend would not see the canvas.
- **Opening** (`intro.tsx`). A count from 0 to 100 that waits for the 3D stage (1.5 s at least, 4 s at most), then a curtain lifts and the hero comes in letter by letter. Once per tab (`sessionStorage`, checked by an inline script in `app/page.tsx` before the first paint). Not shown with reduced motion or without JavaScript.
- **Pointer** (`cursor.tsx`). A dot and a ring replace the native pointer on mouse devices. The ring grows over links; over a device with a live link, or an element with `data-cursor="text"`, it becomes a disc with a label. It also feeds `--mx`/`--my` to `.s-spot` cards (the core tools) for the light that follows the pointer.
- **Statement band** (`Marquee` in `motion.tsx`). Very large words that move with the scroll: faster, leaning, and reversing with the scroll direction.
- **Work.** The product name stands very large and faint behind the device (`Ghost`) and drifts with the scroll. A product change splits the screen picture into its colours for a moment (`screen-material.ts`).
- **Navigation.** A floating pill. On small screens it sits at the bottom, like an app bar. The parts of the bar animate, not the bar: a transform on the bar would trap the fixed pill.
- **Footer.** The name once more at full width; it fills with colour on hover.
- **Outlined type is not used.** The variable font builds letters from parts that overlap, and `-webkit-text-stroke` shows the joins. Large decorative type uses a faint fill.
- **Content.** The About title no longer says "Fourteen years": the data says 12+.

## Fifth pass: hero devices, contact type, product screens (2026-11-26)

Farhad liked the fourth pass but not the hero cards and the contact card. A first try (a deck of product cards that shuffles, and a contact card with a foil effect) was also rejected and is removed. He then chose these options:

- **Hero: the real devices.** The 3D laptop and phone stand together at the top right of the name. The laptop uses the box `[data-stage="hero"]`, the phone the small box `[data-stage="hero-phone"]` inside it, and the phone stands in front (`z` 1.6). Each device goes through its own products, one each `HERO_HOLD` seconds; the phone changes half a beat after the laptop. A tall capture moves down a little while it shows. The light behind each device takes the colour of the product on its screen. On the way to Work the laptop glides to the Work box and the phone leaves. `cards.tsx` and `bookends.ts` are deleted.
- **Hand-over rule.** A device waits for the other device to leave only when it comes onto the stage (`Motion.wait`). A device that is already on stage does not hide when the other one leaves.
- **Contact: no object.** One column. The headline is `min(15.5cqi, 25svh)` and the email is `min(8.2cqi, 12svh)`, so they are very large but the section still fits one screen.
- **Product screens.** New captures (webp) for aiassist.chat, ellix.ai (1585 x 3300) and QMenu (phone, 800 x 1720). Esbaar, Parswater, Sipan and Biratex have no capture: each gets a drawn app screen (`MOCK` in `screens.ts`). Each mockup carries a "CONCEPT MOCKUP" label and shows grey bars in place of numbers, so nobody reads it as real data. A product with no capture and no mockup gets a cover with its name and facts.
- **Open point.** On 2026-11-26 `nova.ai-energy.om` and `biratex.com` did not resolve in public DNS, so no capture was possible. The page still links to them.

## Sixth pass: pages for search engines and AI assistants (2026-11-28)

**Why.** The site had two URLs (`/` and `/resume`). A person who asks a search
engine or an AI assistant "who can do AI integration in Oman" asks a long,
specific question. One page that says everything matches few such questions.
The goal: more pages, each with one direct answer, and the same facts as data.

**Decisions by Farhad.** Full option (service pages, case studies, structured
data, fact fixes). 14+ years. Open to both contract work and full-time roles.
An Arabic page.

**Approaches considered.**

| Approach | Trade-off | Picked |
|---|---|---|
| Full: service pages, case studies, Arabic page, structured data | About 13 new URLs. More text to keep true. | Yes |
| One "Work with me" page with an FAQ, plus structured data | Small. Still few URLs. | No |
| Fix the facts only | Very small. No new match for search questions. | No |

**What exists now.**

- `lib/site-content.ts`: the text of the services, the hire page and the eight
  case studies. `lib/site-content-ar.ts`: the Arabic text. Every fact comes from
  `lib/portfolio-data.ts`. Do not add a number, a client or a result that is
  not true.
- `lib/seo.ts`: shared metadata, the social image, hreflang, and the builders of
  the structured data (`Person`, `ProfessionalService` with a `Service` catalog,
  `FAQPage`, `BreadcrumbList`, `Article` per case study).
- Routes: `/services`, `/services/ai-integration-oman`,
  `/services/software-development-oman`, `/hire`, `/work`, `/work/[slug]`
  (8 pages), `/ar`.
- `components/site/`: `PageShell` (nav, footer, theme), the page parts and
  `pages.css`. The pages use the colours and type of the home page. They are
  plain server-rendered HTML: no 3D and no scroll effects.
- Two root layouts: `app/(site)` (English) and `app/(ar)` (Arabic,
  `<html lang="ar" dir="rtl">`). A link between the two must be a plain `<a>`,
  because the browser must load a new document.
- `/llms.txt` is a route (`app/llms.txt/route.ts`) built from the same data.
  `/og.png` is a route with a fixed URL, so every page can name it.
- `profile.years` and `profile.availability` are the one source for "14+" and
  for the availability sentence.
- Home page: a "Story" row per product links to its case study, a Services
  section (05) links to the service pages, and the footer links to all of them.
- AI Energy and Biratex have no link now (`offline: true`): their domains did
  not resolve on 2026-11-28.

**Left to the owner.** The Arabic text needs a check by a native speaker. The
case study text is built from the CV: add real results when they can be public.
Work outside the site (LinkedIn, GitHub, Google Business Profile, Bing
Webmaster Tools, directory listings) has more effect than the pages.
