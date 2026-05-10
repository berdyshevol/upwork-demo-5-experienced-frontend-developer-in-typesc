"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Props = {
  markdown: string | null;
  owner: string;
  name: string;
  defaultBranch: string;
};

export function ReadmeView({ markdown, owner, name, defaultBranch }: Props) {
  if (!markdown) {
    return (
      <div className="rounded-md border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
        No README was published for this repository.
      </div>
    );
  }

  const rawBase = `https://raw.githubusercontent.com/${owner}/${name}/${defaultBranch}/`;
  const blobBase = `https://github.com/${owner}/${name}/blob/${defaultBranch}/`;

  return (
    <article className="markdown text-[0.95rem] leading-relaxed text-foreground">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => {
          if (/^https?:|^mailto:|^#/.test(url)) return url;
          if (/\.(png|jpe?g|gif|svg|webp)(\?.*)?$/i.test(url)) return rawBase + url.replace(/^\.?\//, "");
          return blobBase + url.replace(/^\.?\//, "");
        }}
        components={{
          a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
