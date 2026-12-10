import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = String(slug || '').trim().toLowerCase();

  if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
    return NextResponse.redirect(new URL('/', req.url), 307);
  }

  const { data: project } = await db
    .from('projects')
    .select('url')
    .eq('slug', cleanSlug)
    .eq('status', 'active')
    .maybeSingle();

  if (!project?.url || !project.url.startsWith('https://')) {
    return NextResponse.redirect(new URL('/', req.url), 307);
  }

  return NextResponse.redirect(project.url, 307);
}
