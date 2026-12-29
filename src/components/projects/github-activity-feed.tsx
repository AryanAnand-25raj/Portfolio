'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, GitBranch, ExternalLink } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { resilientFetch, sanitizeText } from '@/lib/web-platform';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { type GitHubRepo, isOwnedRepo, nextRepoGroup, projectSnapshot, REPO_LIMIT } from '@/lib/repository-feed';
import { FlowText } from '@/components/ui/flow-text';
import { WordMaskReveal } from '@/components/ui/wispr-motion';

interface GitHubApiResponse {
  source: 'live' | 'snapshot';
  repos: GitHubRepo[];
}

const CACHE_KEY = 'aryan-portfolio-github-repos-v1';
const GROUP_KEY = CACHE_KEY + '-visible';

function readList(key: string, session = false): unknown[] {
  try {
    const storage = session ? sessionStorage : localStorage;
    const data = JSON.parse(storage.getItem(key) || '[]');
    if (Array.isArray(data)) return data;
  } catch { /* Storage can be disabled or expired. */ }
  return [];
}

function safePool(data: unknown[]): GitHubRepo[] {
  return data.filter((repo): repo is GitHubRepo =>
    !!repo && typeof repo === 'object' && 'html_url' in repo && isOwnedRepo(repo.html_url)
    && 'name' in repo && typeof repo.name === 'string'
  ).slice(0, REPO_LIMIT).map(repo => ({
    ...repo,
    name: sanitizeText(repo.name, 80),
    description: typeof repo.description === 'string' && repo.description
      ? sanitizeText(repo.description, 160) : 'Public GitHub repository',
    language: typeof repo.language === 'string' ? sanitizeText(repo.language, 32) : 'Code',
    updated_at: typeof repo.updated_at === 'string' ? repo.updated_at : '',
  }));
}

export function GitHubActivityFeed() {
  const [selected, setSelected] = useState(0);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [sourceMode, setSourceMode] = useState<'live' | 'snapshot' | 'cached'>('live');
  const previous = useRef<string[]>([]);
  const request = useRef<AbortController | null>(null);
  const reduced = useReducedMotion();

  const loadRepositories = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);

    let pool: GitHubRepo[] = [];
    let source: 'live' | 'snapshot' | 'cached' = 'snapshot';
    try {
      const payload = await resilientFetch<GitHubApiResponse>('/api/github/repos', {
        timeoutMs: 6000, retries: 1, signal: controller.signal,
      });
      if (Array.isArray(payload?.repos)) pool = safePool(payload.repos);
      if (pool.length && payload.source === 'live') source = 'live';
    } catch {
      pool = safePool(readList(CACHE_KEY));
      if (pool.length) source = 'cached';
    }
    if (controller.signal.aborted) return;

    const last = previous.current.length ? previous.current : readList(GROUP_KEY, true).filter(isOwnedRepo);
    const group = nextRepoGroup(pool.length ? pool : projectSnapshot(), last);
    previous.current = group.map(repo => repo.html_url);
    try {
      sessionStorage.setItem(GROUP_KEY, JSON.stringify(previous.current));
      if (source === 'live') localStorage.setItem(CACHE_KEY, JSON.stringify(pool));
    } catch { /* In-memory rotation still works without storage. */ }
    setRepos(group);
    setSelected(0);
    setSourceMode(source);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRepositories();
    return () => request.current?.abort();
  }, [loadRepositories]);

  const current=repos[selected] ?? repos[0];
  const state=loading?'Syncing…':sourceMode==='live'?'Live GitHub':sourceMode==='cached'?'Cached GitHub':'Project snapshot';
  const profile=PORTFOLIO_DATA.personal;
  return <section className="repo-sync" aria-label="GitHub Repository Sync">
    <h3 className="font-serif"><WordMaskReveal segments={[{text:'GitHub'}]}/>{' '}
      <em><WordMaskReveal segments={[{text:'Repository Sync'}]} baseDelay={.08}/></em></h3>
    <p>Recent public repositories from <a className="underline underline-offset-4" href={profile.socials.github}>@{profile.handle}</a></p>
    <motion.div className="repo-stage" initial={reduced ? false : {opacity: 0, y: 26}}
      whileInView={{opacity: 1, y: 0}} viewport={{once:true, amount:.1}}
      transition={{duration:.7, ease:[.22,1,.36,1]}}>
      <div className="repo-selector">
        <div className="flex items-center justify-between gap-3 mb-4">
          <span role="status" className="flex gap-2 items-center"><GitBranch size={18}/>{state}</span>
          <button type="button" onClick={loadRepositories} disabled={loading}
            aria-label="Refresh GitHub repository feed" className="p-2 rounded-full border border-white/40">
            <motion.span className="block" key={repos[0]?.html_url} initial={reduced ? false : {rotate:-360}}
              animate={{rotate:0}} transition={{duration:.6, ease:'easeOut'}}>
              <RefreshCw size={16} className={loading?'motion-safe:animate-spin':''}/>
            </motion.span>
          </button>
        </div>
        <div key={repos[0]?.html_url}>
          {repos.map((repo,i)=><button key={repo.html_url} className="repo-pick" aria-pressed={selected===i}
            onClick={()=>setSelected(i)}>
            {selected===i && <motion.span aria-hidden="true" layoutId="active-repository"
              transition={{duration:reduced ? 0 : .32, ease:[.22,1,.36,1]}}/>}
            {repo.name}
          </button>)}
        </div>
      </div>
      <div className="repo-window" aria-live="polite">
        {current && <div key={current.html_url} className="repo-content">
          <p className="text-sm">{current.language||'Code'}{current.updated_at && ' · Updated '+new Date(current.updated_at).toLocaleDateString()}</p>
          <h4 className="font-serif">{current.name}</h4>
          <p className="text-sm line-clamp-3">{current.description}</p>
          <a href={current.html_url} target="_blank" rel="noreferrer">View repository <ExternalLink size={16}/></a>
        </div>}
        <svg viewBox="0 0 740 112" aria-hidden="true" className="repo-wave" fill="currentColor" fontSize="17" fontWeight="500">
          <path id="repo-wave-path" fill="none" d="M-14 81C154 75 198 13 369 33S602 109 767 70"/>
          {repos.length > 0 && <FlowText href="#repo-wave-path" speed={-44}
            label={repos.map(repo => repo.name).join('  ·  ')}/>}
        </svg>
      </div>
    </motion.div>
  </section>;
}
