export const metadata = {
  title: 'Bersama FZ — Pautan Rasmi & Pembayaran',
  description: 'Akses terus semua aplikasi dan pembayaran rasmi Bersama FZ.',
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
