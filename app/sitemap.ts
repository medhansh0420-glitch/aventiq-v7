import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://www.aventiq.online/',
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: 'https://www.aventiq.online/scholarships',
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: 'https://www.aventiq.online/internships',
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];
}
