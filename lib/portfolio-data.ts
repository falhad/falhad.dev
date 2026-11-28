// Single source of truth for portfolio content.
// Both the 3D constellation and the 2D content/fallback components read from here,
// so the two never drift apart.

export type Project = {
  name: string
  tagline: string // short label for the 3D node
  description: string
  technologies: string[]
  links: { demo?: string; github?: string }
  // True when the product had a public site that is not online now.
  offline?: boolean
  // Optional cover image (screenshot) shown in Selected Work. When absent, a
  // branded gradient card is rendered instead.
  image?: string
  // Optional tall capture of the live product (full page width). The 3D device
  // scrolls it inside its screen. When absent, `image` or a cover card shows.
  screen?: string
  // Position on the constellation, in world units. z is depth.
  position: [number, number, number]
  color: string // node hue
}

export type Experience = {
  company: string
  position: string
  location?: string
  date: string
  responsibilities: string[]
  // Short period label shown on the 3D timeline node (e.g. "2023 — Now").
  when?: string
  // Position on the 3D timeline. z encodes time: nearer (higher z) = more recent.
  scenePos?: [number, number, number]
  color?: string
}

export type SkillCategory = {
  category: string
  items: string[]
}

export type Education = {
  degree: string
  institution: string
  location: string
  date: string
}

export type Certification = {
  name: string
  label: string
  url: string
}

export type AwardItem = {
  title: string
  description?: string
  years?: string[]
  url?: string
}

export const profile = {
  name: "Farhad Navayazdan",
  title: "Senior Software Engineer",
  tagline: "I build fast, delightful software — from oil & gas monitoring to blockchain and AI.",
  location: "Muscat, Oman",
  // Years of experience. Every page, the metadata and /llms.txt read this value.
  years: "14+",
  // Open to both: contract or freelance projects, and senior full-time roles.
  availability: "Open to contract projects and senior roles in Oman, and to remote work worldwide",
  email: "hi@farhad.work",
  phoneDisplay: "+968 90130747",
  phoneTel: "+96890130747",
  website: "https://farh.ad",
  linkedin: "https://www.linkedin.com/in/farhadnava/",
  github: "https://github.com/falhad",
  resume: "https://drive.google.com/file/d/1VO1K_89eU3sLMwMy6QGw2GLQ3KD-8RKu/view",
  avatar:
    "https://storage.rxresu.me/cm3e7oe3l00mgdbpo4c2nq7yn/pictures/cm3e7oe3l00mgdbpo4c2nq7yn.jpg",
  summary:
    "Senior Software Engineer with 14+ years of experience translating business needs into software systems. Owns the development process from requirements analysis and system design through implementation and delivery. Experienced in enterprise and industrial environments, with a focus on maintainable systems that evolve with the business.",
}

