export type Repo = {
  id: number;
  fullName: string;
  owner: string;
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string;
  htmlUrl: string;
};

export type SortKey = "stars" | "forks" | "updated";

export type SearchState = {
  q: string;
  sort: SortKey;
  page: number;
};

export type SearchResponse = {
  total: number;
  items: Repo[];
  rateLimited?: boolean;
};

export type RepoDetail = Repo & {
  ownerAvatar: string | null;
  openIssues: number;
  watchers: number;
  defaultBranch: string;
  topics: string[];
  license: string | null;
};
