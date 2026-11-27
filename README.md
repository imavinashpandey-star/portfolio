# Avinash Pandey — Portfolio

Personal developer portfolio. React 19 · Vite · TypeScript · Tailwind CSS v4 · Motion · Lucide.
Design direction: matte black × digital editorial × minimal technology.
Project and GitHub data are fetched live from the public GitHub REST API.

## Run locally

```bash
npm install        # install dependencies
npm run dev        # dev server with hot reload → http://localhost:5173
npm run build      # type-check + production build → dist/
npm run serve      # preview the production build → http://localhost:4173
```

## Structure

```
src/
  data/profile.ts          ← ALL copy: identity, links, about, skills, project notes, journey
  data/github-snapshot.json← real GitHub data, used only as a labelled fallback
  lib/github.ts            ← API client, 30-min cache, rate-limit handling, language colours
  hooks/                   ← useGitHub (fetch + fallback), useActiveSection (nav state)
  components/              ← Nav, SectionHeader, Constellation (hero figure), Glyphs, …
  sections/                ← Hero, About, Skills, Projects, GitHub, Journey, Contact, Footer
scripts/snapshot.mjs       ← refreshes the fallback snapshot
```

## Updating content over the next four years

Everything editable lives in `src/data/profile.ts`. Rule: every claim is either stated by
Avinash or verifiable in a public repository — keep it that way.

- **New project** → push it to GitHub; it appears automatically. Optionally add an entry to
  `projectNotes` (title, stack, what's inside, display order).
- **New milestone** → append an object to `journey`.
- **Skills** → edit `modules` (topics and evidence repos; no proficiency ratings).
- **Email** → set `links.email` and it appears in Contact automatically.
- **Year of study** → update `academic.year` (and the About copy) each session.
- `npm run snapshot` → refresh the offline fallback data before a deploy.

## GitHub data

| Data | Endpoint | Label on site |
| --- | --- | --- |
| Profile, followers, following, repo count | `/users/:user` | FETCHED |
| Repos (name, description, language, stars, forks, dates) | `/users/:user/repos` | FETCHED |
| Language share across repos | `/repos/:user/:repo/languages` (summed) | CALCULATED |
| Stars received | sum over project repos | CALCULATED |

Responses are cached in `localStorage` for 30 minutes (anonymous limit: 60 req/hour/IP).
On rate limit or network failure the site shows a notice (with reset time), a Retry button,
and the dated snapshot. No contribution calendar is shown — it requires an authenticated API.

QA hook (dev server only, stripped from production): `?gh=offline` or `?gh=ratelimit`
simulates an API failure to preview the fallback UI.

## Deploy

Static output in `dist/`, no server required, no environment variables.

- **Vercel** — import the repo → framework preset "Vite" (build `npm run build`, output `dist`).
- **Netlify** — build command `npm run build`, publish directory `dist`.
- **Cloudflare Pages** — framework preset "Vite", build `npm run build`, output `dist`.
