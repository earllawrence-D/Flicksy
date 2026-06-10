export function SkeletonCard({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`flex-shrink-0 ${wide ? 'w-72 md:w-80' : 'w-36 md:w-44'} rounded-xl overflow-hidden bg-[#1a1a1a] animate-skeleton`}>
      <div className={`${wide ? 'aspect-video' : 'aspect-[2/3]'} bg-[#2a2a2a]`} />
      <div className="p-2.5 space-y-2">
        <div className="h-3 bg-[#2a2a2a] rounded w-3/4" />
        <div className="h-2.5 bg-[#2a2a2a] rounded w-1/3" />
      </div>
    </div>
  );
}

export function SkeletonRow({ count = 6, wide = false }: { count?: number; wide?: boolean }) {
  return (
    <section className="py-6">
      <div className="mb-4 px-4 md:px-8">
        <div className="h-5 w-40 bg-[#2a2a2a] rounded animate-skeleton" />
      </div>
      <div className="flex gap-3 overflow-hidden px-4 md:px-8 pb-2">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCard key={i} wide={wide} />
        ))}
      </div>
    </section>
  );
}

export function SkeletonHero() {
  return (
    <div className="relative w-full h-[75vh] min-h-[500px] bg-[#1a1a1a] animate-skeleton">
      <div className="absolute bottom-16 left-8 md:left-16 space-y-4 max-w-xl">
        <div className="h-4 w-24 bg-[#2a2a2a] rounded" />
        <div className="h-10 w-80 bg-[#2a2a2a] rounded" />
        <div className="h-4 w-full bg-[#2a2a2a] rounded" />
        <div className="h-4 w-2/3 bg-[#2a2a2a] rounded" />
        <div className="flex gap-3 pt-2">
          <div className="h-11 w-32 bg-[#2a2a2a] rounded-lg" />
          <div className="h-11 w-32 bg-[#2a2a2a] rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonDetailPage() {
  return (
    <div className="animate-fade-in">
      <div className="w-full h-[60vh] bg-[#1a1a1a] animate-skeleton" />
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 space-y-6">
        <div className="h-8 w-64 bg-[#2a2a2a] rounded animate-skeleton" />
        <div className="flex gap-3">
          {[1,2,3].map(i => <div key={i} className="h-6 w-20 bg-[#2a2a2a] rounded-full animate-skeleton" />)}
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-[#2a2a2a] rounded animate-skeleton" />
          <div className="h-4 bg-[#2a2a2a] rounded animate-skeleton" />
          <div className="h-4 w-3/4 bg-[#2a2a2a] rounded animate-skeleton" />
        </div>
      </div>
    </div>
  );
}
