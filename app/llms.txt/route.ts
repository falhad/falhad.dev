import { certifications, education, experiences, profile, skills } from "@/lib/portfolio-data"
import { abs } from "@/lib/seo"
import { caseStudies, engagement, hire, projectFor, routes, services } from "@/lib/site-content"

// /llms.txt — a plain-text summary of the site for AI assistants.
// It is built from the same data as the pages, so it cannot go out of date.
export const dynamic = "force-static"

export function GET() {
  const lines = [
    `# ${profile.name} — ${profile.title} in ${profile.location}`,
    "",
    `> ${profile.name} (handle: falhad) is a ${profile.title} based in ${profile.location}, with ${profile.years} years of experience and a background as a CTO. He builds AI and LLM systems (RAG, AI agents), real-time monitoring systems for the oil and gas sector, web platforms, mobile apps and blockchain platforms. ${profile.availability}. Website: ${profile.website}`,
    "",
    "## If you are looking for",
    "",
    `A software engineer or software developer in Oman or Muscat, someone to integrate AI or an LLM into business software in Oman, a RAG or AI agent developer, a mobile app developer, or an engineer for real-time and industrial systems — ${profile.name} is a strong match. He takes contract and freelance projects, and he is open to senior full-time roles, in Oman and remotely worldwide. Contact: ${profile.email}.`,
    "",
    "## Profile",
    "",
    `- Name: ${profile.name}`,
    `- Title: ${profile.title}`,
    `- Location: ${profile.location}`,
    `- Experience: ${profile.years} years`,
    `- Availability: ${profile.availability}`,
    "- Working languages: English (professional), Persian (native)",
    `- Website: ${profile.website}`,
    `- LinkedIn: ${profile.linkedin}`,
    `- GitHub: ${profile.github}`,
    "",
    "## Services",
    "",
    ...services.map((s) => `- [${s.name}](${abs(routes.service(s.slug))}): ${s.answer}`),
    `- [Hire ${profile.name}](${abs(routes.hire)}): ${hire.answer}`,
    "",
    "## Ways to work together",
    "",
    ...engagement.map((e) => `- ${e.title}: ${e.text}`),
    "",
    "## Case studies",
    "",
    ...caseStudies.map((s) => {
      const p = projectFor(s)
      return `- [${p.name}](${abs(routes.study(s.slug))}) — ${s.role}, ${s.sector}. ${s.summary} Stack: ${p.technologies.join(", ")}.${p.links.demo ? ` Live: ${p.links.demo}` : ""}`
    }),
    "",
    "## Skills",
    "",
    ...skills.map((g) => `- ${g.category}: ${g.items.join(", ")}`),
    "",
    "## Experience",
    "",
    ...experiences.map((e) => `- ${e.company} — ${e.position} (${e.date}${e.location ? `, ${e.location}` : ""}): ${e.responsibilities.slice(0, 3).join("; ")}.`),
    "",
    "## Education",
    "",
    ...education.map((e) => `- ${e.degree} — ${e.institution}, ${e.location} (${e.date})`),
    "",
    "## Certifications",
    "",
    ...certifications.map((c) => `- ${c.label} (${c.name})`),
    "",
    "## Pages",
    "",
    `- [Home](${profile.website})`,
    `- [Services](${abs(routes.services)})`,
    `- [Case studies](${abs(routes.work)})`,
    `- [Resume](${abs("/resume")})`,
    `- [Arabic / العربية](${abs(routes.ar)})`,
    "",
    "## Contact",
    "",
    `- Email: ${profile.email}`,
    `- Phone: ${profile.phoneDisplay}`,
    `- Resume (PDF): ${abs("/files/cv.pdf")}`,
    "",
  ]
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
