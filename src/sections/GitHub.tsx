import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { links } from '../data/profile';
import { aggregateLanguages, formatDate, isShowcaseRepo, langColor } from '../lib/github';
import type { GitHubState } from '../hooks/useGitHub';
import { SectionHeader } from '../components/SectionHeader';
import { DataNotice, SourceBadge } from '../components/DataStatus';
import { Reveal } from '../components/Reveal';
import { ExternalLink } from '../components/ExternalLink';
import { GitHubMark } from '../components/GitHubMark';

type Kind = 'fetched' | 'calculated';

function Tag({ kind }: { kind: Kind }) {
  return (
    <span className={`shrink-0 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] ${kind === 'fetched' ? 'text-accent' : 'text-mute'}`}>
      {kind === 'fetched' ? '● Fetched' : '◆ Calculated'}
    </span>
  );
}

const rel = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function ago(iso: string, now: number) {
  const days = Math.round((new Date(iso).getTime() - now) / 86_400_000);
  if (Math.abs(days) < 1) return 'today';
  if (Math.abs(days) < 30) return rel.format(days, 'day');
  if (Math.abs(days) < 365) return rel.format(Math.round(days / 30), 'month');
  return rel.format(Math.round(days / 365), 'year');
}

export function GitHub({ gh }: { gh: GitHubState }) {
  const d = gh.data;
  const [hoverLang, setHoverLang] = useState<string | null>(null);

  const derived = useMemo(() => {
    if (!d) return null;
    const own = d.repos.filter((r) => isShowcaseRepo(r, d.profile.login));
    return {
      own,
      stars: own.reduce((s, r) => s + r.stargazers_count, 0),
      langs: aggregateLanguages(d),
      recent: [...d.repos].sort((a, b) => +new Date(b.pushed_at) - +new Date(a.pushed_at)).slice(0, 5),
      now: new Date(d.fetchedAt).getTime(),
    };
  }, [d]);

  const stats: { label: string; value: number | string; kind: Kind; hint?: string }[] =
    d && derived
      ? [
          { label: 'Public repositories', value: d.profile.public_repos, kind: 'fetched', hint: 'Includes the profile README repo' },
          { label: 'Followers', value: d.profile.followers, kind: 'fetched' },
          { label: 'Following', value: d.profile.following, kind: 'fetched' },
          { label: 'Stars received', value: derived.stars, kind: 'calculated', hint: `Sum across ${derived.own.length} project repos` },
        ]
      : [];

  const hovered = derived?.langs.find((l) => l.lang === hoverLang);

  return (
    <section id="github" aria-labelledby="github-title" className="relative border-t border-line bg-bg-2/40 py-24 md:py-40">
      <div className="shell">
        <SectionHeader
          id="github-title"
          index="05"
          label="GitHub"
          title="My development footprint."
          aside={<SourceBadge gh={gh} />}
        />

        <DataNotice gh={gh} />

        {/* stat tiles */}
        <dl className="grid grid-cols-2 border-l border-t border-line lg:grid-cols-4">
          {(stats.length ? stats : Array.from({ length: 4 }, () => null)).map((s, i) => (
            <div key={i} className="flex min-h-[170px] flex-col justify-between border-b border-r border-line p-4 md:min-h-[210px] md:p-6">
              {s ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <dt className="note text-[10px]">{s.label}</dt>
                  </div>
                  <dd>
                    <span className="display block text-[clamp(3.4rem,8vw,6.5rem)] leading-none">{s.value}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Tag kind={s.kind} />
                      {s.hint && <span className="text-[11px] text-dim">{s.hint}</span>}
                    </span>
                  </dd>
                </>
              ) : (
                <div className="skeleton h-full" aria-hidden="true" />
              )}
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-16 md:grid-cols-12 md:gap-10">
          {/* language composition */}
          <Reveal className="md:col-span-7">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
              <h3 className="font-display text-xl tracking-[-0.01em] md:text-2xl">Languages across public repositories</h3>
              <Tag kind="calculated" />
            </div>
            {derived && derived.langs.length > 0 ? (
              <>
                <p className="mt-4 text-sm text-mute">
                  Share of bytes of code per language, summed over my {derived.own.length} project repositories (GitHub's language statistics).
                </p>
                <div className="relative mt-8">
                  <div className="flex h-10 gap-[2px]" role="img" aria-label={derived.langs.map((l) => `${l.lang} ${(l.share * 100).toFixed(1)}%`).join(', ')}>
                    {derived.langs.map((l, i) => (
                      <div
                        key={l.lang}
                        onPointerEnter={() => setHoverLang(l.lang)}
                        onPointerLeave={() => setHoverLang(null)}
                        className={`h-full transition-opacity duration-200 ${i === 0 ? 'rounded-l-[4px]' : ''} ${i === derived.langs.length - 1 ? 'rounded-r-[4px]' : ''}`}
                        style={{
                          width: `${l.share * 100}%`,
                          minWidth: 4,
                          background: langColor(l.lang),
                          opacity: hoverLang && hoverLang !== l.lang ? 0.35 : 1,
                        }}
                      />
                    ))}
                  </div>
                  <p className="mt-3 h-5 font-mono text-[11px] text-ink" aria-live="polite">
                    {hovered ? `${hovered.lang} · ${hovered.bytes.toLocaleString()} bytes · ${(hovered.share * 100).toFixed(1)}%` : <span className="text-dim">Hover a segment for detail</span>}
                  </p>
                </div>
                <table className="mt-6 w-full text-left text-sm">
                  <caption className="sr-only">Language breakdown by bytes</caption>
                  <thead>
                    <tr className="note text-[10px] text-dim">
                      <th scope="col" className="pb-2 font-normal">Language</th>
                      <th scope="col" className="pb-2 text-right font-normal">Bytes</th>
                      <th scope="col" className="pb-2 text-right font-normal">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {derived.langs.map((l) => (
                      <tr
                        key={l.lang}
                        onPointerEnter={() => setHoverLang(l.lang)}
                        onPointerLeave={() => setHoverLang(null)}
                        className={`border-t border-line-soft transition-colors ${hoverLang === l.lang ? 'bg-bg-3' : ''}`}
                      >
                        <td className="py-2.5">
                          <span className="flex items-center gap-2.5 text-ink">
                            <span className="size-2 rounded-full" style={{ background: langColor(l.lang) }} aria-hidden="true" />
                            {l.lang}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-mono text-[12px] text-mute">{l.bytes.toLocaleString()}</td>
                        <td className="py-2.5 text-right font-mono text-[12px] text-ink">{(l.share * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : d ? (
              <p className="mt-6 text-mute">Language data isn't available right now.</p>
            ) : (
              <div className="skeleton mt-8 h-40" aria-hidden="true" />
            )}
          </Reveal>

          {/* recent updates */}
          <Reveal className="md:col-span-5" delay={0.08}>
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
              <h3 className="font-display text-xl tracking-[-0.01em] md:text-2xl">Recent updates</h3>
              <Tag kind="fetched" />
            </div>
            {derived ? (
              <ol className="mt-2">
                {derived.recent.map((r) => (
                  <li key={r.name} className="border-b border-line-soft">
                    <ExternalLink href={r.html_url} className="group flex items-center justify-between gap-4 py-4">
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] text-ink transition-colors group-hover:text-accent">{r.name}</span>
                        <span className="note mt-1 block text-[10px] text-dim">
                          Last push {formatDate(r.pushed_at)} · {ago(r.pushed_at, derived.now)}
                        </span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-dim transition-colors group-hover:text-accent" aria-hidden="true" />
                    </ExternalLink>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="skeleton mt-4 h-60" aria-hidden="true" />
            )}
            {d && <p className="note mt-6 text-[10px] text-dim">On GitHub since {formatDate(d.profile.created_at)}</p>}
            <p className="mt-3 text-xs leading-relaxed text-dim">
              No contribution calendar here: GitHub only exposes it through an authenticated API, and an estimate wouldn't be accurate.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-20">
          <ExternalLink
            href={links.github}
            className="group flex items-center justify-between gap-6 border-y border-line py-8 transition-colors hover:border-accent md:py-10"
          >
            <span className="flex items-center gap-4 md:gap-6">
              <GitHubMark className="size-7 md:size-10" />
              <span className="display text-[clamp(2rem,5.5vw,4.6rem)] transition-colors group-hover:text-accent">Explore My GitHub</span>
            </span>
            <ArrowUpRight className="size-8 shrink-0 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 md:size-12" aria-hidden="true" />
          </ExternalLink>
        </Reveal>
      </div>
    </section>
  );
}
