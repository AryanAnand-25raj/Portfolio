import { NextResponse } from 'next/server';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { isSafeExternalUrl, sanitizeText } from '@/lib/sanitize';

export interface SyncedRepoItem {
  id: string | number;
  name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  updated_at: string;
}

const GITHUB_USERNAME = PORTFOLIO_DATA.personal.handle || 'AryanAnand-25raj';

// Verified fallback snapshots derived directly from PORTFOLIO_DATA.projects
function getVerifiedFallbackRepos(): SyncedRepoItem[] {
  const repoIds = [
    'top-ev-car-repository',
    'laundry-wallah',
    'core-dsa',
  ];

  return PORTFOLIO_DATA.projects
    .filter((p) => repoIds.includes(p.id) && p.githubUrl)
    .map((p) => {
      const repoName =
        p.githubUrl?.split('/').filter(Boolean).pop() || p.title;
      return {
        id: p.id,
        name: repoName,
        description: p.description,
        html_url: p.githubUrl as string,
        language: p.tags[0] || 'Code',
        stargazers_count: 0,
        updated_at: '',
      };
    });
}

export async function GET() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'aryan-anand-portfolio',
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(
        GITHUB_USERNAME
      )}/repos?sort=updated&per_page=6&type=owner`,
      {
        headers,
        signal: controller.signal,
        next: { revalidate: 1800 },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        {
          source: 'snapshot',
          repos: getVerifiedFallbackRepos(),
        },
        { status: 200 }
      );
    }

    const raw = (await res.json()) as Array<{
      id?: number;
      name?: string;
      description?: string | null;
      html_url?: string;
      language?: string | null;
      stargazers_count?: number;
      updated_at?: string;
      fork?: boolean;
    }>;

    const liveRepos: SyncedRepoItem[] = Array.isArray(raw)
      ? raw
          .filter((r) => r && !r.fork && r.html_url && isSafeExternalUrl(r.html_url))
          .slice(0, 3)
          .map((r, idx) => ({
            id: r.id ?? idx,
            name: sanitizeText(r.name || 'repository', 80),
            description: r.description
              ? sanitizeText(r.description, 160)
              : 'Public GitHub repository',
            html_url: r.html_url as string,
            language: r.language ? sanitizeText(r.language, 32) : 'Code',
            stargazers_count: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
            updated_at: r.updated_at || '',
          }))
      : [];

    if (liveRepos.length === 0) {
      return NextResponse.json(
        {
          source: 'snapshot',
          repos: getVerifiedFallbackRepos(),
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        source: 'live',
        repos: liveRepos,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        source: 'snapshot',
        repos: getVerifiedFallbackRepos(),
      },
      { status: 200 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
