import type { Lang } from "./language";

const en = {
  meta: {
    title: "Gabriel Magalhães Barros — Front-end Engineer",
    description:
      "Portfolio of Gabriel Magalhães Barros, front-end engineer building accessible React and TypeScript interfaces, shipped to 2M+ users. Projects in web, WebGL, data visualization and AI.",
  },
  skipToContent: "Skip to content",
  hero: {
    status: "Available for work",
    detail: "Frontend & Web Engineering roles · Recife, Europe or remote",
    pitch:
      "Front-end engineer building accessible React & TypeScript interfaces.",
  },
  cta: {
    text: "Open to Frontend & Web Engineering roles in Europe or remote. Let’s talk.",
    email: "EMAIL ME",
  },
  opensInNewTab: " (opens in a new tab)",
  contact: {
    email: "EMAIL",
    github: "GITHUB",
    linkedin: "LINKEDIN",
    call: "CALL",
    callLabel: (phone: string) => `Call ${phone}`,
    viewCv: "VIEW CV",
  },
  copy: {
    copy: "COPY",
    copied: "COPIED",
    label: (text: string) => `Copy ${text}`,
    status: "Email address copied",
  },
  theme: {
    label: "Dark mode",
  },
  language: {
    label: "Language",
  },
  footer: {
    builtWith: "Built from scratch with React, Tailwind CSS & WebGL shaders.",
    source: "SOURCE",
    localTime: "Local time",
    // What I'm likely doing at each hour of my day, first match wins
    status: [
      { until: 7, text: "probably asleep" },
      { until: 9, text: "having coffee" },
      { until: 12, text: "probably coding" },
      { until: 13, text: "at lunch" },
      { until: 18, text: "probably coding" },
      { until: 20, text: "probably at the gym" },
      { until: 22, text: "walking on the beach" },
      { until: 24, text: "winding down" },
    ],
  },
  card: {
    liveDemo: "LIVE DEMO",
    onGithub: (title: string) => `${title} on GitHub`,
    screenshotOf: (title: string) => `Screenshot of ${title}`,
    technologies: "Technologies and topics",
  },
  tabs: {
    label: "Sections",
    personal: "Personal",
    experience: "Experience",
    skills: "Skills",
    projects: "Projects",
  },
  stats: {
    email: "Email",
    phone: "Phone",
    availability: "Availability",
    workModes: "Onsite · Hybrid · Remote",
    relocation: "Relocation",
    relocationValue: "Moving to Europe soon",
  },
  sections: {
    whoAmI: "Who am I?",
    whatIDo: "What do I do?",
    contact: "Get in touch",
    experience: "Professional experience",
    skills: "Skills and profile",
    projects: "Projects",
  },
  // ==text== marks a highlighted phrase; keep it to the one a recruiter should catch
  whoAmI: [
    "I’m Gabriel, a front-end engineer with ==~3 years of React and TypeScript==. I pick up new tools out of curiosity, to me building modular components feels like playing with Legos.",
    "On a team I’m the ==high-energy, proactive== one, and usually the one getting people to laugh as well.",
    "Away from the screen you’ll find me at the gym, walking on the beach, hiking, painting, reading, or looking after my aquarium (I unironically wish I was born as a fish).",
  ],
  photoAlt: "Gabriel smiling in a red felt gnome hat",
  whatIDo: [
    {
      title: "Component libraries",
      text: "Modular, typed React components and design systems that teams reuse, shipped to ==2M+ users==.",
    },
    {
      title: "Accessible UX",
      text: "Interfaces built to WCAG from the start; my work earned an official ==Web Accessibility Seal [2025-SAD/001]==.",
    },
    {
      title: "Interactive visuals",
      text: "WebGL shaders, 3D, simulations and data visualization, like the shader behind this page’s #AI cards.",
    },
    {
      title: "AI-powered tools",
      text: "LLM and RAG apps and computer vision classifiers, taken from prototype to a working interface.",
    },
  ],
  months: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  projects: {
    loading: "$ fetching repos…",
    error: "Unable to load repositories from GitHub.",
    seeOnGithub: "See my projects directly on GitHub",
  },
  skills: {
    codingLanguages: "CODING LANGUAGES",
    primary: "Primary",
    alsoUsed: "Also used",
    languages: "LANGUAGES",
    technicalSkills: "TECHNICAL SKILLS",
    nationalities: "NATIONALITIES",
    interests: "INTERESTS",
  },
  level: (title: string, current: number, max: number) =>
    `${title}: ${current} of ${max}`,
};

export type Dictionary = typeof en;

