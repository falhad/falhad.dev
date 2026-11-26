import {
  siDart, siDjango, siDocker, siExpress, siFastapi, siFlutter, siGit, siJavascript, siJetpackcompose, siJira, siKotlin,
  siLangchain, siLaravel, siMongodb, siNeo4j, siNextdotjs, siOpenjdk, siPhp, siPostgresql, siPython, siReact, siRedis, siRust,
  siSocketdotio, siSpringboot, siTypescript, siWebrtc,
  type SimpleIcon,
} from "simple-icons"

/** Brand logo for each skill that has one. Skills without a logo show as text only. */
export const SKILL_ICONS: Record<string, SimpleIcon> = {
  Java: siOpenjdk, Kotlin: siKotlin, Python: siPython, Rust: siRust, Dart: siDart, TypeScript: siTypescript, JavaScript: siJavascript, PHP: siPhp,
  "Spring Boot": siSpringboot, "React.js": siReact, "Next.js": siNextdotjs, "Jetpack Compose": siJetpackcompose, Flutter: siFlutter,
  Django: siDjango, FastAPI: siFastapi, Laravel: siLaravel, "Express.js": siExpress,
  Git: siGit, Docker: siDocker, PostgreSQL: siPostgresql, MongoDB: siMongodb, Redis: siRedis, Neo4j: siNeo4j,
  "Socket.io": siSocketdotio, WebRTC: siWebrtc, LangChain: siLangchain, Jira: siJira,
}
