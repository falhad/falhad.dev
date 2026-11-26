import type { Project } from "@/lib/portfolio-data"
import type { DeviceKind } from "./logic"

/** The screen content for a product: its screenshot, or a title card when there is none. */
function Screen({ project }: { project: Project }) {
  if (project.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.image} alt={`${project.name} — ${project.tagline}`} loading="lazy" decoding="async" />
  }
  return (
    <div className="s-titlecard" style={{ "--c": project.color } as React.CSSProperties}>
      <small>{project.tagline}</small>
      <strong>{project.name}</strong>
      <span>{project.links.demo ? project.technologies.join(" · ") : "Private product · screens are not public"}</span>
    </div>
  )
}

/**
 * A laptop or phone drawn with CSS. It shows while the 3D devices load, and it
 * replaces them when WebGL is not available or the visitor asked for less motion.
 */
export function DeviceFrame({ project, kind, className = "" }: { project: Project; kind: DeviceKind; className?: string }) {
  return (
    <div className={`s-frame s-frame-${kind} ${className}`}>
      <div className="s-frame-screen">
        <Screen project={project} />
      </div>
      {kind === "laptop" && <div className="s-frame-base" aria-hidden />}
    </div>
  )
}
