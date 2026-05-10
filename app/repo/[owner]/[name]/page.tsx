import Link from "next/link";
import { notFound } from "next/navigation";
import { getRepo, getReadme } from "@/lib/github";
import { formatNumber, formatRelative, languageColor } from "@/lib/format";
import { ReadmeView } from "@/components/ReadmeView";

type Params = Promise<{ owner: string; name: string }>;

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Params }) {
  const { owner, name } = await params;
  return {
    title: `${owner}/${name} — Repo Explorer`,
    description: `Stats and README for the GitHub repository ${owner}/${name}.`,
  };
}

export default async function RepoPage({ params }: { params: Params }) {
  const { owner, name } = await params;
  const repo = await getRepo(owner, name);
  if (!repo) notFound();

  const readme = await getReadme(owner, name);

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back to search
      </Link>

      <header className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-4">
          {repo.ownerAvatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={repo.ownerAvatar}
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 rounded-md border border-border"
            />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-xl font-semibold sm:text-2xl">
              <Link
                href={`https://github.com/${repo.owner}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground"
              >
                {repo.owner}
              </Link>
              <span className="mx-1 text-muted-foreground">/</span>
              <span>{repo.name}</span>
            </h1>
            {repo.description && (
              <p className="mt-2 text-sm text-muted-foreground">{repo.description}</p>
            )}
            {repo.topics.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {repo.topics.slice(0, 8).map((topic) => (
                  <li
                    key={topic}
                    className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-foreground"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 shrink-0 items-center rounded-md border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-accent"
          >
            View on GitHub ↗
          </a>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-4">
          <Stat label="Stars" value={formatNumber(repo.stars)} />
          <Stat label="Forks" value={formatNumber(repo.forks)} />
          <Stat label="Watchers" value={formatNumber(repo.watchers)} />
          <Stat label="Open issues" value={formatNumber(repo.openIssues)} />
          <Stat
            label="Language"
            value={
              repo.language ? (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: languageColor(repo.language) }}
                  />
                  {repo.language}
                </span>
              ) : (
                "—"
              )
            }
          />
          <Stat label="Default branch" value={repo.defaultBranch} />
          <Stat label="License" value={repo.license ?? "—"} />
          <Stat label="Updated" value={formatRelative(repo.updatedAt)} />
        </dl>
      </header>

      <section className="rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          README
        </h2>
        <ReadmeView
          markdown={readme}
          owner={repo.owner}
          name={repo.name}
          defaultBranch={repo.defaultBranch}
        />
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}
