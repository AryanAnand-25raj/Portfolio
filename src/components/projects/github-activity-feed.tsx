'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, GitBranch, ExternalLink, Star } from 'lucide-react';
import {
  resilientFetch,
  sanitizeText,
  isSafeExternalUrl,
  yieldToMain,
} from '@/lib/web-platform';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

interface GitHubRepo {
  id: string | number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
}

interface GitHubApiResponse {
  source: 'live' | 'snapshot';
  repos: GitHubRepo[];
}

type FeedStatus = 'loading' | 'ready';

const CACHE_KEY = 'aryan-portfolio-github-repos-v1';

function buildStaticSnapshot(): GitHubRepo[] {
  const ids = ['top-ev-car-repository', 'laundry-wallah', 'core-dsa'];
  return PORTFOLIO_DATA.projects
    .filter((p) => ids.includes(p.id) && p.githubUrl && isSafeExternalUrl(p.githubUrl))
    .map((p) => ({
      id: p.id,
      name: p.githubUrl?.split('/').filter(Boolean).pop() || p.title,
      description: p.description,
      html_url: p.githubUrl as string,
      language: p.tags[0] || 'Code',
      stargazers_count: 0,
      updated_at: '',
    }));
}

export function GitHubActivityFeed() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [status, setStatus] = useState<FeedStatus>('loading');
  const [sourceMode, setSourceMode] = useState<'live' | 'snapshot' | 'cached'>('live');
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadRepositories = useCallback(async (forceRefresh = false) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (!forceRefresh) {
      setStatus('loading');
    }

    try {
      const payload = await resilientFetch<GitHubApiResponse>(
        '/api/github/repos',
        {
          timeoutMs: 6000,
          retries: 1,
          signal: controller.signal,
        }
      );

      await yieldToMain();

      const safeRepos = Array.isArray(payload?.repos)
        ? payload.repos
            .filter((repo) => repo && isSafeExternalUrl(repo.html_url))
            .slice(0, 3)
            .map((repo) => ({
              ...repo,
              name: sanitizeText(repo.name || 'repository', 80),
              description: repo.description
                ? sanitizeText(repo.description, 160)
                : 'Public GitHub repository',
              language: repo.language ? sanitizeText(repo.language, 32) : 'Code',
            }))
        : [];

      if (!controller.signal.aborted) {
        if (safeRepos.length > 0) {
          setRepos(safeRepos);
          setSourceMode(payload.source === 'live' ? 'live' : 'snapshot');
          if (payload.source === 'live') {
            try {
              window.localStorage.setItem(CACHE_KEY, JSON.stringify(safeRepos));
            } catch {
              // Ignore storage quota errors
            }
          }
        } else {
          setRepos(buildStaticSnapshot());
          setSourceMode('snapshot');
        }
        setStatus('ready');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!controller.signal.aborted) {
        try {
          const cachedRaw = window.localStorage.getItem(CACHE_KEY);
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw) as GitHubRepo[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setRepos(parsed);
              setSourceMode('cached');
              setStatus('ready');
              return;
            }
          }
        } catch {
          // Ignore cache parse errors
        }

        setRepos(buildStaticSnapshot());
        setSourceMode('snapshot');
        setStatus('ready');
      }
    }
  }, []);

  useEffect(() => {
    loadRepositories(false);

    // Abort in-flight requests on pagehide to keep bfcache clean
    const handlePageHide = () => {
      abortControllerRef.current?.abort();
    };
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      abortControllerRef.current?.abort();
    };
  }, [loadRepositories]);

  return (
    <div className="mt-10 rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand">
            <GitBranch className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-ink">GitHub Repository Sync</h3>
              {status === 'ready' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface-alt px-2 py-0.5 font-mono text-[10px] text-ink-secondary">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      sourceMode === 'live' ? 'bg-success' : 'bg-brand'
                    }`}
                  />
                  {sourceMode === 'live'
                    ? 'Live GitHub'
                    : sourceMode === 'cached'
                    ? 'Cached Sync'
                    : 'Verified Repositories'}
                </span>
              )}
            </div>
            <p className="font-mono text-[11px] text-ink-secondary">
              Recent public repositories from @{PORTFOLIO_DATA.personal.handle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadRepositories(true)}
          disabled={status === 'loading'}
          aria-label="Refresh GitHub repository feed"
          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} />
          <span>{status === 'loading' ? 'Syncing...' : 'Refresh'}</span>
        </button>
      </div>

      <div aria-live="polite">
        {status === 'loading' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" aria-label="Loading repositories">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="rounded-2xl border border-hairline bg-surface-alt p-4 animate-pulse space-y-2.5"
              >
                <div className="h-4 w-2/3 rounded bg-hairline/80" />
                <div className="h-3 w-full rounded bg-hairline/60" />
                <div className="h-3 w-1/2 rounded bg-hairline/60" />
              </div>
            ))}
          </div>
        )}

        {status === 'ready' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-hairline bg-surface-alt p-4 transition-all hover:border-brand/45 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                      {repo.name}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted group-hover:text-brand" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-ink-secondary leading-relaxed">
                    {repo.description}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between font-mono text-[10px] text-ink-muted">
                  <span>{repo.language || 'Code'}</span>
                  {repo.updated_at ? (
                    <span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      Public Repo
                    </span>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
