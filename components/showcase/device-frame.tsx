import { profile, type Project } from "@/lib/portfolio-data"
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

/**
 * The hero's stack of cards, drawn with CSS: the person's card in front and
 * product screens behind it. It shows while the 3D stack loads, and instead of
 * it when WebGL is not available or the visitor asked for less motion.
 */
export function CardStackFrame({ projects, className = "" }: { projects: Project[]; className?: string }) {
  return (
    <div className={`s-stack ${className}`} aria-hidden>
      {projects.map((p, i) => (
        <div key={p.name} className="s-stack-card" style={{ "--i": projects.length - i } as React.CSSProperties}>
          <Screen project={p} />
        </div>
      ))}
      <div className="s-stack-card s-stack-front" style={{ "--i": 0 } as React.CSSProperties}>
        <b>{profile.name[0]}</b>
        <strong>{profile.name}</strong>
        <span>{profile.title}</span>
      </div>
    </div>
  )
}
