import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://fzhab.online/sitemap.xml',
    host: 'https://fzhab.online',
  };
}
