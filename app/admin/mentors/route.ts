
import { NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/guards';

export async function GET() {
  const { db, response } = await requireStaff();

  if (response) return response;

  const { data, error } = await db
    .from('mentor_profiles')
    .select(
      'id,user_id,display_name,headline,bio,expertise,status,identity_verified,safeguarding_verified,created_at'
    )
    .eq('status', 'pending_review')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Admin mentors GET:', error);
    return NextResponse.json(
      { error: 'Could not load mentor applications.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: data || [] });
}
