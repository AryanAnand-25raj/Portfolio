import { PORTFOLIO_DATA } from '@/data/portfolio-data';

export interface GitHubRepo {
  id: string | number;
  name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  updated_at: string;
}

export const REPO_LIMIT = 30;
const owner = 'https://github.com/' + PORTFOLIO_DATA.personal.handle + '/';

export function isOwnedRepo(url: unknown): url is string {
  return typeof url === 'string' && url.toLowerCase().startsWith(owner.toLowerCase())
    && /^[\w.-]+$/.test(url.slice(owner.length)) && !['.', '..'].includes(url.slice(owner.length));
}

export function projectSnapshot(): GitHubRepo[] {
  return PORTFOLIO_DATA.projects.flatMap(project => {
    const url = project.githubUrl;
    if (!isOwnedRepo(url)) return [];
    return [{
      id: project.id,
      name: url.slice(owner.length),
      description: project.description,
      html_url: url,
      language: project.tags[0] || 'Code',
      stargazers_count: 0,
      updated_at: '',
    }];
  });
}

// Continue after the previous group, even if newer commits have reordered the pool.
export function nextRepoGroup(pool: GitHubRepo[], previous: string[]) {
  const unique = [...new Map(pool.map(repo => [repo.html_url, repo])).values()];
  const size = Math.min(3, unique.length);
  if (!previous.length) return unique.slice(0, size);
  const cursor = size === unique.length ? previous[0] : previous[previous.length - 1];
  const start = unique.findIndex(repo => repo.html_url === cursor) + 1;
  const rotated = [...unique.slice(start), ...unique.slice(0, start)];
  // Prefer unseen projects if the pool or its ordering changed since the last refresh.
  return [
    ...rotated.filter(repo => !previous.includes(repo.html_url)),
    ...rotated.filter(repo => previous.includes(repo.html_url)),
  ].slice(0, size);
}
