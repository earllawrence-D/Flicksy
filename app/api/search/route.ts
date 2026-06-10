import { NextRequest, NextResponse } from 'next/server';
import { searchMulti } from '@/lib/tmdb';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') || '';
  const page = request.nextUrl.searchParams.get('page') || '1';
  if (!q.trim()) return NextResponse.json({ results: [], total_results: 0 });

  try {
    const data = await searchMulti(q, page);
    const filtered = data.results.filter(
      (r) => r.media_type === 'movie' || r.media_type === 'tv'
    );
    return NextResponse.json({ ...data, results: filtered });
  } catch {
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
