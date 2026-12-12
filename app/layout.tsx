import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://fzhab.online'),
  title: 'FZHub (fzhab.online) — Bersama FZ · Aplikasi & Pembayaran Rasmi',
  description:
    'Portal rasmi Bersama FZ (fzhab.online). Akses semua aplikasi AI, projek digital, dan pusat pembayaran rasmi Bersama FZ di satu tempat.',
  keywords: [
    'fzhab',
    'fzhab.online',
    'www.fzhab.online',
    'FZHub',
    'Bersama FZ',
    'aplikasi Bersama FZ',
    'AI Malaysia',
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
    title: 'FZHub (fzhab.online) — Bersama FZ · Aplikasi & Pembayaran Rasmi',
    description:
      'Akses semua aplikasi dan pembayaran rasmi Bersama FZ di https://fzhab.online.',
    images: [
      {
        url: '/hero-banner.webp',
        width: 1024,
        height: 1024,
        alt: 'Bersama FZ — fzhab.online',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FZHub (fzhab.online) — Bersama FZ',
    description: 'Akses semua aplikasi dan pembayaran rasmi Bersama FZ di fzhab.online.',
    images: ['/hero-banner.webp'],
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '64x64' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', background: '#0f172a', color: '#fff' }}>
        {children}
      </body>
    </html>
  );
}
