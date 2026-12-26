import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://fzhab.online'),
  title: 'Bersama FZ (fzhab.online) — Pusat Rasmi Pelbagai Aplikasi AI, Utiliti & Langganan',
  description:
    'Portal rasmi kumpulan Bersama FZ di https://fzhab.online. Dapatkan pelbagai aplikasi pintar percuma dan pelan langganan untuk rutin harian, produktiviti, perniagaan, kreativiti dan banyak lagi di satu tempat.',
  keywords: [
    'fzhab.online',
    'www.fzhab.online',
    'Bersama FZ',
    'fzhab',
    'aplikasi AI Malaysia',
    'aplikasi percuma Malaysia',
    'portal rasmi Bersama FZ',
    'langganan aplikasi',
  ],
  alternates: {
    canonical: 'https://fzhab.online',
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
    locale: 'ms_MY',
    url: 'https://fzhab.online',
    siteName: 'Bersama FZ · fzhab.online',
    title: 'Bersama FZ (fzhab.online) — Pusat Rasmi Pelbagai Aplikasi AI & Langganan',
    description:
      'Dapatkan pelbagai aplikasi pintar percuma dan pelan langganan rasmi kumpulan Bersama FZ di https://fzhab.online.',
    images: [
      {
        url: '/icon-512.png',
        width: 512,
        height: 512,
        alt: 'Logo Rasmi Bersama FZ — fzhab.online',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bersama FZ (fzhab.online) — Pusat Pelbagai Aplikasi AI & Utiliti',
    description: 'Dapatkan pelbagai aplikasi percuma dan langganan rasmi Bersama FZ di https://fzhab.online.',
    images: ['/icon-512.png'],
  },
  manifest: '/manifest.json?v=9',
  icons: {
    icon: [
      { url: '/icon-192.png?v=9', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png?v=9', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico?v=9', sizes: '64x64', type: 'image/x-icon' },
    ],
    shortcut: ['/icon-192.png?v=9'],
    apple: [{ url: '/apple-touch-icon.png?v=9', sizes: '180x180', type: 'image/png' }],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Bersama FZ',
      alternateName: ['fzhab.online', 'Bersama FZ Hub'],
      url: 'https://fzhab.online',
      logo: {
        '@type': 'ImageObject',
        url: 'https://fzhab.online/icon-512.png',
        width: 512,
        height: 512,
      },
      description:
        'Portal rasmi kumpulan Bersama FZ di https://fzhab.online yang menghimpunkan pelbagai aplikasi pintar percuma, utiliti harian, serta pusat langganan rasmi.',
    },
    {
      '@type': 'WebSite',
      name: 'Bersama FZ',
      alternateName: 'fzhab.online',
      url: 'https://fzhab.online',
      inLanguage: 'ms-MY',
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <head>
        <link rel="icon" href="/icon-192.png?v=9" type="image/png" sizes="192x192" />
        <link rel="icon" href="/icon-512.png?v=9" type="image/png" sizes="512x512" />
        <link rel="shortcut icon" href="/icon-192.png?v=9" type="image/png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', background: '#0f172a', color: '#fff' }}>
        {children}
      </body>
    </html>
  );
}
