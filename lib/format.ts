export function formatNumber(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 10_000 ? 1 : 0)}k`;
  return `${(n / 1_000_000).toFixed(1)}M`;
}

export function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diffMs = Date.now() - then;
  const sec = Math.round(diffMs / 1000);
  if (sec < 60) return "just now";
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 30) return `${day}d ago`;
  const mo = Math.round(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  const yr = Math.round(mo / 12);
  return `${yr}y ago`;
}

export function languageColor(language: string | null): string {
  if (!language) return "#9ca3af";
  // Tiny palette, deterministic by char codes — keeps things visually varied
  // without bloating the bundle with the github-language-colors map.
  const palette = [
    "#3178c6", "#f1e05a", "#563d7c", "#e34c26", "#2b7489",
    "#00ADD8", "#dea584", "#A97BFF", "#b07219", "#701516",
    "#4F5D95", "#178600", "#00599C", "#41b883", "#ff5722",
  ];
  let h = 0;
  for (let i = 0; i < language.length; i++) {
    h = (h * 31 + language.charCodeAt(i)) >>> 0;
  }
  return palette[h % palette.length];
}
