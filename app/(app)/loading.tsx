export default function Memuat() {
  return (
    <div>
      <div className="h-6 w-40 animate-pulse rounded bg-secondary" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-24 animate-pulse rounded-lg bg-secondary" />
        <div className="h-24 animate-pulse rounded-lg bg-secondary" />
      </div>
      <div className="mt-6 space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-secondary" />
        ))}
      </div>
    </div>
  );
}
