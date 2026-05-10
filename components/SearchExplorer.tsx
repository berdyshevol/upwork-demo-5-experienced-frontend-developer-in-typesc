"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import type { SearchResponse, SortKey } from "@/lib/types";
import { formatNumber, formatRelative, languageColor } from "@/lib/format";
import { useToast } from "./Toast";

const SORT_LABELS: Record<SortKey, string> = {
  stars: "Stars",
  forks: "Forks",
  updated: "Updated",
};

const PAGE_SIZE = 20;

type Props = {
  initialQ: string;
  initialSort: SortKey;
  initialPage: number;
};

export function SearchExplorer({ initialQ, initialSort, initialPage }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { show } = useToast();

  const [q, setQ] = useState(initialQ);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [page, setPage] = useState(initialPage);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);

  // Sync from URL changes (e.g. back/forward navigation).
  useEffect(() => {
    const urlQ = searchParams.get("q") ?? "";
    const urlSort = (searchParams.get("sort") as SortKey) ?? "stars";
    const urlPage = Number(searchParams.get("page") ?? "1") || 1;
    setQ(urlQ);
    setDebouncedQ(urlQ);
    setSort(urlSort);
    setPage(urlPage);
  }, [searchParams]);

  // Debounce q -> debouncedQ
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  // When debounced query / sort / page changes, push URL.
  const lastUrl = useRef("");
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQ) params.set("q", debouncedQ);
    if (sort !== "stars") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const next = params.toString();
    if (next === lastUrl.current) return;
    lastUrl.current = next;
    router.replace(next ? `/?${next}` : "/", { scroll: false });
  }, [debouncedQ, sort, page, router]);

  const query = useQuery<SearchResponse>({
    queryKey: ["search", debouncedQ, sort, page],
    enabled: debouncedQ.trim().length > 0,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({
        q: debouncedQ,
        sort,
        page: String(page),
      });
      const res = await fetch(`/api/search?${params}`, { signal });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return (await res.json()) as SearchResponse;
    },
  });

  useEffect(() => {
    if (query.error) {
      show(
        query.error instanceof Error
          ? query.error.message
          : "Something went wrong while searching GitHub.",
        "error",
      );
    }
  }, [query.error, show]);

  useEffect(() => {
    if (query.data?.rateLimited) {
      show("GitHub API rate limit hit. Please wait a moment and try again.", "error");
    }
  }, [query.data?.rateLimited, show]);

  function handleSortClick(next: SortKey) {
    setSort(next);
    setPage(1);
  }

  const totalPages = useMemo(() => {
    if (!query.data) return 1;
    return Math.max(1, Math.ceil(query.data.total / PAGE_SIZE));
  }, [query.data]);

  const showingResults = query.data?.items ?? [];
  const isInitialLoading = query.isLoading && !query.data;
  const hasQuery = debouncedQ.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="repo-search" className="sr-only">
          Search GitHub repositories
        </label>
        <div className="relative flex-1">
          <input
            id="repo-search"
            type="search"
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search public GitHub repos — try “next.js”, “rust web framework”, “tanstack”…"
            className="h-11 w-full rounded-md border border-border bg-card px-4 text-base text-foreground shadow-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-foreground/10"
          />
          {query.isFetching && hasQuery && (
            <span
              aria-hidden
              className="absolute right-3 top-1/2 inline-block h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent"
            />
          )}
        </div>
      </div>

      {!hasQuery && <EmptyHint />}

      {hasQuery && (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_8rem_7rem] gap-4 border-b border-border bg-muted/40 px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid">
            <div>Repository</div>
            <SortHeader label={SORT_LABELS.stars} active={sort === "stars"} onClick={() => handleSortClick("stars")} align="right" />
            <SortHeader label={SORT_LABELS.forks} active={sort === "forks"} onClick={() => handleSortClick("forks")} align="right" />
            <div className="text-left">Language</div>
            <SortHeader label={SORT_LABELS.updated} active={sort === "updated"} onClick={() => handleSortClick("updated")} align="right" />
          </div>

          <ul className="divide-y divide-border">
            {isInitialLoading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              : showingResults.length === 0
              ? (
                <li className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No repositories matched <span className="font-medium text-foreground">“{debouncedQ}”</span>.
                </li>
              )
              : showingResults.map((repo) => (
                <li key={repo.id} className="px-4 py-3 transition-colors hover:bg-accent/40 sm:grid sm:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_8rem_7rem] sm:items-center sm:gap-4">
                  <div className="min-w-0">
                    <Link
                      href={`/repo/${repo.owner}/${repo.name}`}
                      className="text-sm font-semibold text-foreground hover:underline"
                    >
                      {repo.fullName}
                    </Link>
                    {repo.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {repo.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:hidden">
                      <span>★ {formatNumber(repo.stars)}</span>
                      <span>⑂ {formatNumber(repo.forks)}</span>
                      {repo.language && <LanguageBadge language={repo.language} />}
                      <span>updated {formatRelative(repo.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="hidden text-right text-sm tabular-nums text-foreground sm:block">{formatNumber(repo.stars)}</div>
                  <div className="hidden text-right text-sm tabular-nums text-muted-foreground sm:block">{formatNumber(repo.forks)}</div>
                  <div className="hidden text-left text-sm sm:block">
                    {repo.language ? <LanguageBadge language={repo.language} /> : <span className="text-muted-foreground">—</span>}
                  </div>
                  <div className="hidden text-right text-sm text-muted-foreground sm:block">{formatRelative(repo.updatedAt)}</div>
                </li>
              ))}
          </ul>
        </div>
      )}

      {hasQuery && query.data && query.data.total > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={query.data.total}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
        />
      )}
    </div>
  );
}

