export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-4 w-32" />
      <div className="space-y-3 rounded-lg border border-border bg-card p-6">
        <div className="skeleton h-6 w-2/3" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="skeleton h-3 w-16" />
              <div className="skeleton h-4 w-12" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3 rounded-lg border border-border bg-card p-6">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="skeleton h-4 w-4/6" />
      </div>
    </div>
  );
}
