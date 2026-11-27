import { useCallback, useEffect, useState } from 'react';
import { GitHubError, loadGitHub, snapshot, type GitHubData } from '../lib/github';

export interface GitHubState {
  status: 'loading' | 'ready';
  data: GitHubData | null;
  /** Set when the live request failed and we fell back to the bundled snapshot. */
  error: GitHubError | null;
  retry: () => void;
}

export function useGitHub(): GitHubState {
  const [data, setData] = useState<GitHubData | null>(null);
  const [error, setError] = useState<GitHubError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setData(null);
    loadGitHub(ctrl.signal, { bypassCache: attempt > 0 })
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((err: unknown) => {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof GitHubError ? err : new GitHubError('network', 'Unexpected error.'));
        setData(snapshot);
      });
    return () => ctrl.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { status: data ? 'ready' : 'loading', data, error, retry };
}
