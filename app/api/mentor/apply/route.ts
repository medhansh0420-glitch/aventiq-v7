
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth/guards';

const applicationSchema = z.object({
  headline: z.string().trim().min(5).max(140),
  bio: z.string().trim().min(30).max(2000),
  skills: z.array(z.string().trim().min(1).max(40)).min(1).max(20),
  guidance_topics: z
    .array(z.string().trim().min(1).max(80))
    .min(1)
    .max(20),
  country: z.string().trim().min(2).max(80)
});

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const { db, user, response } = await requireUser();

    if (response || !user) {
      return response!;
    }

    // 2. Validate request body
    const body = await req.json().catch(() => null);
    const parsed = applicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid mentor application',
          details: parsed.error.flatten()
        },
        { status: 400 }
      );
    }

    const p = parsed.data;

    // 3. Check account eligibility
    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('id, role, adult_verified')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      console.error('Mentor profile lookup:', profileError);

      return NextResponse.json(
        { error: 'Profile lookup failed' },
        { status: 500 }
      );
    }

    if (!profile || profile.role !== 'user') {
      return NextResponse.json(
        { error: 'Only eligible user accounts can apply.' },
        { status: 403 }
      );
    }

    if (profile.adult_verified !== true) {
      return NextResponse.json(
        {
          error:
            'Adult eligibility verification is required before applying.'
        },
        { status: 403 }
      );
    }

    // 4. Check existing application
    const { data: existing, error: existingError } = await db
      .from('mentor_profiles')
      .select('id, status')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingError) {
      console.error('Existing mentor application lookup:', existingError);

      return NextResponse.json(
        { error: 'Could not check existing application.' },
        { status: 500 }
      );
    }

    if (
      existing?.status === 'approved' ||
      existing?.status === 'suspended'
    ) {
      return NextResponse.json(
        {
          error:
            'This mentor account cannot submit another application.'
        },
        { status: 409 }
      );
    }

    if (existing?.status === 'pending_review') {
      return NextResponse.json(
        {
          error: 'Your application is already awaiting review.'
        },
        { status: 409 }
      );
    }

    // 5. Submit application for staff review
    const { error: submitError } = await db
      .from('mentor_profiles')
      .upsert(
        {
          user_id: user.id,
          display_name:
            user.user_metadata?.full_name ||
            user.email?.split('@')[0] ||
            'Applicant',
          headline: p.headline,
          bio: p.bio,
          expertise: p.skills,
          languages: [],
          status: 'pending_review',
          identity_verified: false,
          safeguarding_verified: false
        },
        {
          onConflict: 'user_id'
        }
      );

    if (submitError) {
      console.error('Mentor application submission:', submitError);

      return NextResponse.json(
        { error: 'Could not submit application.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Application submitted for review.'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Mentor application API error:', error);

    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