export const projects: Project[] = [
  {
    name: "aiassist.chat",
    tagline: "AI support widget SaaS",
    description:
      "Multi-tenant AI assistant platform — retrieval-augmented generation over your own knowledge base, vector search, AI service integrations and an embeddable website widget. Founded, designed and built end to end.",
    technologies: ["Next.js", "Rust", "LLMs", "RAG"],
    links: { demo: "https://aiassist.chat" },
    image: "/images/projects/aiassist.jpg",
    screen: "/images/screens/aiassist.webp",
    position: [0, 0, 0],
    color: "#6366f1", // indigo
  },
  {
    name: "ellix.ai",
    tagline: "Generative-AI platform",
    description:
      "A generative-AI platform built in free time, exploring LLM-powered workflows and assistants.",
    technologies: ["LLMs", "RAG", "Next.js"],
    links: { demo: "https://ellix.ai" },
    image: "/images/projects/ellix.jpg",
    screen: "/images/screens/ellix.webp",
    position: [0, 0, 0],
    color: "#22d3ee", // cyan
  },
  {
    name: "AI Energy",
    tagline: "AI energy platform",
    description:
      "AI-powered energy platform with a scalable, event-driven backend (Python, async processing) and a modern Next.js frontend.",
    technologies: ["Python", "Async", "Event-driven", "Next.js"],
    links: {},
    offline: true,
    image: "/images/projects/ai-energy.jpg",
    position: [-2.9, 3.0, -2],
    color: "#e879f9", // fuchsia
  },
  {
    name: "Esbaar",
    tagline: "Industrial drone & rig ops",
    description:
      "Industrial web platforms for drone operations, permitting and data processing, plus live rig monitoring with WebRTC video and WITS drilling telemetry — built for oil and gas operators in Oman.",
    technologies: ["Rust", "Next.js", "FastAPI", "PostGIS", "WebRTC"],
    links: {},
    position: [-4.6, 0.4, -2.2],
    color: "#e879f9", // fuchsia
  },
  {
    name: "Biratex",
    tagline: "Crypto exchange",
    description:
      "Cryptocurrency exchange for buying and selling popular digital currencies — a secure, scalable platform built with Spring Boot and Jetpack Compose (Android & Desktop).",
    technologies: ["Spring Boot", "Jetpack Compose", "Kotlin"],
    links: {},
    offline: true,
    position: [3.7, 1.9, -2],
    color: "#22d3ee", // cyan
  },
  {
    name: "QMenu",
    tagline: "Digital restaurant menus",
    description:
      "Flutter mobile app for digital restaurant menus, a proud partner of 14,000+ restaurants nationwide, improving customer experience and operational efficiency.",
    technologies: ["Flutter", "Dart"],
    links: { demo: "https://qmenu.us/" },
    image: "/images/projects/qmenu.jpg",
    screen: "/images/screens/qmenu.webp",
    position: [4.4, 0.1, -2.5],
    color: "#f59e0b", // amber
  },
  {
    name: "Sipan",
    tagline: "Inspection & lifecycle",
    description:
      "Web and mobile application for equipment inspection, lifecycle management, ticketing and customizable reporting for a national oil company. Kotlin Android app with a Django backend.",
    technologies: ["Kotlin", "Django", "PostgreSQL"],
    links: {},
    position: [4.0, -1.6, -1.5],
    color: "#a78bfa", // violet
  },
  {
    name: "Parswater",
    tagline: "Water tokenization",
    description:
      "Blockchain platform for water-share tokenization — secure, transparent trading of water resources via smart contracts, with decentralized transaction tracking and analytics.",
    technologies: ["Blockchain", "Smart Contracts", "React", "Node.js"],
    links: {},
    position: [1.6, -3.0, -3],
    color: "#34d399", // emerald
  },
]

export type MoreProject = {
  name: string
  date: string
  description: string
  url?: string
}

// The long tail of shipped projects from the CV — shown as a compact grid,
// separate from the flagship projects featured in the 3D constellation.
export const moreProjects: MoreProject[] = [
  {
    name: "TileMarket",
    date: "Oct 2019",
    description:
      "Web platform for tile and stone sales with inventory management and order processing.",
  },
  {
    name: "Wallpepper",
    date: "Oct 2019",
    description:
      "Android wallpaper app with auto-changing wallpapers, categorized browsing, and user-specific suggestions.",
  },
  {
    name: "Kish Drivers",
    date: "Oct 2018",
    description: "Taxi location service with GPS tracking and API integration.",
  },
  {
    name: "Pixit",
    date: "Aug 2018",
    description:
      "Telegram-based photo printing solution leveraging the platform's security and ease of use for efficient photo delivery.",
  },
  {
    name: "Noisly",
    date: "Jun 2018",
    description: "Android music player with pre-defined playlists for enhancing sleep and mood.",
  },
  {
    name: "MineDroid",
    date: "Mar 2018",
    description: "Android library for cryptocurrency mining using Android phones.",
  },
  {
    name: "Carwasheto",
    date: "Feb 2018",
    description: "Platform connecting users with on-demand car wash services.",
  },
  {
    name: "Xfit",
    date: "Aug 2017",
    description:
      "Online gym management panel for coaches — workout plans, tutorials, progress tracking, and motivational content.",
  },
  {
    name: "ToneTube",
    date: "Feb 2017",
    description:
      "Social app for music sharing and karaoke — share music, sing karaoke, and interact with other users.",
  },
  {
    name: "Fitpaz",
    date: "Nov 2016",
    description: "App assisting gym-goers with tailored nutritional advice and meal planning.",
  },
  {
    name: "Voter",
    date: "Apr 2016",
    description:
      "Real-time voting solution — Android client/server apps letting admins create polls and users respond live.",
  },
  {
    name: "Moshtary",
    date: "Sep 2015",
    description:
      "Platform for users to showcase their services, boosting personal and business visibility.",
  },
]

