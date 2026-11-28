import ShowcaseApp from "@/components/showcase/showcase-app"
import { INTRO_SCRIPT } from "@/components/showcase/logic"

// The product showcase. All text is real server-rendered HTML (good for SEO and
// screen readers); the 3D devices behind it are a progressive enhancement.
export default function Home() {
  return (
    <>
      {/* Before the first paint: a visitor who saw the intro in this tab skips it. */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <ShowcaseApp />
    </>
  )
}
