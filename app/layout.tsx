import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.aventiq.online'),

  title: {
    default:
      'AventIQ | Scholarships, Internships & Student Opportunities',
    template: '%s | AventIQ',
  },

  description:
    'Discover scholarships, internships, competitions, hackathons, research programs and student opportunities in India and around the world with AventIQ.',

  applicationName: 'AventIQ',

  keywords: [
    'AventIQ',
    'student opportunities',
    'scholarships for students in India',
    'internships for students',
    'opportunities for class 11 students',
    'opportunities for class 12 students',
    'competitions for school students',
    'hackathons for students',
    'research opportunities for students',
    'international student opportunities',
    'summer programs for students',
    'fellowships for students',
    'online student competitions',
    'career opportunities for students',
  ],

  alternates: {
    canonical: '/',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.aventiq.online/',
    siteName: 'AventIQ',
    title:
      'AventIQ | Discover Your Next Opportunity',
    description:
      'Explore scholarships, internships, competitions, hackathons and more with AventIQ.',
  },

  twitter: {
    card: 'summary',
    title:
      'AventIQ | Discover Your Next Opportunity',
    description:
      'Find scholarships, internships, competitions and student programs in one place.',
  },

  category: 'education',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
