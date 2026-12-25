import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://fzhab.online'),
  title: 'Bersama FZ (fzhab.online) — Portal Rasmi Aplikasi AI & Pembayaran',
  description:
    'Portal rasmi Bersama FZ di fzhab.online. Akses semua aplikasi AI Malaysia (SnapStok AI, Affiliate AI) dan pusat pembayaran FPX rasmi Bersama FZ di satu tempat.',
  keywords: [
    'fzhab.online',
    'www.fzhab.online',
    'Bersama FZ',
    'fzhab',
    'SnapStok AI',
    'aplikasi AI Malaysia',
    'portal rasmi Bersama FZ',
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
    title: 'Bersama FZ (fzhab.online) — Portal Rasmi Aplikasi AI & Pembayaran',
    description:
      'Akses semua aplikasi AI dan pembayaran rasmi Bersama FZ di https://fzhab.online.',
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
    title: 'Bersama FZ (fzhab.online) — Portal Rasmi Aplikasi AI',
    description: 'Akses semua aplikasi AI dan pembayaran rasmi Bersama FZ di fzhab.online.',
    images: ['/icon-512.png'],
  },
  manifest: '/manifest.json?v=4',
  icons: {
    icon: [
      { url: '/favicon.ico?v=4', sizes: '64x64', type: 'image/x-icon' },
      { url: '/icon-192.png?v=4', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png?v=4', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico?v=4'],
    apple: [{ url: '/apple-touch-icon.png?v=4', sizes: '180x180', type: 'image/png' }],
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
        'Portal rasmi Bersama FZ di fzhab.online yang menghimpunkan aplikasi AI tempatan Malaysia dan pusat langganan rasmi.',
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
        <link rel="icon" href="/favicon.ico?v=4" sizes="any" />
        <link rel="icon" href="/icon-192.png?v=4" type="image/png" sizes="192x192" />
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
