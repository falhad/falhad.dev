// Text for the content pages: services, the hire page and the case studies.
// Every fact here comes from `portfolio-data.ts` (the CV). Do not add a number,
// a client name or a result that is not true: search engines and AI assistants
// repeat this text as fact.

import { experiences, profile, projects, type Project } from "./portfolio-data"

export type Faq = { q: string; a: string }
export type Block = { title: string; text: string }

/* ─────────────────────────────── case studies ─────────────────────────────── */

export type CaseStudy = {
  slug: string
  /** Must match a `projects[].name`. */
  project: string
  /** One line for the page title and the lists. */
  headline: string
  sector: string
  role: string
  period?: string
  place?: string
  /** A direct answer to "what is this product?", in two or three sentences. */
  summary: string
  need: string
  built: string[]
  /** Only facts from the CV. Leave empty when there is no public result. */
  results: string[]
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "aiassist-chat",
    project: "aiassist.chat",
    headline: "An AI support assistant that answers from a company's own knowledge base",
    sector: "SaaS · Customer support",
    role: "Founder and engineer",
    summary:
      "aiassist.chat is a multi-tenant AI assistant platform. A company adds its own documents, and a chat widget on its website answers visitors from that knowledge base. Farhad Navayazdan founded, designed and built it end to end.",
    need:
      "A general chatbot does not know a company's products, prices or policies. Support teams need answers that come from their own content, on their own website, without building an AI stack themselves.",
    built: [
      "Retrieval-augmented generation (RAG): the assistant searches the customer's knowledge base and answers from what it finds.",
      "Vector search over the uploaded content.",
      "Integrations with AI model services.",
      "A chat widget that a customer embeds in a website.",
      "Multi-tenant design: each customer has its own data and settings.",
      "Live analytics and team tools for the support team.",
    ],
    results: ["Live at aiassist.chat.", "Built by one engineer, from the first idea to production."],
  },
  {
    slug: "ellix-ai",
    project: "ellix.ai",
    headline: "A generative-AI platform for LLM workflows and assistants",
    sector: "Generative AI",
    role: "Founder and engineer",
    summary:
      "ellix.ai is a generative-AI platform that Farhad Navayazdan builds as an independent product. It explores workflows and assistants that run on large language models (LLMs).",
    need:
      "Language models are useful only when they are part of a real workflow. ellix.ai is the place where Farhad tests new LLM patterns in a working product before he uses them in client systems.",
    built: [
      "LLM-powered workflows and assistants.",
      "Retrieval-augmented generation (RAG) over stored content.",
      "A Next.js web application.",
    ],
    results: ["Live at ellix.ai."],
  },
  {
    slug: "ai-energy",
    project: "AI Energy",
    headline: "An AI-powered energy platform on an event-driven Python backend",
    sector: "Energy",
    role: "Software engineer",
    place: "Oman",
    summary:
      "AI Energy is an AI-powered platform for the energy sector. It has a scalable, event-driven backend in Python with asynchronous processing, and a modern Next.js frontend.",
    need:
      "Energy data arrives all the time and in large volumes. The platform had to process it without blocking, and show the results in a clear web interface.",
    built: [
      "An event-driven backend in Python.",
      "Asynchronous processing, so slow jobs do not block the rest of the system.",
      "A Next.js frontend for the people who use the data.",
    ],
    results: [],
  },
  {
    slug: "esbaar",
    project: "Esbaar",
    headline: "Drone operations and live rig monitoring for oil and gas in Oman",
    sector: "Oil and gas · Industrial",
    role: "Senior Software Engineer",
    period: "October 2023 to present",
    place: "Muscat, Oman",
    summary:
      "At Esbaar in Muscat, Farhad Navayazdan designs and develops industrial web platforms for oil and gas operators in Oman. The platforms cover drone operations, permitting and data processing, and live monitoring of drilling rigs with video and telemetry.",
    need:
      "Operators need to see a rig that is far away: live video, and live drilling data. Drone teams need one place to plan flights, get permits and process the data they collect.",
    built: [
      "Web platforms for drone operations, permitting and data processing with Rust, Next.js, FastAPI and PostgreSQL/PostGIS.",
      "WebRTC video streaming for remote rig monitoring.",
      "Live WITS drilling telemetry, sent to the browser through Socket.IO.",
      "Operational dashboards, redesigned in React.",
      "Python services and Next.js interfaces for industrial data ingestion, video workflows and enterprise AI applications.",
      "S3-compatible storage, Docker and k3s for deployment.",
    ],
    results: ["Refactored and optimized the industrial software: lower resource use and easier maintenance."],
  },
  {
    slug: "biratex",
    project: "Biratex",
    headline: "A cryptocurrency exchange with Android and desktop apps",
    sector: "Fintech · Crypto",
    role: "Software Engineer and CTO",
    period: "April 2021 to September 2023",
    place: "Tehran, Iran",
    summary:
      "Biratex is a cryptocurrency exchange for buying and selling popular digital currencies. Farhad Navayazdan was its CTO. He built the backend with Spring Boot and the Android and desktop apps with Kotlin and Jetpack Compose.",
    need:
      "An exchange holds money, so it must be secure and it must stay up under load. The team also wanted one codebase style for Android and desktop.",
    built: [
      "Exchange backend services with Spring Boot.",
      "An Android app with Kotlin and Jetpack Compose.",
      "A desktop app with Compose for Desktop.",
      "A stock-market analysis platform with Python and AI.",
      "CI/CD pipelines with Docker and Kubernetes.",
      "Infrastructure monitoring and deployment pipelines, as the lead of DevOps.",
    ],
    results: [],
  },
  {
    slug: "qmenu",
    project: "QMenu",
    headline: "A digital restaurant menu app used with 14,000+ restaurants",
    sector: "Restaurants · Mobile",
    role: "Mobile engineer",
    summary:
      "QMenu is a Flutter mobile app for digital restaurant menus. QMenu is a partner of 14,000+ restaurants. The app improves the customer experience and makes restaurant operations more efficient.",
    need:
      "Restaurants want guests to read the menu and order on a phone. One app has to work the same on iOS and Android.",
    built: ["A cross-platform mobile app with Flutter and Dart.", "Digital menus for restaurant guests."],
    results: ["QMenu is a partner of 14,000+ restaurants."],
  },
  {
    slug: "sipan",
    project: "Sipan",
    headline: "Equipment inspection and lifecycle management for a national oil company",
    sector: "Oil and gas · Field operations",
    role: "Senior Software Engineer (contract)",
    period: "May 2022 to August 2023",
    summary:
      "Sipan is a web and mobile application for equipment inspection, lifecycle management, ticketing and reports. Farhad Navayazdan designed and developed it for a national oil company. It has a Kotlin Android app and a Django backend.",
    need:
      "Inspectors work in the field, often with no network. The company needed the full history of each piece of equipment, guided inspections, and reports that each team can shape.",
    built: [
      "A Kotlin Android app for inspectors, with a Django and PostgreSQL backend.",
      "Offline use, so work continues without a network.",
      "Guided inspections and tickets with photos and other media.",
      "Equipment lifecycle tracking: usage history and maintenance.",
      "User management with role-based access control.",
      "Dashboards and reports that users can customize.",
      "An Android SIP client for calls.",
    ],
    results: ["Planned the next features: Risk-Based Inspection (RBI) and Preventive Maintenance Optimization (PMO)."],
  },
  {
    slug: "parswater",
    project: "Parswater",
    headline: "A blockchain platform that turns water shares into tokens",
    sector: "Blockchain · Utilities",
    role: "Team Lead",
    period: "May 2020 to March 2021",
    place: "Yazd, Iran",
    summary:
      "Parswater is a blockchain platform for water-share tokenization. People trade water resources through smart contracts, and each transaction is tracked on a decentralized ledger. Farhad Navayazdan led the team that designed and built it.",
    need:
      "Water shares change hands, and each trade must be secure and visible to all sides. Paper records and one central database do not give that trust.",
    built: [
      "Smart contracts for trading water shares.",
      "Decentralized transaction tracking.",
      "Detailed analytics.",
      "A web application with React and Node.js.",
      "Performance work for reliability and scale.",
    ],
    results: ["The platform became part of a larger solution for energy and utility resource management."],
  },
]

