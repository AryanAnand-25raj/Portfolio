import { NextResponse } from 'next/server';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { sanitizeText } from '@/lib/sanitize';
import { type GitHubRepo, isOwnedRepo, projectSnapshot, REPO_LIMIT } from '@/lib/repository-feed';

const GITHUB_USERNAME = PORTFOLIO_DATA.personal.handle;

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
      )}/repos?sort=updated&per_page=${REPO_LIMIT}&type=owner`,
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
          repos: projectSnapshot(),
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
      private?: boolean;
    }>;

    const liveRepos: GitHubRepo[] = Array.isArray(raw)
      ? raw
          .filter((r) => r && !r.fork && !r.private && isOwnedRepo(r.html_url))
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
          repos: projectSnapshot(),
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
        repos: projectSnapshot(),
      },
      { status: 200 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
