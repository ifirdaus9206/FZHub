import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function HubHomePage({
  searchParams,
}: {
  searchParams: Promise<{ pay_err?: string; pay_status?: string }>;
}) {
  const params = await searchParams;

  const [{ data: projects }, { data: profiles }] = await Promise.all([
    db.from('projects').select('id, slug, name, url').eq('status', 'active').order('created_at'),
    db.from('project_profiles').select('project_id, verified_facts'),
  ]);

  const playUrlMap: Record<string, string | null> = {};
  for (const pr of profiles ?? []) {
    const u = (pr.verified_facts as any)?.play_store_url ?? null;
    if (pr.project_id && u) playUrlMap[pr.project_id] = u;
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        padding: '28px 16px 48px',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: 460 }}>
        {/* Header Logo Bersama FZ */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src="/logo-fz.jpg"
            alt="Bersama FZ"
            width={88}
            height={88}
            style={{
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #facc15',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            }}
          />
          <h1 style={{ margin: '12px 0 4px', fontSize: 24 }}>BERSAMA FZ</h1>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: 13 }}>
            Inovasi · Kreativiti · Kejayaan — Pautan Rasmi &amp; Pusat Pembayaran
          </p>
        </div>

        {params?.pay_err && (
          <div style={{ padding: 12, borderRadius: 10, background: '#7f1d1d', border: '1px solid #f87171', fontSize: 13, marginBottom: 16 }}>
            {params.pay_err}
          </div>
        )}
        {params?.pay_status === 'success' && (
          <div style={{ padding: 12, borderRadius: 10, background: '#14532d', border: '1px solid #4ade80', fontSize: 13, marginBottom: 16 }}>
            Terima kasih! Pembayaran anda telah diterima.
          </div>
        )}

        {/* Senarai Aplikasi Aktif */}
        <section style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
          {projects?.length ? (
            projects.map((p: any) => {
              const playUrl = playUrlMap[p.id];
              const isPlay = Boolean(playUrl || String(p.url).includes('play.google.com'));
              return (
                <div
                  key={p.id}
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: 14,
                    padding: 14,
                    display: 'grid',
                    gap: 10,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{p.name}</div>
                  <a
                    href={`/go/${p.slug}`}
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      padding: '12px 14px',
                      borderRadius: 10,
                      background: '#facc15',
                      color: '#0f172a',
                      fontWeight: 700,
                      textDecoration: 'none',
                      fontSize: 15,
                    }}
                  >
                    {isPlay ? '▶ Muat Turun / Buka Aplikasi' : '🚀 Buka Aplikasi Sekarang'}
                  </a>
                  {playUrl && playUrl !== p.url && (
                    <a
                      href={playUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: '#000',
                        color: '#4ade80',
                        border: '1px solid rgba(255,255,255,0.28)',
                        fontWeight: 700,
                        textDecoration: 'none',
                        fontSize: 13,
                      }}
                    >
                      ▶ Dapatkan di Google Play Store
                    </a>
                  )}
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', color: '#94a3b8', padding: 16 }}>
              Senarai aplikasi sedang dikemas kini.
            </div>
          )}
        </section>

        {/* Pusat Pembayaran ToyyibPay (FPX / DuitNow) */}
        <section
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(250,204,21,0.35)',
            borderRadius: 14,
            padding: 16,
          }}
        >
          <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>💳 Pusat Pembayaran Bersama FZ</h2>
          <p style={{ margin: '0 0 14px', fontSize: 12, color: '#cbd5e1' }}>
            Bayaran selamat melalui FPX / Perbankan Dalam Talian (ToyyibPay).
          </p>

          <form action="/api/checkout" method="POST" style={{ display: 'grid', gap: 10 }}>
            <select
              name="plan"
              required
              style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: 14 }}
            >
              <option value="starter:39">Pelan Starter — RM 39 / bulan</option>
              <option value="pro:99">Pelan Pro — RM 99 / bulan</option>
              <option value="agency:249">Pelan Agensi — RM 249 / bulan</option>
            </select>

            <input
              name="name"
              placeholder="Nama penuh anda"
              required
              style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: 14 }}
            />
            <input
              name="email"
              type="email"
              placeholder="Alamat e-mel (untuk resit)"
              required
              style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: 14 }}
            />
            <input
              name="phone"
              type="tel"
              placeholder="No. telefon (cth: 0123456789)"
              required
              style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: 14 }}
            />
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 10,
                border: 0,
                background: '#22c55e',
                color: '#052e16',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              Teruskan ke Pembayaran FPX
            </button>
          </form>
        </section>

        <footer style={{ textAlign: 'center', marginTop: 28, color: '#64748b', fontSize: 12 }}>
          © {new Date().getFullYear()} Bersama FZ · Pautan Rasmi
        </footer>
      </div>
    </main>
  );
}
