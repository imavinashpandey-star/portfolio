import { AlertTriangle, RotateCw } from 'lucide-react';
import type { GitHubState } from '../hooks/useGitHub';
import { formatDate } from '../lib/github';

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });

/** Shown when the live API failed: explains why, and that a dated real snapshot is on screen. */
export function DataNotice({ gh }: { gh: GitHubState }) {
  if (!gh.data || !gh.error) return null;
  const reason =
    gh.error.kind === 'ratelimit'
      ? `GitHub's public API rate limit was reached${gh.error.reset ? ` (resets at ${timeFmt.format(gh.error.reset)})` : ''}.`
      : gh.error.kind === 'network'
        ? 'The GitHub API could not be reached.'
        : gh.error.message;
  return (
    <div role="status" className="mb-10 flex flex-col gap-4 border border-line bg-bg-2 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-3 text-mute">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <span>
          {reason} Showing a saved snapshot of real GitHub data from <span className="text-ink">{formatDate(gh.data.fetchedAt)}</span>.
        </span>
      </p>
      <button
        type="button"
        onClick={gh.retry}
        className="inline-flex shrink-0 items-center gap-2 self-start border border-line px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-accent hover:text-accent"
      >
        <RotateCw className="size-3.5" aria-hidden="true" /> Retry
      </button>
    </div>
  );
}

export function SourceBadge({ gh }: { gh: GitHubState }) {
  if (!gh.data) return <span className="note text-[10px] text-dim">Fetching from GitHub…</span>;
  const live = gh.data.source !== 'snapshot';
  return (
    <span className="note inline-flex items-center gap-2 text-[10px]">
      <span className={`size-1.5 rounded-full ${live ? 'pulse-dot bg-accent' : 'bg-dim'}`} aria-hidden="true" />
      {gh.data.source === 'live' ? 'Live' : gh.data.source === 'cache' ? 'Live (cached)' : 'Snapshot'} · GitHub API · {formatDate(gh.data.fetchedAt)}
    </span>
  );
}