export const experiences: Experience[] = [
  {
    company: "Esbaar",
    position: "Senior Software Engineer",
    location: "Muscat, Oman",
    date: "Oct 2023 to Present",
    when: "2023 — Now",
    scenePos: [-2.0, 2.4, 1.2],
    color: "#e879f9",
    responsibilities: [
      "Design and develop industrial web platforms for drone operations, permitting and data processing using Rust, Next.js, FastAPI and PostgreSQL/PostGIS",
      "Integrated WebRTC video streaming and live WITS drilling telemetry through Socket.IO for remote rig monitoring; redesigned operational dashboards in React",
      "Develop Python services and Next.js interfaces for industrial data ingestion, video workflows and enterprise AI applications, using S3-compatible storage and Docker/k3s",
      "Refactored and optimized industrial software to reduce resource consumption and improve maintainability",
    ],
  },
  {
    company: "Farabin",
    position: "Senior Software Engineer · Contract & freelance",
    date: "May 2022 to Aug 2023",
    when: "2022 — 23",
    scenePos: [3.4, 1.6, -0.8],
    color: "#22d3ee",
    responsibilities: [
      "Designed and developed a web and mobile application for Equipment Inspection and Lifecycle Management for a national oil company",
      "Built a user management system with role-based access control",
      "Implemented features for tracking equipment lifecycle, including usage history and maintenance",
      "Developed tools for inspection management with customizable dashboards and reports",
      "Ensured offline accessibility for uninterrupted functionality",
      "Implemented guided inspections and multimedia ticketing",
      "Developed an Android SIP client",
      "Planned advanced features like Risk-Based Inspection (RBI) and Preventive Maintenance Optimization (PMO)",
    ],
  },
  {
    company: "Biratex Co.",
    position: "Software Engineer & CTO",
    location: "Tehran, Iran",
    date: "Apr 2021 to Sep 2023",
    when: "2021 — 23",
    scenePos: [-4.4, 1.0, -3.5],
    color: "#a78bfa",
    responsibilities: [
      "Developed a cryptocurrency exchange with Spring Boot services, Kotlin/Jetpack Compose for Android and Compose for desktop",
      "Developed an advanced stock market analysis platform using Python and AI",
      "Led DevOps initiatives to optimize deployment pipelines and monitor infrastructure",
      "Implemented CI/CD pipelines using Docker and Kubernetes",
    ],
  },
  {
    company: "Parswater",
    position: "Team Lead",
    location: "Yazd, Iran",
    date: "May 2020 to March 2021",
    when: "2020 — 21",
    scenePos: [3.2, 1.2, -6.0],
    color: "#34d399",
    responsibilities: [
      "Designed and implemented a blockchain-based platform for water share tokenization",
      "Enhanced system reliability and scalability through performance optimization",
      "Delivered features like decentralized transaction tracking and detailed analytics",
      "The platform was incorporated into a larger solution for energy and utility resource management",
    ],
  },
  {
    company: "Fardad Co",
    position: "Fullstack Developer",
    location: "Yazd, Iran",
    date: "Mar 2019 to May 2020",
    when: "2019 — 20",
    scenePos: [-3.6, 2.2, -8.5],
    color: "#f59e0b",
    responsibilities: [
      "Designed a B2B platform for tile and stone sales, inventory, order processing and supply-chain tracking",
    ],
  },
  {
    company: "Sandbad Accelerator",
    position: "Mentor / Full-stack Developer",
    location: "Yazd, Iran",
    date: "Jun 2015 to Feb 2019",
    when: "2015 — 19",
    scenePos: [2.8, -0.4, -11.0],
    color: "#38bdf8",
    responsibilities: [
      "Mentored startup teams, sharing insights from software development and deployment",
      "Developed a Vue-based automated cryptocurrency trading assistant and a Java-based Android social platform",
      "Built an administrative panel for user management and delivery tracking with Android app integration",
    ],
  },
  {
    company: "Pishtazan Setare Isatis",
    position: "Developer",
    location: "Yazd, Iran",
    date: "Oct 2014 to Nov 2015",
    when: "2014 — 15",
    scenePos: [-2.2, 1.2, -13.5],
    color: "#fb7185",
    responsibilities: [
      "Developed a web application to manage parking access and route permissions",
      "Improved parking system efficiency by enhancing security and simplifying workflows",
    ],
  },
  {
    company: "Pishgaman IRSA",
    position: "Web & Android Developer",
    date: "2013 to 2014",
    when: "2013 — 14",
    color: "#fbbf24",
    responsibilities: ["Built Android and web features for an online food-ordering platform"],
  },
]

