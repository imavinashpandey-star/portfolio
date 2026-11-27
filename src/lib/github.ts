import snapshotJson from '../data/github-snapshot.json';

export const GITHUB_USER = 'imavinashpandey-star';
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
const API = 'https://api.github.com';
const CACHE_KEY = 'ap:github:v2';
const CACHE_TTL = 30 * 60 * 1000; // 30 min — keeps us well inside the 60 req/h anonymous limit

export interface Profile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  html_url: string;
  homepage: string | null;
  fork: boolean;
  archived: boolean;
  topics: string[];
}

export type LanguageBytes = Record<string, number>;

export interface GitHubData {
  profile: Profile;
  repos: Repo[];
  languages: Record<string, LanguageBytes>;
  fetchedAt: string;
  source: 'live' | 'cache' | 'snapshot';
}

export type GitHubErrorKind = 'ratelimit' | 'network' | 'http';

export class GitHubError extends Error {
  kind: GitHubErrorKind;
  reset?: number;
  constructor(kind: GitHubErrorKind, message: string, reset?: number) {
    super(message);
    this.kind = kind;
    this.reset = reset;
  }
}

export const snapshot: GitHubData = { ...(snapshotJson as Omit<GitHubData, 'source'>), source: 'snapshot' };

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  // Dev-only QA hook: append ?gh=offline or ?gh=ratelimit to test the fallback UI.
  if (import.meta.env.DEV) {
    const sim = new URLSearchParams(location.search).get('gh');
    if (sim === 'offline') throw new GitHubError('network', 'Could not reach the GitHub API.');
    if (sim === 'ratelimit') throw new GitHubError('ratelimit', 'GitHub API rate limit reached.', Date.now() + 40 * 60_000);
  }
  let res: Response;
  try {
    res = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' }, signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new GitHubError('network', 'Could not reach the GitHub API.');
  }
  if (!res.ok) {
    if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') {
      const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000;
      throw new GitHubError('ratelimit', 'GitHub API rate limit reached.', reset || undefined);
    }
    throw new GitHubError('http', `GitHub API responded with ${res.status}.`);
  }
  return (await res.json()) as T;
}

function readCache(): GitHubData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as GitHubData;
    if (Date.now() - new Date(data.fetchedAt).getTime() > CACHE_TTL) return null;
    return { ...data, source: 'cache' };
  } catch {
    return null;
  }
}

function writeCache(data: GitHubData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable — fine, we just refetch next time */
  }
}

/** Repositories worth showing: own work only, not forks or the profile-README repo. */
export function isShowcaseRepo(repo: Repo, login = GITHUB_USER) {
  return !repo.fork && repo.name.toLowerCase() !== login.toLowerCase();
}

export async function loadGitHub(signal?: AbortSignal, { bypassCache = false } = {}): Promise<GitHubData> {
  const simulating = import.meta.env.DEV && new URLSearchParams(location.search).has('gh');
  if (!bypassCache && !simulating) {
    const cached = readCache();
    if (cached) return cached;
  }
  const [profile, repos] = await Promise.all([
    get<Profile>(`/users/${GITHUB_USER}`, signal),
    get<Repo[]>(`/users/${GITHUB_USER}/repos?sort=updated&per_page=100`, signal),
  ]);
  const showcase = repos.filter((r) => isShowcaseRepo(r, profile.login));
  const results = await Promise.allSettled(
    showcase.map((r) => get<LanguageBytes>(`/repos/${GITHUB_USER}/${r.name}/languages`, signal)),
  );
  const languages: Record<string, LanguageBytes> = {};
  results.forEach((res, i) => {
    if (res.status === 'fulfilled') languages[showcase[i].name] = res.value;
  });
  const data: GitHubData = { profile, repos, languages, fetchedAt: new Date().toISOString(), source: 'live' };
  writeCache(data);
  return data;
}

/* ---------- derived helpers ---------- */

export function aggregateLanguages(data: GitHubData) {
  const totals: Record<string, number> = {};
  for (const repo of data.repos.filter((r) => isShowcaseRepo(r, data.profile.login))) {
    const bytes = data.languages[repo.name];
    if (!bytes) continue;
    for (const [lang, n] of Object.entries(bytes)) totals[lang] = (totals[lang] ?? 0) + n;
  }
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  return Object.entries(totals)
    .map(([lang, bytes]) => ({ lang, bytes, share: sum ? bytes / sum : 0 }))
    .sort((a, b) => b.bytes - a.bytes);
}

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));

/**
 * Language colours: validated categorical palette (dark surface #141416 — all
 * CVD / contrast checks pass). Colour follows the language, never its rank;
 * anything outside the map folds into neutral "other".
 */
const LANG_SLOTS: Record<string, string> = {
  JavaScript: '#338ced',
  Python: '#e76624',
  C: '#00a888',
  CSS: '#d28e05',
  HTML: '#e24d8b',
  Java: '#9887ef',
};
export const OTHER_COLOR = '#6e6e76';
export const langColor = (lang: string | null) => (lang && LANG_SLOTS[lang]) || OTHER_COLOR;
