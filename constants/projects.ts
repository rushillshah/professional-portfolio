export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Project {
  title: string;
  category: string;
  summary: string;
  metric?: ProjectMetric;
  secondaryMetric?: ProjectMetric;
  badge?: string;
  link: string;
  tools: string[];
}

export const PROJECTS: Project[] = [
  {
    title: 'Crucibl',
    category: 'B2B SaaS',
    summary:
      'Institution intelligence for Indian businesses. A relationship-first CRM that turns messy spreadsheets and scattered records into one living system of record.',
    metric: { value: '$30k', label: 'YC credit grant' },
    badge: 'YC SUS Bangalore',
    link: 'https://crucibl.com',
    tools: ['TypeScript', 'Next.js', 'PostgreSQL', 'Drizzle', 'pg-boss'],
  },
  {
    title: 'CodeWiser',
    category: 'Education',
    summary:
      'CodeWiser turns textbooks, documentation, and internal APIs into engineering exercises and practical workflows. Master complex systems before touching production. We also host hackathons and seminars, building lasting communities on campuses.',
    metric: { value: '2', label: 'hackathons' },
    secondaryMetric: { value: '300+', label: 'users' },
    badge: 'Best Work',
    link: 'https://codewiser.io',
    tools: ['TypeScript', 'Next.js', 'PostgreSQL', 'QLoRA', 'RAG', 'pgvector', 'Knex'],
  },
  {
    title: 'Resume Builder PDF Export (Candidately)',
    category: 'SaaS Platform',
    summary:
      'High-fidelity PDF and Word export engine for AI-parsed CVs. Deeply customizable branding, multi-template support, and real-time preview.',
    metric: { value: '300k+', label: 'exports' },
    badge: 'Most Reach',
    link: 'https://www.candidately.com/ai-resume-builder#:~:text=resumes%20into%20branded-,PDFs,-or%20Word%20files',
    tools: ['Elixir', 'Erlang', 'React', 'OpenAI API', 'AWS'],
  },
  {
    title: 'digital-brain',
    category: 'Open Source',
    summary:
      'Your private digital imprint for AI assistants. Local-first memory that turns WhatsApp, iMessage, and Obsidian history into a personal context vault any AI can draw on.',
    metric: { value: '5,000+', label: 'downloads' },
    link: 'https://www.npmjs.com/package/digital-brain',
    tools: ['TypeScript', 'Node.js', 'WhatsApp', 'iMessage', 'Obsidian'],
  },
  {
    title: 'probeqa',
    category: 'Open Source',
    summary:
      'AI-ready Puppeteer QA harness that generates and runs browser edge-case tests for any app — point it at a URL and it probes the flows a human tester would miss.',
    link: 'https://www.npmjs.com/package/probeqa',
    tools: ['Node.js', 'Puppeteer', 'E2E Testing', 'npm'],
  },
];
