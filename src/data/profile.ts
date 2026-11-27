/**
 * Single source of truth for portfolio copy.
 *
 * Rule: every claim here is either stated by Avinash, or verified from a public
 * GitHub repository (evidence noted inline). Nothing is invented — when you add
 * something, keep that rule.
 */

export const identity = {
  name: 'Avinash Pandey',
  first: 'AVINASH',
  last: 'PANDEY',
  headline: 'Building ideas. Writing code. Exploring possibilities.',
  supporting: 'Computer Science student. Developer in progress. Curious by nature.',
  discipline: 'Computer Science & Engineering | Artificial Intelligence',
  heroDescription:
    'I enjoy exploring technology, writing code and building digital experiences that turn ideas into something real.',
  footerLine: 'Curious mind. Creative code. Continuous evolution.',
};

export const links = {
  github: 'https://github.com/imavinashpandey-star',
  githubHandle: 'imavinashpandey-star',
  linkedin: 'https://www.linkedin.com/in/avinash-pandey-429229389/',
  linkedinHandle: 'avinash-pandey-429229389',
  /** Not public anywhere verifiable yet. Set a string to show it in Contact. */
  email: null as string | null,
};

export const academic = {
  degree: 'B.Tech',
  programme: 'Computer Science & Engineering (Artificial Intelligence)',
  year: '2nd Year',
  /** Derived: 2nd year during the 2026–27 session. */
  startedYear: 2025,
};

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
] as const;

/* ---------------- About ---------------- */

export const about = [
  "I'm Avinash Pandey, a second-year Computer Science & Engineering (Artificial Intelligence) student.",
  'My interests revolve around web development, programming and exploring how technology can solve real-world problems.',
  'I enjoy learning new concepts, experimenting with code and building projects that help me improve as a developer.',
  "Currently, I'm strengthening my foundations in Python, Java and modern web technologies while exploring the possibilities of Artificial Intelligence.",
];

/* ---------------- Skills ("What I'm exploring") ---------------- */

export type GlyphKind = 'web' | 'python' | 'java' | 'ai';

export interface ExploreModule {
  index: string;
  title: string;
  description: string;
  glyph: GlyphKind;
  /** Short topic tags — areas of study, not proficiency claims. */
  topics: string[];
  /** Public repositories where this work is visible. */
  evidence: string[];
}

export const modules: ExploreModule[] = [
  {
    index: '01',
    title: 'Web Development',
    description: 'Modern websites, frontend engineering, responsive interfaces and interactive digital experiences.',
    glyph: 'web',
    topics: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Vite'],
    evidence: ['NOTENEST-NIET'], // package.json: react, react-router-dom, @supabase/supabase-js, tailwindcss, vite
  },
  {
    index: '02',
    title: 'Python',
    description: 'Programming fundamentals, problem-solving and practical applications.',
    glyph: 'python',
    topics: ['Fundamentals', 'Problem-solving', 'Scripting', 'OpenCV basics'],
    evidence: ['CODSOFT'], // chatbot.py, tic_tac_toe_AI.py, recommendation_system.py, face_detection.py
  },
  {
    index: '03',
    title: 'Java',
    description: 'Object-oriented programming, programming fundamentals and data structures.',
    glyph: 'java',
    topics: ['OOP', 'Classes & objects', 'Data structures'],
    evidence: [], // no public Java repository yet
  },
  {
    index: '04',
    title: 'Artificial Intelligence',
    description: 'Academic exploration of AI and machine learning fundamentals.',
    glyph: 'ai',
    topics: ['Search (Minimax)', 'Rule-based chatbots', 'ML fundamentals'],
    evidence: ['CODSOFT'],
  },
];

/* ---------------- Projects (verified enrichment) ---------------- */

export interface ProjectNote {
  title: string;
  kind: string;
  /** Used only when the GitHub repo has no description; sourced from the repo's own files. */
  summary?: string;
  summarySource?: string;
  stack: string[];
  /** What is actually in the repository. */
  contents: string[];
  order: number;
}

/** Keys are repo names. Repos not listed here still appear, using GitHub data only. */
export const projectNotes: Record<string, ProjectNote> = {
  'NOTENEST-NIET': {
    title: 'NoteNest',
    kind: 'Web application',
    summary: 'A notes and study-material sharing platform for college students.',
    summarySource: 'index.html / src/pages',
    stack: ['React', 'Vite', 'Tailwind CSS', 'Supabase', 'React Router'],
    contents: ['Browse & note detail pages', 'Upload flow', 'Auth page', 'AI assistant component'],
    order: 1,
  },
  CODSOFT: {
    title: 'CodSoft AI Tasks',
    kind: 'Python · AI',
    stack: ['Python', 'Minimax', 'OpenCV'],
    contents: ['Rule-based chatbot', 'Tic-Tac-Toe AI (Minimax)', 'Movie recommendation system', 'Face detection'],
    order: 2,
  },
  alumni_database_management_system: {
    title: 'Alumni Database',
    kind: 'C · Systems',
    summary: 'A menu-driven C program to add, search, update, delete and sort alumni records, with file persistence.',
    summarySource: 'alumni.c',
    stack: ['C', 'Structs', 'File I/O'],
    contents: ['Struct-based record model', 'Save / load to file', 'Search, update, delete, sort'],
    order: 3,
  },
};

/* ---------------- Journey ---------------- */

export interface JourneyItem {
  when: string;
  title: string;
  body: string;
  /** academic = stated by Avinash · github = verifiable public date · now = ongoing */
  source: 'academic' | 'github' | 'now';
  repo?: string;
}

/** Newest entries go at the bottom. Add one object per milestone. */
export const journey: JourneyItem[] = [
  {
    when: 'Before 2025',
    title: 'Academic foundation',
    body: 'School education — the groundwork that came before engineering.',
    source: 'academic',
  },
  {
    when: '2025',
    title: 'Beginning of B.Tech',
    body: 'Started Computer Science & Engineering with a specialisation in Artificial Intelligence.',
    source: 'academic',
  },
  {
    when: 'Mar 2026',
    title: 'Exploring programming languages',
    body: 'Joined GitHub. First public repository: an alumni records system in C — structs, file handling and menus.',
    source: 'github',
    repo: 'alumni_database_management_system',
  },
  {
    when: 'Apr 2026',
    title: 'Developing web projects',
    body: 'NoteNest — a study-material sharing platform built with React, Vite, Tailwind CSS and Supabase.',
    source: 'github',
    repo: 'NOTENEST-NIET',
  },
  {
    when: 'Jul 2026',
    title: 'Exploring AI',
    body: 'CodSoft AI tasks in Python: a rule-based chatbot, a Minimax Tic-Tac-Toe opponent, a recommender and face detection.',
    source: 'github',
    repo: 'CODSOFT',
  },
  {
    when: 'Now',
    title: 'Emerging technologies',
    body: 'Second year. Going deeper into Java and data structures, sharpening web skills, and learning how modern AI works.',
    source: 'now',
  },
];
