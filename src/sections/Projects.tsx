import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, GitFork, Star } from 'lucide-react';
import { links, projectNotes, type ProjectNote } from '../data/profile';
import { formatDate, isShowcaseRepo, langColor, type GitHubData, type Repo } from '../lib/github';
import type { GitHubState } from '../hooks/useGitHub';
import { SectionHeader } from '../components/SectionHeader';
import { DataNotice, SourceBadge } from '../components/DataStatus';
import { ExternalLink } from '../components/ExternalLink';
import { GitHubMark } from '../components/GitHubMark';

const EASE = [0.16, 1, 0.3, 1] as const;

interface Project {
  repo: Repo;
  note?: ProjectNote;
  title: string;
  /** Text shown + where it came from, so nothing reads as invented. */
  text: string | null;
  textSource: string | null;
  bytes?: Record<string, number>;
}

function buildProjects(d: GitHubData): Project[] {
  return d.repos
    .filter((r) => isShowcaseRepo(r, d.profile.login))
    .map((repo) => {
      const note = projectNotes[repo.name];
      const text = repo.description ?? note?.summary ?? null;
      const textSource = repo.description ? 'GitHub description' : note?.summary ? `Summary from repo files (${note.summarySource})` : null;
      return { repo, note, title: note?.title ?? repo.name, text, textSource, bytes: d.languages[repo.name] };
    })
    .sort((a, b) => (a.note?.order ?? 99) - (b.note?.order ?? 99) || +new Date(b.repo.pushed_at) - +new Date(a.repo.pushed_at));
}

const langLabel = (r: Repo) => r.language ?? 'Other';