export const skills: SkillCategory[] = [
  {
    category: "AI & LLM",
    items: ["LLMs", "RAG", "AI Agents", "Vector DBs", "Prompt Engineering", "Embeddings", "LangChain"],
  },
  {
    category: "General",
    items: ["System Design", "Test Driven Development", "Micro-Services", "Fleet & Drone Systems", "Jira"],
  },
  {
    category: "Programming Languages",
    items: ["Java", "Kotlin", "Python", "Rust", "Dart", "TypeScript", "JavaScript", "PHP"],
  },
  {
    category: "Frameworks",
    items: [
      "Spring Boot",
      "React.js",
      "Next.js",
      "Jetpack Compose",
      "KMP",
      "Flutter",
      "Django",
      "FastAPI",
      "Laravel",
      "Express.js",
    ],
  },
  {
    category: "Tools And DB's",
    items: ["Git", "Docker", "Kubernetes / k3s", "AWS", "Terraform", "CI/CD", "Grafana", "PostgreSQL", "PostGIS", "MongoDB", "Redis", "Qdrant", "Neo4j"],
  },
  {
    category: "Networking",
    items: [
      "CCNP-level expertise",
      "Network Administration",
      "Socket Programming",
      "Netty",
      "Socket.io",
      "WebSockets",
      "WITS telemetry",
      "WebRTC",
      "Video Optimization",
    ],
  },
]

// The tools used most. The Skills section shows them first and large, each
// with the products it was used in (matched against `projects[].technologies`).
export const coreSkills: string[] = ["LLMs", "RAG", "Rust", "Kotlin", "Python", "Next.js"]

export const education: Education[] = [
  {
    degree: "Master's in Computer Systems Networking and Telecommunications",
    institution: "University of Yazd",
    location: "Yazd, Iran",
    date: "2018 to 2021",
  },
  {
    degree: "Bachelor's in Computer Software Engineering",
    institution: "University of Yazd",
    location: "Yazd, Iran",
    date: "Sep 2012 to May 2017",
  },
]

export const languages = [
  { name: "Persian", level: "Native" },
  { name: "English", level: "Professional working proficiency" },
]

export const certifications: Certification[] = [
  {
    name: "Network+",
    label: "CompTIA Network Plus",
    url: "https://drive.google.com/file/d/1rufY3no366dEK4Qz5NE6OON3Bcq-mFAo/view?usp=drive_link",
  },
  {
    name: "CCNA",
    label: "Cisco Certified Network Associate",
    url: "https://drive.google.com/file/d/1qBbgoK3mLUIJaAtlgyDnUewcWfdKFDuN/view?usp=drive_link",
  },
  {
    name: "CCNP",
    label: "Cisco Certified Network Professional",
    url: "https://drive.google.com/file/d/1jSktgIiziWVGC61ASTeCXP8LZSv1hXsq/view?usp=drive_link",
  },
  {
    name: "MCITP",
    label: "Microsoft Certified IT Professional",
    url: "https://drive.google.com/file/d/1bSQ8I86w1pzpaKg4VNvFagzKGQKC8dbX/view?usp=drive_link",
  },
]

export const awards: AwardItem[] = [
  {
    title: "ACM",
    description: "International Collegiate Programming Contest",
    years: ["2013", "2014"],
    url: "https://icpc.global/",
  },
  { title: "JavaCup", description: "JCal Contest", url: "http://javacup.ir/jcal-second-series-ranking/" },
  {
    title: "Security Cert",
    url: "https://drive.google.com/file/d/1bmeJ-Hubz-ovqnJO4WK2s0GcQCj9-jT6/view?usp=drive_link",
  },
]

export const stats = [
  { value: profile.years, label: "Years shipping" },
  { value: "20+", label: "Projects delivered" },
  { value: String(experiences.length), label: "Teams & companies" },
]

// Each planet in the 3D scene is a skill area. Clicking one reveals the projects
// shipped with it and the roles where it was applied. `projects` values match
// entries in `projects` above; `roles` reference companies in `experiences`.
export type SkillPlanet = {
  name: string
  code: string // mono callsign shown on the planet
  color: string
  scenePos: [number, number, number]
  blurb: string
  tech: string[]
  projects: string[]
  roles: { company: string; note: string }[]
}

