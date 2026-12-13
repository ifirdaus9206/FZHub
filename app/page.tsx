import { db } from '@/lib/supabase';
import { verifyAndUnlockBill } from '@/lib/verifyToyyibpay';

export const dynamic = 'force-dynamic';

const ACCENT_COLORS = [
  '#facc15',
  '#38bdf8',
  '#4ade80',
  '#f472b6',
  '#a78bfa',
  '#fb923c',
  '#2dd4bf',
  '#f87171',
];

function shortDesc(raw: string | null | undefined, name: string): string {
  if (!raw) return `Aplikasi pintar ${name} oleh Bersama FZ untuk mudahkan urusan harian anda.`;
  const clean = raw
    .replace(/[#*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  // Ambil 1-2 ayat pertama yang ringkas dan mudah difahami pelanggan
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const picked = sentences.slice(0, 2).join(' ');
  return picked.length > 165 ? `${picked.slice(0, 162)}...` : picked;
}

function appInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export default async function HubHomePage({
  searchParams,
}: {
  searchParams: Promise<{ pay_err?: string; status_id?: string; billcode?: string }>;
}) {
  const params = await searchParams;
  let unlockedPlan: string | null = null;
  if (params?.status_id === '1' && params?.billcode) {
    const v = await verifyAndUnlockBill(params.billcode);
    if (v.verifiedPaid && v.planId) unlockedPlan = v.planId;
  }

  const [{ data: projects }, { data: profiles }] = await Promise.all([
    db.from('projects').select('id, slug, name, url').eq('status', 'active').order('created_at'),
    db.from('project_profiles').select('project_id, raw_profile, verified_facts'),
  ]);

  type Tier = { name: string; price_myr: number; cycle: string };
  const profileMap: Record<
    string,
    { desc: string; playUrl: string | null; priceMyr: number; priceCycle: string; tiers: Tier[] }
  > = {};
  for (const pr of profiles ?? []) {
    if (!pr.project_id) continue;
    const vf = (pr.verified_facts as any) ?? {};
    const tiers: Tier[] = Array.isArray(vf?.pricing_tiers)
      ? vf.pricing_tiers
          .filter((t: any) => t?.name)
          .map((t: any) => ({
            name: String(t.name),
            price_myr: Number(t.price_myr ?? 0) || 0,
            cycle: String(t.cycle ?? 'once'),
          }))
      : [];
    profileMap[pr.project_id] = {
      desc: vf?.storyboard?.deep_summary || pr.raw_profile || '',
      playUrl: vf?.play_store_url ?? null,
      priceMyr: Number(vf?.price_myr ?? 0) || 0,
      priceCycle: String(vf?.price_cycle ?? 'once'),
      tiers,
    };
  }

  const checkoutOptions: Array<{ value: string; label: string }> = [];
  for (const p of projects ?? []) {
    const info = profileMap[p.id];
    if (info?.tiers?.length) {
      info.tiers.forEach((t, idx) => {
        if (t.price_myr > 0) {
          checkoutOptions.push({
            value: `tier:${p.id}:${idx}`,
            label: `${p.name} · ${t.name} — RM ${t.price_myr} (${cycleText(t.cycle)})`,
          });
        }
      });
    } else if ((info?.priceMyr ?? 0) > 0) {
      checkoutOptions.push({
        value: `project:${p.id}`,
        label: `${p.name} — RM ${info.priceMyr} (${cycleText(info.priceCycle)})`,
      });
    }
  }

  function cycleText(cycle: string): string {
    if (cycle === 'monthly') return '/ bulan';
    if (cycle === 'yearly') return '/ tahun';
    return 'Seumur Hidup';
  }

  const totalApps = projects?.length ?? 0;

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
      <div style={{ width: '100%', maxWidth: 540 }}>
        {/* Header Logo Rasmi Bersama FZ (fzhab.online) */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src="/logo-fz.jpg?v=2"
            alt="Logo Rasmi Bersama FZ"
            width={104}
            height={104}
            style={{
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #facc15',
              boxShadow: '0 10px 28px rgba(250,204,21,0.28)',
            }}
          />
          <h1 style={{ margin: '12px 0 4px', fontSize: 24 }}>Bersama FZ · fzhab.online</h1>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: 13 }}>
            Pilih aplikasi di bawah — setiap kad menerangkan fungsi aplikasi sebelum anda masuk
          </p>
          <div
            style={{
              display: 'inline-block',
              marginTop: 10,
              padding: '4px 12px',
              borderRadius: 999,
              background: 'rgba(250,204,21,0.16)',
              color: '#facc15',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {totalApps} Aplikasi Aktif Tersedia
          </div>
        </div>

        {params?.pay_err && (
          <div style={{ padding: 12, borderRadius: 10, background: '#7f1d1d', border: '1px solid #f87171', fontSize: 13, marginBottom: 16 }}>
            {params.pay_err}
          </div>
        )}
        {params?.status_id === '1' && (
          <div style={{ padding: 12, borderRadius: 10, background: '#14532d', border: '1px solid #4ade80', fontSize: 13, marginBottom: 16 }}>
            ✅ Terima kasih! Pembayaran FPX anda telah berjaya diterima
            {unlockedPlan ? ` — pelan ${unlockedPlan.toUpperCase()} telah diaktifkan secara automatik. Sila log masuk di aplikasi menggunakan e-mel yang sama!` : '.'}
          </div>
        )}
        {params?.status_id === '2' && (
          <div style={{ padding: 12, borderRadius: 10, background: '#713f12', border: '1px solid #facc15', fontSize: 13, marginBottom: 16 }}>
            ⏳ Pembayaran anda sedang diproses (Pending). Sila semak e-mel resit sebentar lagi.
          </div>
        )}
        {params?.status_id === '3' && (
          <div style={{ padding: 12, borderRadius: 10, background: '#7f1d1d', border: '1px solid #f87171', fontSize: 13, marginBottom: 16 }}>
            ❌ Pembayaran dibatalkan atau gagal. Tiada caj dikenakan — anda boleh cuba semula bila-bila masa.
          </div>
        )}

        {/* Senarai Aplikasi (Sedia untuk 10+ Pautan dengan Logo & Penerangan Fungsi) */}
        <section style={{ display: 'grid', gap: 12, marginBottom: 26 }}>
          {projects?.length ? (
            projects.map((p: any, idx: number) => {
              const info = profileMap[p.id];
              const playUrl = info?.playUrl ?? null;
              const isPlay = Boolean(playUrl || String(p.url).includes('play.google.com'));
              const accent = ACCENT_COLORS[idx % ACCENT_COLORS.length];
              const desc = shortDesc(info?.desc, p.name);

              return (
                <div
                  key={p.id}
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 14,
                    padding: 14,
                    display: 'grid',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    {/* Logo / Ikon Aplikasi */}
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 12,
                        background: accent,
                        color: '#0f172a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 18,
                        flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                      }}
                    >
                      {appInitials(p.name)}
                    </div>

                    {/* Nama + Penerangan Jelas "Untuk Apa App Ini" */}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <b style={{ fontSize: 16, color: '#ffffff' }}>{p.name}</b>
                        <span
                          style={{
                            fontSize: 10,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: 'rgba(255,255,255,0.12)',
                            color: '#e2e8f0',
                            fontWeight: 600,
                          }}
                        >
                          {isPlay ? 'Google Play' : 'Aplikasi Web'}
                        </span>
                        {info?.tiers?.length ? (
                          info.tiers.map((t, ti) => (
                            <span
                              key={ti}
                              style={{
                                fontSize: 10,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: t.price_myr > 0 ? 'rgba(34,197,94,0.22)' : 'rgba(56,189,248,0.18)',
                                color: t.price_myr > 0 ? '#4ade80' : '#7dd3fc',
                                fontWeight: 700,
                              }}
                            >
                              {t.name}: {t.price_myr > 0 ? `RM${t.price_myr}` : 'Percuma'}
                            </span>
                          ))
                        ) : (
                          <span
                            style={{
                              fontSize: 10,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: (info?.priceMyr ?? 0) > 0 ? 'rgba(34,197,94,0.22)' : 'rgba(56,189,248,0.18)',
                              color: (info?.priceMyr ?? 0) > 0 ? '#4ade80' : '#7dd3fc',
                              fontWeight: 700,
                            }}
                          >
                            {(info?.priceMyr ?? 0) > 0
                              ? `RM ${info.priceMyr} · ${cycleText(info.priceCycle)}`
                              : 'Percuma'}
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '5px 0 0', fontSize: 13, color: '#cbd5e1', lineHeight: 1.45 }}>
                        {desc}
                      </p>
                    </div>
                  </div>

                  {/* Butang Terus Masuk */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <a
                      href={`/go/${p.slug}`}
                      style={{
                        flex: 1,
                        minWidth: 160,
                        textAlign: 'center',
                        padding: '11px 14px',
                        borderRadius: 10,
                        background: '#facc15',
                        color: '#0f172a',
                        fontWeight: 700,
                        textDecoration: 'none',
                        fontSize: 14,
                      }}
                    >
                      {isPlay ? '▶ Buka / Muat Turun' : '🚀 Buka Aplikasi Sekarang'}
                    </a>
                    {playUrl && playUrl !== p.url && (
                      <a
                        href={playUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          flex: 1,
                          minWidth: 150,
                          textAlign: 'center',
                          padding: '11px 14px',
                          borderRadius: 10,
                          background: '#000',
                          color: '#4ade80',
                          border: '1px solid rgba(255,255,255,0.28)',
                          fontWeight: 700,
                          textDecoration: 'none',
                          fontSize: 13,
                        }}
                      >
                        ▶ Google Play Store
                      </a>
                    )}
                  </div>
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
          id="bayar"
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
              {checkoutOptions.length > 0 ? (
                checkoutOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))
              ) : (
                <>
                  <option value="starter:39">Pelan Starter — RM 39 / bulan</option>
                  <option value="pro:99">Pelan Pro — RM 99 / bulan</option>
                  <option value="agency:249">Pelan Agensi — RM 249 / bulan</option>
                </>
              )}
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

        {/* Panduan Ringkas Pelanggan: Cara Langgan & Pasang Aplikasi di Google Chrome / Telefon */}
        <section
          id="panduan"
          style={{
            marginTop: 22,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(56,189,248,0.3)',
            borderRadius: 14,
            padding: 16,
            display: 'grid',
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 16, color: '#facc15' }}>
              📱 Cara Langgan &amp; Pasang Aplikasi ke Telefon (3 Langkah Mudah)
            </h2>
            <p style={{ margin: 0, fontSize: 12, color: '#cbd5e1' }}>
              Semua aplikasi Bersama FZ diuruskan di satu tempat (<b>fzhab.online</b>) — tiada muat turun berat diperlukan.
            </p>
          </div>

          <div style={{ display: 'grid', gap: 10, fontSize: 13, lineHeight: 1.5, color: '#e2e8f0' }}>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(15,23,42,0.55)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <b style={{ color: '#4ade80' }}>1. Pilih Pelan &amp; Bayar FPX</b>
              <div style={{ marginTop: 3, color: '#cbd5e1', fontSize: 12 }}>
                Pilih aplikasi dan pelan di kotak pembayaran atas, masukkan <b>e-mel aktif anda</b>, kemudian lengkapkan bayaran FPX (Maybank2U, CIMB, Bank Islam, BSN &amp; semua bank Malaysia).
              </div>
            </div>

            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(15,23,42,0.55)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <b style={{ color: '#38bdf8' }}>2. Log Masuk Guna E-mel Yang Sama (Terbuka Automatik)</b>
              <div style={{ marginTop: 3, color: '#cbd5e1', fontSize: 12 }}>
                Tekan butang <b>🚀 Buka Aplikasi Sekarang</b> pada kad aplikasi pilihan anda di atas, lalu log masuk (atau daftar) menggunakan <b>e-mel yang sama</b> seperti masa bayar — pelan anda akan <b>terbuka secara automatik</b> tanpa perlu kod manual!
              </div>
            </div>

            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(15,23,42,0.55)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <b style={{ color: '#facc15' }}>3. Pasang Ikon Aplikasi di Skrin Utama Telefon (Google Chrome / Safari)</b>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: '#cbd5e1', fontSize: 12, display: 'grid', gap: 4 }}>
                <li>
                  <b>Android (Google Chrome):</b> Buka aplikasi → tekan ikon <b>3 titik (⋮)</b> di penjuru kanan atas → pilih <b>Pasang aplikasi / Tambah ke skrin utama</b> → tekan <b>Pasang</b>.
                </li>
                <li>
                  <b>iPhone (Safari):</b> Buka aplikasi → tekan ikon <b>Kongsi (⬆️)</b> di bahagian bawah → pilih <b>Tambah ke Skrin Utama (Add to Home Screen)</b> → tekan <b>Tambah</b>.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <footer style={{ textAlign: 'center', marginTop: 28, color: '#64748b', fontSize: 12 }}>
          © {new Date().getFullYear()} Bersama FZ · FZHub
        </footer>
      </div>
    </main>
  );
}
