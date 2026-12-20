
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  try {
    const db = await createSupabaseServerClient();

    // Require a signed-in user.
    const {
      data: { user },
      error: authError
    } = await db.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const page = Math.max(
      1,
      Number(req.nextUrl.searchParams.get('page') || 1)
    );

    const limit = Math.min(
      40,
      Math.max(
        1,
        Number(req.nextUrl.searchParams.get('limit') || 20)
      )
    );

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // Only list mentors who have passed both verification checks.
    const { data, error, count } = await db
      .from('mentor_profiles')
      .select(
        'id, display_name, headline, bio, expertise, languages, status, identity_verified, safeguarding_verified',
        { count: 'exact' }
      )
      .eq('status', 'approved')
      .eq('identity_verified', true)
      .eq('safeguarding_verified', true)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Mentor listing error:', error);

      return NextResponse.json(
        { error: 'Could not load mentors.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      data: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        has_more: (count || 0) > to + 1
      }
    });
  } catch (error) {
    console.error('Mentor API error:', error);

    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
