import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 rounded-lg border border-dashed border-border bg-card p-10 text-center">
      <h1 className="text-2xl font-semibold">Repository not found</h1>
      <p className="mx-auto max-w-md text-sm text-muted-foreground">
        We couldn&apos;t find that repository on GitHub. It may have been renamed,
        deleted, or made private.
      </p>
      <Link
        href="/"
        className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm hover:bg-accent"
      >
        ← Back to search
      </Link>
    </div>
  );
}