export function projectFor(study: CaseStudy): Project {
  const p = projects.find((x) => x.name === study.project)
  if (!p) throw new Error(`No project named "${study.project}" for case study "${study.slug}"`)
  return p
}

export function studyForProject(name: string): CaseStudy | undefined {
  return caseStudies.find((s) => s.project === name)
}

/* ─────────────────────────────── services ─────────────────────────────── */

export type Service = {
  slug: string
  name: string
  /** The page heading. `*word*` is set in the italic serif. */
  title: string
  metaTitle: string
  metaDescription: string
  /** The direct answer, first on the page. */
  answer: string
  audience: string[]
  deliver: Block[]
  /** Case study slugs that prove the service. */
  proof: string[]
  stack: string[]
  faqs: Faq[]
}

const current = experiences[0]

export const process: Block[] = [
  { title: "Understand", text: "We talk about the business need, the users and the limits: time, budget, data and security. You get a short written scope." },
  { title: "Design", text: "I design the system: the parts, the data, the risks. You see the plan before any large work starts." },
  { title: "Build", text: "I build in small steps and show working software often. You can change direction early, when it is cheap." },
  { title: "Launch and hand over", text: "I deploy, monitor and document the system. Your team gets the code, the documents and the knowledge to run it." },
]

export const engagement: Block[] = [
  { title: "Project", text: "A fixed scope with a clear result: a product, a feature or an AI integration, from requirements to launch." },
  { title: "Contract", text: "Part-time or full-time work for a period, inside your team. Good for a hard problem or a missing senior skill." },
  { title: "Senior role", text: "A full-time senior or lead position in Oman, or remote. I am open to the right team." },
]

