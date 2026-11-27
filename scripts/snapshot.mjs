// Captures a real snapshot of public GitHub data, used only as a labelled
// fallback when the live API is unavailable (offline / rate-limited).
import { writeFile } from 'node:fs/promises';

const USER = 'imavinashpandey-star';
const API = 'https://api.github.com';
const get = async (p) => {
  const r = await fetch(API + p, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(`${p} -> ${r.status}`);
  return r.json();
};

const p = await get(`/users/${USER}`);
const reposRaw = await get(`/users/${USER}/repos?sort=updated&per_page=100`);
const repos = reposRaw.map((r) => ({
  name: r.name, description: r.description, language: r.language,
  stargazers_count: r.stargazers_count, forks_count: r.forks_count,
  created_at: r.created_at, updated_at: r.updated_at, pushed_at: r.pushed_at,
  html_url: r.html_url, homepage: r.homepage, fork: r.fork, archived: r.archived, topics: r.topics ?? [],
}));
const languages = {};
for (const r of repos.filter((r) => !r.fork && r.name !== USER)) {
  languages[r.name] = await get(`/repos/${USER}/${r.name}/languages`);
}
const profile = {
  login: p.login, name: p.name, avatar_url: p.avatar_url, html_url: p.html_url, bio: p.bio,
  public_repos: p.public_repos, followers: p.followers, following: p.following, created_at: p.created_at,
};
await writeFile(new URL('../src/data/github-snapshot.json', import.meta.url),
  JSON.stringify({ profile, repos, languages, fetchedAt: new Date().toISOString() }, null, 2) + '\n');
console.log(`Snapshot saved: ${repos.length} repos`);
