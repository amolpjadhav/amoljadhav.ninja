import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// View counters for the TFT guide (separate table so guide traffic never mixes with published post stats).

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { data, error } = await supabaseAdmin
      .from('preview_views')
      .select('views')
      .eq('slug', slug)
      .single();
    if (error) throw error;
    return NextResponse.json({ views: (data?.views as number) ?? 0 });
  } catch {
    return NextResponse.json({ views: 0 });
  }
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { data, error } = await supabaseAdmin.rpc(
      'increment_preview_views',
      { view_slug: slug }
    );
    if (error) throw error;
    return NextResponse.json({ views: data });
  } catch (error) {
    console.error('Guide view API error:', error);
    return NextResponse.json(
      { error: 'Failed to update view count' },
      { status: 500 }
    );
  }
}