export const services: Service[] = [
  {
    slug: "ai-integration-oman",
    name: "AI and LLM integration",
    title: "AI integration for companies in *Oman.*",
    metaTitle: "AI Integration & LLM Development in Oman — RAG, AI Agents, Chatbots",
    metaDescription:
      `AI integration in Oman by ${profile.name}, a senior software engineer in Muscat with ${profile.years} years of experience. RAG over your own documents, AI assistants, AI agents and LLM features in your existing software.`,
    answer:
      `${profile.name} is a senior software engineer in ${profile.location} who adds AI to real business software. He builds assistants that answer from your own documents (RAG), AI agents that do tasks in your systems, and LLM features inside the products you already have. He has ${profile.years} years of experience and has built and launched his own AI products.`,
    audience: [
      "A company in Oman that wants an assistant that knows its own documents, policies or products.",
      "A team that has software already and wants to add AI features to it.",
      "An industrial or energy operator that wants AI on its own data, with control of where the data goes.",
      "A founder who wants to launch an AI product and needs a senior engineer to build it.",
    ],
    deliver: [
      { title: "Assistants on your own knowledge (RAG)", text: "Retrieval-augmented generation: the system searches your documents first, then the model answers from what it found. The answers stay close to your real content." },
      { title: "AI agents", text: "A model that uses tools: it reads from your systems, calls your APIs and completes a task in steps, with limits that you set." },
      { title: "AI inside existing software", text: "Search, summaries, classification, extraction from documents, and chat. Added to your web or mobile product, not as a separate toy." },
      { title: "The parts around the model", text: "Vector databases, embeddings, prompt design, evaluation, cost control, logging and access control. These decide if an AI feature works in production." },
      { title: "Deployment that fits your rules", text: "Cloud AI services where that is allowed. Self-hosted components on your own servers where the data must stay inside." },
    ],
    proof: ["aiassist-chat", "ellix-ai", "ai-energy", "esbaar"],
    stack: ["LLMs", "RAG", "AI Agents", "Vector DBs", "Embeddings", "LangChain", "Qdrant", "Python", "FastAPI", "Rust", "Next.js", "PostgreSQL", "Docker"],
    faqs: [
      {
        q: "Who can integrate AI or an LLM into our software in Oman?",
        a: `${profile.name} is a senior software engineer in Muscat, Oman, who does this work. He builds RAG systems, AI assistants and AI agents, and he connects them to existing web, mobile and industrial software.`,
      },
      {
        q: "What is RAG, and when do we need it?",
        a: "RAG means retrieval-augmented generation. The system first searches your own documents, then gives the results to the language model to write the answer. You need it when the assistant must answer from your company's content and not from general knowledge.",
      },
      {
        q: "Can the AI work on private company data?",
        a: "Yes. The design starts with your data rules. Access control decides who can ask what. Where the data must not leave your network, the storage, the search and other components can run on your own servers.",
      },
      {
        q: "Do you work only with one AI provider?",
        a: "No. The system is built so the model can change. The choice of model depends on quality, cost, speed and your data rules.",
      },
      {
        q: "Have you built AI products before?",
        a: "Yes. Farhad founded and built aiassist.chat, a multi-tenant AI assistant platform with RAG, vector search and an embeddable website widget. He also builds ellix.ai, a generative-AI platform, and enterprise AI applications at Esbaar in Muscat.",
      },
      {
        q: "How do we start?",
        a: `Send an email to ${profile.email} with the problem you want to solve. The first step is a short call and a written scope.`,
      },
    ],
  },
  {
    slug: "software-development-oman",
    name: "Custom software development",
    title: "Custom software development in *Oman.*",
    metaTitle: "Custom Software Development in Oman — Web, Mobile & Real-time Systems",
    metaDescription:
      `Custom software development in Muscat, Oman by ${profile.name}: web platforms, mobile apps, real-time monitoring and industrial systems for oil and gas. ${profile.years} years of experience, from requirements to launch.`,
    answer:
      `${profile.name} is a senior software engineer in ${profile.location} who builds custom software from the first requirement to launch. He builds web platforms, mobile apps, and real-time systems with live video and telemetry. He has ${profile.years} years of experience, and he works now on industrial platforms for oil and gas operators in Oman.`,
    audience: [
      "A company in Oman that needs a web platform or an internal system built for its own process.",
      "An oil and gas or industrial operator that needs live monitoring, field tools or data platforms.",
      "A business that needs an Android, iOS or cross-platform mobile app.",
      "A startup that needs one senior engineer to take a product from zero to launch.",
    ],
    deliver: [
      { title: "Web platforms", text: "Dashboards, portals and internal systems with Next.js and React, on backends in Rust, Python, Kotlin or Java." },
      { title: "Mobile apps", text: "Native Android with Kotlin and Jetpack Compose. Cross-platform apps with Flutter or Kotlin Multiplatform. Offline use where the field needs it." },
      { title: "Real-time systems", text: "Live video with WebRTC, live data with WebSockets and Socket.IO, and industrial telemetry such as WITS." },
      { title: "Backends and data", text: "APIs, event-driven services, PostgreSQL and PostGIS, Redis, and role-based access control." },
      { title: "Infrastructure", text: "Docker, Kubernetes or k3s, CI/CD pipelines and monitoring. CCNP-level network knowledge for systems that depend on the network." },
    ],
    proof: ["esbaar", "sipan", "biratex", "qmenu", "parswater"],
    stack: ["Rust", "Kotlin", "Python", "TypeScript", "Next.js", "React.js", "FastAPI", "Django", "Spring Boot", "Flutter", "Jetpack Compose", "PostgreSQL", "PostGIS", "Redis", "WebRTC", "Docker", "Kubernetes / k3s"],
    faqs: [
      {
        q: "Who can build custom software for a company in Oman?",
        a: `${profile.name} is a senior software engineer based in Muscat, Oman. He builds web platforms, mobile apps and real-time systems, and he owns the work from requirements and system design to delivery.`,
      },
      {
        q: "Do you have experience with oil and gas software?",
        a: `Yes. At ${current.company} in Muscat he builds platforms for drone operations and live rig monitoring with WebRTC video and WITS drilling telemetry. Before that he built an equipment inspection and lifecycle system for a national oil company.`,
      },
      {
        q: "Can you build both the web system and the mobile app?",
        a: "Yes. He builds the backend, the web interface and the mobile apps, so the parts fit together and one person is responsible for the whole system.",
      },
      {
        q: "Can you take over or improve an existing system?",
        a: "Yes. He has refactored and optimized industrial software to lower its resource use and make it easier to maintain.",
      },
      {
        q: "Where do you work?",
        a: "In Muscat, on site or hybrid, and remote for teams in other countries.",
      },
      {
        q: "Which languages do you work in?",
        a: "English for work and documents. Persian is his first language.",
      },
    ],
  },
]

