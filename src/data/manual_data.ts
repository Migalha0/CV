import type { Text } from "../i18n/language";

// Fields typed as Text take either one string (same in every language)
// or { en, pt }

const personal_info = {
  name: "Gabriel Magalhães Barros",
  headline: {
    en: "Front-end engineer · React & TypeScript",
    pt: "Engenheiro front-end · React e TypeScript",
  } as Text,
  phone: "+55 (81) 99895-6083",
  email: "gabrielmigalhabarros@gmail.com",
  github: "https://github.com/Migalha0",
  linkedin: {
    en: "https://www.linkedin.com/in/gabriel-magalh%C3%A3es-barros/?locale=en-US",
    pt: "https://www.linkedin.com/in/gabriel-magalh%C3%A3es-barros/?locale=pt-BR",
  } as Text,
  cv: "/cv.pdf",
  photo: "/gnome.webp",
  // Drives the footer's local time; update after the move
  location: { city: "Recife", timeZone: "America/Recife" },
};

// Primary ones lead the Skills tab; the rest are listed as also used
const coding_languages: { name: Text; primary?: boolean }[] = [
  { name: "TypeScript", primary: true },
  { name: "JavaScript", primary: true },
  { name: "HTML & CSS", primary: true },
  { name: "Python" },
  { name: "SQL" },
  { name: "GLSL" },
];

const human_languages: { name: Text; proficiency: number }[] = [
  { name: { en: "English", pt: "Inglês" }, proficiency: 5 },
  { name: { en: "Portuguese", pt: "Português" }, proficiency: 5 },
  { name: { en: "German", pt: "Alemão" }, proficiency: 1 },
];

const nationalities: { name: Text }[] = [
  { name: { en: "Portuguese", pt: "Portuguesa" } },
  { name: { en: "Brazilian", pt: "Brasileira" } },
];

const hobbies: { name: Text }[] = [
  { name: { en: "Fishkeeping", pt: "Aquarismo" } },
  { name: { en: "Painting", pt: "Pintura" } },
  { name: { en: "Hiking", pt: "Trilhas" } },
  { name: { en: "Reading", pt: "Leitura" } },
];

const professional_experience: {
  role: Text;
  company: string;
  time: string;
  stack: string;
  summary: Text;
}[] = [
  {
    role: { en: "Programming teacher", pt: "Professor de programação" },
    company: "CNA",
    time: "10-2025 : 06-2026",
    stack: "Python, C#, Arduino",
    summary: {
      en: "Taught programming to kids, using Arduino projects with C# to make code tangible through hardware, and Python to build a solid foundation in logic and general programming.",
      pt: "Ensinei programação para crianças, usando projetos com Arduino em C# para tornar o código palpável através do hardware, e Python para construir uma base sólida em lógica e programação em geral.",
    },
  },
  {
    role: { en: "Front-end developer", pt: "Desenvolvedor front-end" },
    company: "Wipro",
    time: "01-2023 : 10-2025",
    stack: "JavaScript, React.js, Node.js, Storybook, Git",
    summary: {
      en: "Front-end development for the Detran-PE (Pernambuco State Department of Transit) website, a public service used by over 2.6 million licensed drivers in the state. Led accessibility work that brought the site in line with web accessibility standards, earning the Web Accessibility Seal 2025-SAD/001 and recognition at a national award.",
      pt: "Desenvolvimento front-end do site do Detran-PE (Departamento Estadual de Trânsito de Pernambuco), um serviço público usado por mais de 2,6 milhões de condutores habilitados no estado. Liderei o trabalho de acessibilidade que adequou o site aos padrões de acessibilidade web, conquistando o Selo de Acessibilidade Web 2025-SAD/001 e reconhecimento em uma premiação nacional.",
    },
  },
];

const excluded_repos = ["Migalha0", "CV"];

// Repos listed here are shown first, in this order; the rest follow by last push
const featured_repos: string[] = [
  "UK_Crime_Map",
  "Boid-Evolution",
  "Mars_Orrery",
];

// Every tag a project card can show (as "#tag"). project_tags only accepts
// these, so a typo fails the build instead of showing up on the page.
// #AI also gives the card its yellow, glinting frame
const project_tag_list = [
  // AI and data
  "AI",
  "machine-learning",
  "computer-vision",
  "classification",
  "LLM",
  "RAG",
  "NLP",
  "data-science",
  "data-viz",
  "open-data",
  // Maps
  "maps",
  "geospatial",
  // Graphics and simulation
  "simulation",
  "evolution",
  "physics",
  "space",
  "webgl",
  "threejs",
  "shaders",
  "3D",
  "generative",
  "creative-coding",
  "game",
  // Web
  "web-app",
  "react",
  "accessibility",
  "performance",
  // Tools
  "scraping",
  "automation",
  "career",
] as const;

type ProjectTag = (typeof project_tag_list)[number];

// Tags per GitHub repo, shown before any #tags still in its description
const project_tags: Record<string, ProjectTag[]> = {
  UK_Crime_Map: ["data-viz", "maps", "geospatial", "open-data", "web-app"],
  "Boid-Evolution": [
    "AI",
    "simulation",
    "evolution",
    "webgl",
    "shaders",
    "creative-coding",
  ],
  Mars_Orrery: ["threejs", "3D", "space", "physics", "open-data", "web-app"],
  Bookstore_RAG_LLM: ["AI", "LLM", "RAG", "NLP"],
  Jobcrawler: ["scraping", "automation", "NLP", "career"],
  Parking_Lot_Classifier: [
    "AI",
    "computer-vision",
    "machine-learning",
    "classification",
  ],
};

const technical_skills: { category: Text; skills: Text[] }[] = [
  {
    category: { en: "Development", pt: "Desenvolvimento" },
    skills: [
      { en: "Frontend Development", pt: "Desenvolvimento Front-end" },
      "React",
      { en: "Component libraries", pt: "Bibliotecas de componentes" },
      { en: "Accessibility (WCAG)", pt: "Acessibilidade (WCAG)" },
      "Tailwind CSS",
      "Node.js",
      "Three.js",
      "Git",
    ],
  },
  {
    category: { en: "AI & Data", pt: "IA e Dados" },
    skills: [
      { en: "Large Language Models (LLMs)", pt: "Modelos de Linguagem (LLMs)" },
      { en: "Generative AI", pt: "IA Generativa" },
      { en: "Image Generation", pt: "Geração de Imagens" },
      { en: "Data Science", pt: "Ciência de Dados" },
      { en: "Data Visualization", pt: "Visualização de Dados" },
      { en: "Computer Vision", pt: "Visão Computacional" },
    ],
  },
  {
    category: { en: "Other Technologies", pt: "Outras Tecnologias" },
    skills: [
      { en: "3D Modeling", pt: "Modelagem 3D" },
      { en: "Shader Programming", pt: "Programação de Shaders" },
      { en: "REST APIs", pt: "APIs REST" },
    ],
  },
];

export {
  personal_info,
  coding_languages,
  human_languages,
  nationalities,
  hobbies,
  professional_experience,
  excluded_repos,
  featured_repos,
  project_tags,
  technical_skills,
};
