import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Internships for Students',
  description:
    'Explore internship opportunities for school and university students in India and around the world.',
  alternates: {
    canonical: '/internships',
  },
};

export default function InternshipsPage() {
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
        Internships for Students
      </h1>

      <p style={{ fontSize: '19px', lineHeight: 1.7 }}>
        Explore internship opportunities for school and
        university students in India and internationally.
        Discover programs that can help you gain practical
        experience and explore your interests.
      </p>

      <h2>Explore internship opportunities</h2>

      <p style={{ lineHeight: 1.7 }}>
        AventIQ brings educational opportunities together
        so students can explore programs that match their
        interests and education level.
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
