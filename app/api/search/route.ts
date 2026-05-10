import { NextRequest } from "next/server";
import { searchRepos } from "@/lib/github";
import type { SortKey } from "@/lib/types";

export const runtime = "edge";

const ALLOWED_SORTS: SortKey[] = ["stars", "forks", "updated"];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  const sortParam = searchParams.get("sort") ?? "stars";
  const sort = (ALLOWED_SORTS as string[]).includes(sortParam)
    ? (sortParam as SortKey)
    : "stars";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  if (!q) {
    return Response.json({ total: 0, items: [] });
  }

  try {
    const data = await searchRepos(q, sort, page, req.signal);
    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    return Response.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 502 },
    );
  }
}
