import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Scholarships for Students in India',
  description:
    'Discover scholarship opportunities for school and university students in India and around the world. Explore eligibility, deadlines and official application links.',
  alternates: {
    canonical: '/scholarships',
  },
};

export default function ScholarshipsPage() {
  return (
    <main
      style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '60px 24px',
        fontFamily: 'inherit',
      }}
    >
      <Link
        href="/"
        style={{ textDecoration: 'none' }}
      >
        ← Back to AventIQ
      </Link>

      <h1 style={{ marginTop: '48px', fontSize: '42px' }}>
        Scholarships for Students
      </h1>

      <p style={{ fontSize: '19px', lineHeight: 1.7 }}>
        Discover scholarship opportunities for school and
        university students in India and internationally.
        Explore educational programs, funding opportunities,
        eligibility requirements and application deadlines.
      </p>

      <h2>Explore scholarship opportunities</h2>

      <p style={{ lineHeight: 1.7 }}>
        AventIQ brings student opportunities together in one
        place so you can explore programs that match your
        education level and interests.
      </p>

      <Link
        href="/#discover"
        style={{
          display: 'inline-block',
          marginTop: '24px',
          padding: '14px 24px',
          background: '#111827',
          color: '#ffffff',
          borderRadius: '12px',
          textDecoration: 'none',
        }}
      >
        Explore opportunities
      </Link>
    </main>
  );
}
