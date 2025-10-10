interface SkeletonLoaderProps {
  type?: 'card' | 'list' | 'text';
  count?: number;
}

export default function SkeletonLoader({ type = 'card', count = 1 }: SkeletonLoaderProps) {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-2 gap-4 p-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden bg-card border border-card-border animate-pulse">
            <div className="aspect-[3/4] bg-muted relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/10 to-transparent shimmer" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-card rounded-lg border border-card-border animate-pulse">
            <div className="w-12 h-12 rounded-full bg-muted relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/10 to-transparent shimmer" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-3/4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/10 to-transparent shimmer" />
              </div>
              <div className="h-3 bg-muted rounded w-1/2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/10 to-transparent shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-4 bg-muted rounded w-full relative overflow-hidden animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/10 to-transparent shimmer" />
        </div>
      ))}
    </div>
  );
}