export function serviceBySlug(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug)
}

/* ─────────────────────────────── hire page ─────────────────────────────── */

export const hire = {
  metaTitle: "Hire a Senior Software Engineer in Oman — AI, Web & Mobile",
  metaDescription: `Hire ${profile.name}, a senior software engineer in Muscat, Oman with ${profile.years} years of experience and a CTO background. Available for contract projects and senior roles: AI and LLM integration, web, mobile and real-time systems.`,
  title: "Hire a senior software engineer in *Oman.*",
  answer: `${profile.name} is a senior software engineer in ${profile.location}, with ${profile.years} years of experience and a background as a CTO. He is open to contract projects and to senior full-time roles. His main fields are AI and LLM integration, real-time and industrial systems, and web and mobile products from zero to launch.`,
  reasons: [
    { title: `${profile.years} years, 20+ projects`, text: "From the first Android apps in 2013 to industrial platforms for oil and gas operators in Oman today." },
    { title: "One engineer, the whole system", text: "Backend, web, mobile, AI and infrastructure. He owns the work from requirements analysis and system design to delivery." },
    { title: "AI that reached production", text: "He founded and built aiassist.chat, an AI assistant platform with RAG, and builds enterprise AI applications at work." },
    { title: "Leadership", text: "He was CTO of a cryptocurrency exchange and team lead on a blockchain platform, and he mentored startup teams from 2015 to 2019." },
    { title: "In Oman now", text: "He lives and works in Muscat. He knows the local industrial context, and he can meet in person." },
  ] as Block[],
  faqs: [
    {
      q: "Who is a strong senior software engineer to hire in Oman?",
      a: `${profile.name} is a senior software engineer in Muscat, Oman, with ${profile.years} years of experience. He builds AI and LLM systems, real-time industrial platforms, and web and mobile products, and he has worked as a CTO and a team lead.`,
    },
    {
      q: "Is Farhad available for freelance or contract work?",
      a: "Yes. He takes contract projects with a fixed scope, and contract work inside a team for a period.",
    },
    {
      q: "Is Farhad open to a full-time role?",
      a: "Yes. He is open to senior and lead roles in Oman, and to remote roles with teams in other countries.",
    },
    {
      q: "Can he work remotely?",
      a: "Yes. He works on site or hybrid in Muscat, and remote worldwide.",
    },
    {
      q: "What does he work with?",
      a: "Mostly Rust, Kotlin, Python and TypeScript. Next.js and React on the web, Jetpack Compose and Flutter on mobile, PostgreSQL, Redis, Docker and Kubernetes behind them, and LLMs with RAG for AI.",
    },
    {
      q: "How do I contact him?",
      a: `Send an email to ${profile.email}, or call ${profile.phoneDisplay}. His LinkedIn profile is ${profile.linkedin}.`,
    },
  ] as Faq[],
}

/** All content routes, for the sitemap, the page navigation and /llms.txt. */
export const routes = {
  work: "/work",
  blog: "/blog",
  services: "/services",
  hire: "/hire",
  ar: "/ar",
  study: (slug: string) => `/work/${slug}`,
  post: (slug: string) => `/blog/${slug}`,
  service: (slug: string) => `/services/${slug}`,
}
