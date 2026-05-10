import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/Providers";
import { ToastProvider } from "@/components/Toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitHub Repo Explorer",
  description:
    "A fast, typed dashboard for searching public GitHub repositories — debounced search, sortable results, README preview.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

const themeBootstrap = `
(function() {
  try {
    var t = localStorage.getItem('theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>
          <ToastProvider>
            <header className="border-b border-border bg-card/60 backdrop-blur">
              <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                <Link href="/" className="flex items-center gap-2 text-base font-semibold">
                  <span aria-hidden className="text-lg">◎</span>
                  <span>Repo Explorer</span>
                </Link>
                <div className="flex items-center gap-2">
                  <a
                    href="https://docs.github.com/en/rest/search"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden text-xs text-muted-foreground hover:text-foreground sm:inline"
                  >
                    Powered by GitHub REST API
                  </a>
                  <ThemeToggle />
                </div>
              </div>
            </header>
            <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">{children}</main>
            <footer className="mx-auto max-w-5xl px-4 pb-8 pt-4 text-center text-xs text-muted-foreground sm:px-6">
              Public, anonymous GitHub queries. URL params reflect current state — share or bookmark freely.
            </footer>
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