function SortHeader({
  label, active, onClick, align,
}: { label: string; active: boolean; onClick: () => void; align: "left" | "right" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        "flex items-center gap-1 text-xs font-medium uppercase tracking-wide transition-colors " +
        (align === "right" ? "justify-end " : "justify-start ") +
        (active ? "text-foreground" : "text-muted-foreground hover:text-foreground")
      }
    >
      {label}
      <span aria-hidden className="text-[0.65rem]">{active ? "▼" : "↕"}</span>
    </button>
  );
}

function SkeletonRow() {
  return (
    <li className="px-4 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_8rem_7rem] sm:items-center sm:gap-4">
      <div className="space-y-2">
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-3 w-5/6" />
      </div>
      <div className="hidden sm:block"><div className="skeleton ml-auto h-4 w-12" /></div>
      <div className="hidden sm:block"><div className="skeleton ml-auto h-4 w-12" /></div>
      <div className="hidden sm:block"><div className="skeleton h-4 w-20" /></div>
      <div className="hidden sm:block"><div className="skeleton ml-auto h-4 w-16" /></div>
    </li>
  );
}

function LanguageBadge({ language }: { language: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-foreground">
      <span
        aria-hidden
        className="inline-block h-2.5 w-2.5 rounded-full"
        style={{ backgroundColor: languageColor(language) }}
      />
      {language}
    </span>
  );
}

function Pagination({
  page, totalPages, total, onPrev, onNext,
}: { page: number; totalPages: number; total: number; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
      <p className="text-muted-foreground">
        Showing page <span className="font-medium text-foreground">{page}</span> of{" "}
        <span className="font-medium text-foreground">{totalPages}</span>{" "}
        <span className="text-xs">({total.toLocaleString()} results, capped at 1,000)</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={page <= 1}
          className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Prev
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={page >= totalPages}
          className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

function EmptyHint() {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center">
      <h2 className="text-lg font-semibold">Search 100M+ public repositories</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Type a query above to explore. Sort by stars, forks, or recency. Open any repo
        to read its README inline. The URL stays in sync — share or bookmark anything.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {["next.js", "tanstack query", "rust web framework", "language:typescript stars:>10000"].map((suggestion) => (
          <SuggestionLink key={suggestion} q={suggestion} />
        ))}
      </div>
    </div>
  );
}

function SuggestionLink({ q }: { q: string }) {
  const params = new URLSearchParams({ q });
  return (
    <Link
      href={`/?${params.toString()}`}
      className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {q}
    </Link>
  );
}
