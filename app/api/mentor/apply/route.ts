
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth/guards';

const applicationSchema = z.object({
  headline: z.string().trim().min(5).max(140),
  bio: z.string().trim().min(30).max(2000),
  skills: z.array(z.string().trim().min(1).max(40)).min(1).max(20),
  guidance_topics: z.array(z.string().trim().min(1).max(80)).min(1).max(20),
  country: z.string().trim().min(2).max(80)
});

export async function POST(req: NextRequest) {
  const { db, user, response } = await requireUser();

  if (response || !user) return response!;

  const parsed = applicationSchema.safeParse(
    await req.json().catch(() => null)
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid mentor application', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const p = parsed.data;

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('id, role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ error: 'Profile lookup failed' }, { status: 500 });
  }

  if (!profile || profile.role !== 'student') {
    return NextResponse.json(
      { error: 'Only eligible student accounts can apply' },
      { status: 403 }
    );
  }

  const { error } = await db
    .from('mentor_profiles')
    .upsert({
      user_id: user.id,
      display_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Applicant',
      headline: p.headline,
      bio: p.bio,
      expertise: p.skills,
      languages: [],
      status: 'pending_review',
      identity_verified: false,
      safeguarding_verified: false
    }, { onConflict: 'user_id' });

  if (error) {
    console.error('Mentor application:', error);
    return NextResponse.json(
      { error: 'Could not submit application' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Application submitted for review.'
  });
}