// Ordered near -> far so scrolling advances planet by planet, present-most first.
export const skillPlanets: SkillPlanet[] = [
  {
    name: "AI · LLM & RAG",
    code: "GENAI",
    color: "#6366f1",
    scenePos: [2.6, 1.4, -1.0],
    blurb:
      "LLM chatbots, AI assistants and RAG pipelines over private knowledge bases — plus self-built AI SaaS platforms.",
    tech: ["LLMs", "RAG", "AI Agents", "Vector DBs", "Prompt Engineering", "Embeddings"],
    projects: ["aiassist.chat", "ellix.ai"],
    roles: [
      { company: "Esbaar", note: "LLM chatbots & AI assistants with RAG" },
      { company: "Independent", note: "aiassist.chat & ellix.ai — self-built AI platforms" },
    ],
  },
  {
    name: "Real-time & Streaming",
    code: "REALTIME",
    color: "#e879f9",
    scenePos: [-2.0, 2.2, 1.5],
    blurb:
      "Remote rig monitoring — live WebRTC video and WITS drilling telemetry for distributed teams.",
    tech: ["WebRTC", "Socket.IO", "WITS", "Netty", "Video Optimization"],
    projects: ["AI Energy"],
    roles: [{ company: "Esbaar", note: "WebRTC rig video + Socket.IO WITS streaming" }],
  },
  {
    name: "Mobile Engineering",
    code: "MOBILE",
    color: "#22d3ee",
    scenePos: [-2.8, -0.2, -3.8],
    blurb:
      "Native and cross-platform apps — from a menu platform serving 14,000+ restaurants to field inspection tooling.",
    tech: ["Kotlin", "Flutter", "Dart", "Jetpack Compose", "KMP"],
    projects: ["QMenu", "Sipan", "Biratex"],
    roles: [
      { company: "Farabin", note: "national oil company equipment-inspection mobile app" },
      { company: "Sandbad Accelerator", note: "Android social platform & crypto trading assistant" },
    ],
  },
  {
    name: "Backend & AI",
    code: "BACKEND",
    color: "#a78bfa",
    scenePos: [2.8, 1.2, -6.2],
    blurb:
      "Scalable, event-driven services and AI platforms — from stock-market analytics to energy forecasting.",
    tech: ["Python", "Spring Boot", "FastAPI", "Django", "Event-driven"],
    projects: ["AI Energy", "Biratex", "Sipan"],
    roles: [
      { company: "Biratex Co.", note: "AI stock-analysis platform, as CTO" },
      { company: "Esbaar", note: "refactor to cut resource use" },
    ],
  },
  {
    name: "Frontend & UX",
    code: "FRONTEND",
    color: "#f59e0b",
    scenePos: [-2.6, 1.3, -8.6],
    blurb:
      "Dashboards and product UIs — real-time monitoring consoles and modern web apps that operators actually enjoy.",
    tech: ["React", "Next.js", "TypeScript"],
    projects: ["AI Energy"],
    roles: [
      { company: "Esbaar", note: "React dashboard & UI redesign" },
      { company: "Farabin", note: "inspection dashboards & reports" },
    ],
  },
  {
    name: "Blockchain",
    code: "CHAIN",
    color: "#34d399",
    scenePos: [2.2, -0.5, -11.0],
    blurb:
      "Tokenization and decentralized platforms — a water-share trading system integrated by Mapna MD3.",
    tech: ["Smart Contracts", "Blockchain", "Web3", "Solidity"],
    projects: ["Parswater"],
    roles: [{ company: "Parswater", note: "blockchain water tokenization, as team lead" }],
  },
  {
    name: "Infra & Networking",
    code: "INFRA",
    color: "#38bdf8",
    scenePos: [-2.2, 1.2, -13.5],
    blurb:
      "CCNP-level networking plus DevOps — CI/CD pipelines, containers and data stores running reliably at scale.",
    tech: ["Docker", "Kubernetes", "CI/CD", "PostgreSQL", "Redis", "Neo4j", "CCNP"],
    projects: [],
    roles: [
      { company: "Biratex Co.", note: "CI/CD, Docker/Kubernetes, DevOps" },
      { company: "Esbaar", note: "infrastructure & system optimization" },
    ],
  },
]
