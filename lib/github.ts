import type { Repo, RepoDetail, SearchResponse, SortKey } from "./types";

const GITHUB_API = "https://api.github.com";

type GhSearchItem = {
  id: number;
  full_name: string;
  owner: { login: string; avatar_url: string };
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
  html_url: string;
};

type GhSearchResponse = {
  total_count: number;
  items: GhSearchItem[];
};

type GhRepoResponse = GhSearchItem & {
  open_issues_count: number;
  subscribers_count: number;
  default_branch: string;
  topics?: string[];
  license: { spdx_id: string | null } | null;
};

function mapItem(item: GhSearchItem): Repo {
  return {
    id: item.id,
    fullName: item.full_name,
    owner: item.owner.login,
    name: item.name,
    description: item.description,
    stars: item.stargazers_count,
    forks: item.forks_count,
    language: item.language,
    updatedAt: item.updated_at,
    htmlUrl: item.html_url,
  };
}

const COMMON_HEADERS: HeadersInit = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "upwork-demo-repo-explorer",
};

export async function searchRepos(
  q: string,
  sort: SortKey,
  page: number,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  if (!q.trim()) return { total: 0, items: [] };

  const url = new URL(`${GITHUB_API}/search/repositories`);
  url.searchParams.set("q", q);
  url.searchParams.set("sort", sort);
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", "20");
  url.searchParams.set("page", String(page));

  const res = await fetch(url.toString(), {
    headers: COMMON_HEADERS,
    signal,
    next: { revalidate: 60 },
  });

  if (res.status === 403 || res.status === 429) {
    return { total: 0, items: [], rateLimited: true };
  }

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status}`);
  }

  const data = (await res.json()) as GhSearchResponse;
  return {
    total: Math.min(data.total_count, 1000),
    items: data.items.map(mapItem),
  };
}

export async function getRepo(
  owner: string,
  name: string,
  signal?: AbortSignal,
): Promise<RepoDetail | null> {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${name}`, {
    headers: COMMON_HEADERS,
    signal,
    next: { revalidate: 120 },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);

  const data = (await res.json()) as GhRepoResponse;
  const base = mapItem(data);
  return {
    ...base,
    ownerAvatar: data.owner.avatar_url ?? null,
    openIssues: data.open_issues_count,
    watchers: data.subscribers_count,
    defaultBranch: data.default_branch,
    topics: data.topics ?? [],
    license: data.license?.spdx_id ?? null,
  };
}

export async function getReadme(
  owner: string,
  name: string,
  signal?: AbortSignal,
): Promise<string | null> {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${name}/readme`, {
    headers: {
      ...COMMON_HEADERS,
      Accept: "application/vnd.github.raw",
    },
    signal,
    next: { revalidate: 300 },
  });
  if (res.status === 404) return null;
  if (!res.ok) return null;
  return await res.text();
}