const pt: Dictionary = {
  meta: {
    title: "Gabriel Magalhães Barros — Engenheiro Front-end",
    description:
      "Portfólio de Gabriel Magalhães Barros, engenheiro front-end que cria interfaces acessíveis em React e TypeScript, usadas por mais de 2 milhões de pessoas. Projetos de web, WebGL, visualização de dados e IA.",
  },
  skipToContent: "Pular para o conteúdo",
  hero: {
    status: "Disponível",
    detail: "Vagas de Frontend e Engenharia Web · Recife, Europa ou remoto",
    pitch:
      "Engenheiro front-end criando interfaces acessíveis em React e TypeScript.",
  },
  cta: {
    text: "Aberto a vagas de Frontend e Engenharia Web na Europa ou remotas. Vamos conversar.",
    email: "ENVIAR E-MAIL",
  },
  opensInNewTab: " (abre em uma nova aba)",
  contact: {
    email: "E-MAIL",
    github: "GITHUB",
    linkedin: "LINKEDIN",
    call: "LIGAR",
    callLabel: (phone: string) => `Ligar para ${phone}`,
    viewCv: "VER CV",
  },
  copy: {
    copy: "COPIAR",
    copied: "COPIADO",
    label: (text: string) => `Copiar ${text}`,
    status: "Endereço de e-mail copiado",
  },
  theme: {
    label: "Modo escuro",
  },
  language: {
    label: "Idioma",
  },
  footer: {
    builtWith: "Feito do zero com React, Tailwind CSS e shaders WebGL.",
    source: "CÓDIGO",
    localTime: "Horário local",
    status: [
      { until: 7, text: "provavelmente dormindo" },
      { until: 9, text: "tomando café" },
      { until: 12, text: "provavelmente programando" },
      { until: 13, text: "almoçando" },
      { until: 18, text: "provavelmente programando" },
      { until: 20, text: "provavelmente na academia" },
      { until: 22, text: "caminhando na praia" },
      { until: 24, text: "relaxando" },
    ],
  },
  card: {
    liveDemo: "VER ONLINE",
    onGithub: (title: string) => `${title} no GitHub`,
    screenshotOf: (title: string) => `Captura de tela de ${title}`,
    technologies: "Tecnologias e tópicos",
  },
  tabs: {
    label: "Seções",
    personal: "Pessoal",
    experience: "Experiência",
    skills: "Habilidades",
    projects: "Projetos",
  },
  stats: {
    email: "E-mail",
    phone: "Telefone",
    availability: "Disponibilidade",
    workModes: "Presencial · Híbrido · Remoto",
    relocation: "Mudança",
    relocationValue: "De mudança para a Europa em breve",
  },
  sections: {
    whoAmI: "Quem sou eu?",
    whatIDo: "O que eu faço?",
    contact: "Contato",
    experience: "Experiência profissional",
    skills: "Habilidades e perfil",
    projects: "Projetos",
  },
  whoAmI: [
    "Sou o Gabriel, engenheiro front-end com ==~3 anos de React e TypeScript==. Aprendo ferramentas novas por pura curiosidade, e construir componentes modulares ainda parece brincar de Lego.",
    "Em equipe, sou o ==proativo e cheio de energia==, e geralmente quem faz todo mundo rir também.",
    "Longe da tela, você me encontra na academia, caminhando na praia, fazendo trilha, pintando, lendo ou cuidando do meu aquário (os peixes são ótimos ouvintes).",
  ],
  photoAlt: "Gabriel sorrindo com um gorro vermelho de gnomo",
  whatIDo: [
    {
      title: "Bibliotecas de componentes",
      text: "Componentes React modulares e tipados e design systems que o time reutiliza, entregues a ==mais de 2 milhões de usuários==.",
    },
    {
      title: "UX acessível",
      text: "Interfaces pensadas para as WCAG desde o início; meu trabalho conquistou o ==Selo de Acessibilidade Web [2025-SAD/001]==.",
    },
    {
      title: "Visuais interativos",
      text: "Shaders WebGL, 3D, simulações e visualização de dados, como o shader por trás dos cards #AI desta página.",
    },
    {
      title: "Ferramentas com IA",
      text: "Apps com LLM e RAG e classificadores de visão computacional, do protótipo à interface funcionando.",
    },
  ],
  months: [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ],
  projects: {
    loading: "$ buscando repositórios…",
    error: "Não foi possível carregar os repositórios do GitHub.",
    seeOnGithub: "Veja meus projetos diretamente no GitHub",
  },
  skills: {
    codingLanguages: "LINGUAGENS DE PROGRAMAÇÃO",
    primary: "Principais",
    alsoUsed: "Também uso",
    languages: "IDIOMAS",
    technicalSkills: "HABILIDADES TÉCNICAS",
    nationalities: "NACIONALIDADES",
    interests: "INTERESSES",
  },
  level: (title: string, current: number, max: number) =>
    `${title}: ${current} de ${max}`,
};

export const translations: Record<Lang, Dictionary> = { en, pt };
