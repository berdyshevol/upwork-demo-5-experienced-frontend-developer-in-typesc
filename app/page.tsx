import { Suspense } from "react";
import { SearchExplorer } from "@/components/SearchExplorer";
import type { SortKey } from "@/lib/types";

const ALLOWED_SORTS: SortKey[] = ["stars", "forks", "updated"];

type SearchParams = Promise<{
  q?: string | string[];
  sort?: string | string[];
  page?: string | string[];
}>;

function pickStr(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = pickStr(sp.q) ?? "";
  const sortRaw = pickStr(sp.sort) ?? "stars";
  const sort: SortKey = (ALLOWED_SORTS as string[]).includes(sortRaw)
    ? (sortRaw as SortKey)
    : "stars";
  const page = Math.max(1, Number(pickStr(sp.page) ?? "1") || 1);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">Explore GitHub repositories</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Search anything — narrow by language, stars, or topic. Click a result to read
          its README without leaving the page. Everything below stays in sync with the URL.
        </p>
      </section>

      <Suspense fallback={<div className="skeleton h-11 w-full" />}>
        <SearchExplorer initialQ={q} initialSort={sort} initialPage={page} />
      </Suspense>
    </div>
  );
}
