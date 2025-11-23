'use client';

export function LoadingSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="w-full h-10 rounded bg-slate-200 animate-pulse"
          style={{ animationDelay: `${idx * 40}ms` }}
        />
      ))}
    </div>
  );
}