function LangBar({ bytes }: { bytes?: Record<string, number> }) {
  if (!bytes || !Object.keys(bytes).length) return null;
  const entries = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, n]) => s + n, 0);
  return (
    <div>
      <div className="flex h-1.5 gap-[2px] overflow-hidden rounded-[2px]" aria-hidden="true">
        {entries.map(([lang, n]) => (
          <span key={lang} title={`${lang} ${((n / total) * 100).toFixed(1)}%`} style={{ width: `${(n / total) * 100}%`, minWidth: 3, background: langColor(lang) }} />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-mute" aria-label="Languages by bytes of code">
        {entries.map(([lang, n]) => (
          <li key={lang} className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full" style={{ background: langColor(lang) }} aria-hidden="true" />
            {lang} <span className="text-dim">{((n / total) * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Meta({ repo }: { repo: Repo }) {
  return (
    <dl className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
      {[
        ['Language', repo.language ?? '—'],
        ['Stars', String(repo.stargazers_count)],
        ['Forks', String(repo.forks_count)],
        ['Updated', formatDate(repo.pushed_at)],
      ].map(([k, v], i) => (
        <div key={k} className={`py-4 ${i % 2 ? 'border-l border-line pl-4' : ''} ${i === 2 ? 'sm:border-l sm:pl-4' : ''} ${i > 1 ? 'border-t border-line sm:border-t-0' : ''}`}>
          <dt className="note text-[10px] text-dim">{k}</dt>
          <dd className="mt-1.5 font-display text-lg tracking-[-0.01em]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Featured({ p }: { p: Project }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="group grid border border-line bg-bg-2 md:grid-cols-12"
      aria-labelledby={`p-${p.repo.name}`}
    >
      <div className="flex flex-col p-5 md:col-span-7 md:p-10">
        <div className="note flex items-center justify-between text-[10px]">
          <span className="text-accent">Featured · {p.note?.kind ?? langLabel(p.repo)}</span>
          <span className="text-dim">{p.repo.name}</span>
        </div>
        <h3 id={`p-${p.repo.name}`} className="display mt-10 text-[clamp(2.8rem,7vw,6rem)] md:mt-16">
          {p.title}
        </h3>
        {p.text ? (
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-mute md:text-base">{p.text}</p>
        ) : (
          <p className="mt-6 text-sm italic text-dim">No description on GitHub yet.</p>
        )}
        {p.textSource && <p className="note mt-3 text-[9px] text-dim">Source: {p.textSource}</p>}

        {p.note?.stack && (
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Stack">
            {p.note.stack.map((s) => (
              <li key={s} className="border border-line px-2.5 py-1 font-mono text-[11px] text-ink">
                {s}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-10">
          <Meta repo={p.repo} />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-10 border-t border-line p-5 md:col-span-5 md:border-l md:border-t-0 md:p-10">
        {p.note?.contents && (
          <div>
            <p className="note text-[10px] text-dim">Inside the repository</p>
            <ol className="mt-5 space-y-0">
              {p.note.contents.map((c, i) => (
                <li key={c} className="flex gap-4 border-b border-line-soft py-3 text-[15px] text-ink last:border-0">
                  <span className="font-mono text-[11px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                  {c}
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="space-y-8">
          <LangBar bytes={p.bytes} />
          <ExternalLink
            href={p.repo.html_url}
            className="group/link flex items-center justify-between bg-ink px-5 py-4 font-mono text-[12px] uppercase tracking-[0.12em] text-bg transition-colors hover:bg-accent"
          >
            <span className="flex items-center gap-2.5">
              <GitHubMark className="size-4" /> View source
            </span>
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
          </ExternalLink>
        </div>
      </div>
    </motion.article>
  );
}

function Row({ p, index }: { p: Project; index: number }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: EASE }}
      className="border-b border-line"
    >
      <ExternalLink href={p.repo.html_url} className="group relative block py-7 md:py-9" aria-describedby={`d-${p.repo.name}`}>
        {/* hover wash */}
        <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-bg-2 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100" />
        <div className="relative grid gap-4 md:grid-cols-12 md:items-start md:gap-6 md:px-4">
          <span className="font-mono text-xs text-dim md:col-span-1 md:pt-3">{String(index + 2).padStart(2, '0')}</span>
          <div className="md:col-span-5">
            <h3 className="display flex items-center gap-3 text-[clamp(1.9rem,3.8vw,3.2rem)] transition-colors group-hover:text-accent">
              {p.title}
              <ArrowUpRight className="size-6 shrink-0 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 max-md:hidden" />
            </h3>
            <p className="note mt-2 text-[10px] text-dim">
              {p.note?.kind ?? langLabel(p.repo)} · {p.repo.name}
            </p>
          </div>
          <div className="md:col-span-4">
            <p id={`d-${p.repo.name}`} className="text-[15px] leading-relaxed text-mute">
              {p.text ?? <span className="italic text-dim">No description on GitHub yet.</span>}
            </p>
            {p.textSource && <p className="note mt-2 text-[9px] text-dim">Source: {p.textSource}</p>}
            {/* preview: revealed on hover/focus on desktop, always visible on touch */}
            {p.note?.contents && (
              <ul className="mt-4 grid gap-1.5 font-mono text-[11px] text-ink/80 md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-all md:duration-500 md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-visible:max-h-40 md:group-focus-visible:opacity-100">
                {p.note.contents.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-accent">→</span>
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-mute md:col-span-2 md:flex-col md:items-end md:pt-2">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: langColor(p.repo.language) }} aria-hidden="true" />
              {p.repo.language ?? '—'}
            </span>
            <span className="flex items-center gap-1.5" aria-label={`${p.repo.stargazers_count} stars`}>
              <Star className="size-3" aria-hidden="true" /> {p.repo.stargazers_count}
            </span>
            <span className="flex items-center gap-1.5" aria-label={`${p.repo.forks_count} forks`}>
              <GitFork className="size-3" aria-hidden="true" /> {p.repo.forks_count}
            </span>
            <span className="text-dim">{formatDate(p.repo.pushed_at)}</span>
          </div>
        </div>
      </ExternalLink>
    </motion.li>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading projects from GitHub" className="space-y-6">
      <div className="skeleton h-[420px] border border-line" />
      {[0, 1].map((i) => (
        <div key={i} className="skeleton h-28" />
      ))}
    </div>
  );
}

export function Projects({ gh }: { gh: GitHubState }) {
  const [filter, setFilter] = useState('All');
  const projects = useMemo(() => (gh.data ? buildProjects(gh.data) : []), [gh.data]);
  const filters = useMemo(() => ['All', ...Array.from(new Set(projects.map((p) => langLabel(p.repo))))], [projects]);
  const shown = filter === 'All' ? projects : projects.filter((p) => langLabel(p.repo) === filter);
  const [featured, ...rest] = shown;

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionHeader
          id="projects-title"
          index="04"
          label="Projects"
          title="Selected explorations."
          aside="Pulled live from my public GitHub. Descriptions are the repositories' own — where one is missing, the summary is taken from the code and labelled."
        />

        <DataNotice gh={gh} />

        <div className="mb-8 flex flex-col gap-5 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter projects by language" className="-mx-1 flex flex-wrap gap-1">
            {filters.map((f) => {
              const count = f === 'All' ? projects.length : projects.filter((p) => langLabel(p.repo) === f).length;
              const on = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f)}
                  className={`relative px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${on ? 'text-bg' : 'text-mute hover:text-ink'}`}
                >
                  {on && <motion.span layoutId="filter-pill" className="absolute inset-0 -z-0 bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  <span className="relative">
                    {f} <span className={on ? 'text-bg/60' : 'text-dim'}>{count}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <SourceBadge gh={gh} />
        </div>

        {gh.status === 'loading' ? (
          <Skeleton />
        ) : projects.length === 0 ? (
          <div className="border border-dashed border-line p-10 text-center">
            <p className="font-display text-2xl">No public repositories yet.</p>
            <p className="mt-2 text-mute">New work will appear here automatically once it's published on GitHub.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {featured && <Featured key={`f-${featured.repo.name}`} p={featured} />}
            {rest.length > 0 && (
              <motion.ul key={`list-${filter}`} layout className="mt-6 border-t border-line">
                {rest.map((p, i) => (
                  <Row key={p.repo.name} p={p} index={i} />
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        )}

        <div className="mt-12 flex justify-end">
          <ExternalLink href={`${links.github}?tab=repositories`} className="note ulink flex items-center gap-2 text-ink hover:text-accent">
            All repositories on GitHub <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}
