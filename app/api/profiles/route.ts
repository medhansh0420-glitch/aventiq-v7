
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth/guards';

const profileSchema = z.object({
  display_name: z.string().trim().min(2).max(80),
  headline: z.string().trim().max(140).optional(),
  bio: z.string().trim().max(2000).optional(),
  country: z.string().trim().max(80).optional(),
  avatar_url: z.string().url().max(500).optional().or(z.literal('')),
  portfolio_url: z.string().url().max(500).optional().or(z.literal('')),
  skills: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  guidance_topics: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  is_public: z.boolean().default(false)
});

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '')
    .trim()
    .slice(0, 80)
    .replace(/[^a-zA-Z0-9 \-]/g, ' ');

  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 40)));

  try {
    const db = await createSupabaseServerClient();

    let query = db
      .from('public_profiles')
      .select(
        'id,display_name,headline,bio,country,avatar_url,portfolio_url,skills,guidance_topics,role,created_at',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false });

    if (q) {
      query = query.or(
        `display_name.ilike.%${q}%,headline.ilike.%${q}%,bio.ilike.%${q}%,country.ilike.%${q}%`
      );
    }

    const from = (page - 1) * limit;
    const { data, error, count } = await query.range(from, from + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      data: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        has_more: (count || 0) > from + limit
      }
    });
  } catch (error) {
    console.error('profiles GET', error);
    return NextResponse.json(
      { error: 'Profile service unavailable' },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { db, user, response } = await requireUser();

  if (response || !user) return response!;

  const parsed = profileSchema.safeParse(
    await req.json().catch(() => null)
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid profile', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const p = parsed.data;

  const { error: ensureError } = await db.rpc('ensure_own_profile', {
    p_display_name: p.display_name
  });

  if (ensureError) {
    return NextResponse.json(
      { error: 'Could not initialize profile' },
      { status: 400 }
    );
  }

  const { data: existing, error: readError } = await db
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (readError || !existing) {
    return NextResponse.json(
      { error: 'Could not verify profile permissions' },
      { status: 400 }
    );
  }

  const { data, error } = await db
    .from('profiles')
    .update({
      display_name: p.display_name,
      headline: p.headline,
      bio: p.bio,
      country: p.country,
      avatar_url: p.avatar_url || null,
      portfolio_url: p.portfolio_url || null,
      skills: p.skills || [],
      guidance_topics: p.guidance_topics || [],
      is_public: existing.role === 'mentor' && p.is_public,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)
    .select(
      'id,display_name,headline,bio,country,avatar_url,portfolio_url,skills,guidance_topics,role,is_public'
    )
    .single();

  if (error) {
    console.error('profiles POST', error);
    return NextResponse.json(
      { error: 'Could not save profile' },
      { status: 400 }
    );
  }

  return NextResponse.json({ data });
}
