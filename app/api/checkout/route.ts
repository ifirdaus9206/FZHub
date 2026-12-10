import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_PLANS: Record<string, { label: string; amountSen: number }> = {
  'starter:39': { label: 'Bersama FZ Starter', amountSen: 3900 },
  'pro:99': { label: 'Bersama FZ Pro', amountSen: 9900 },
  'agency:249': { label: 'Bersama FZ Agensi', amountSen: 24900 },
};

export async function POST(req: NextRequest) {
  const secretKey = process.env.TOYYIBPAY_SECRET_KEY;
  const categoryCode = process.env.TOYYIBPAY_CATEGORY_CODE;
  const apiBase = (process.env.TOYYIBPAY_API_BASE || 'https://toyyibpay.com').replace(/\/$/, '');

  if (!secretKey || !categoryCode) {
    return NextResponse.redirect(
      new URL('/?pay_err=Sistem+pembayaran+ToyyibPay+sedang+diaktifkan.+Sila+cuba+sebentar+lagi.', req.url),
      303
    );
  }

  const fd = await req.formData();
  const planKey = String(fd.get('plan') || '');
  const plan = ALLOWED_PLANS[planKey];
  if (!plan) {
    return NextResponse.redirect(new URL('/?pay_err=Pelan+tidak+sah.', req.url), 303);
  }

  const name = String(fd.get('name') || '').trim().slice(0, 80);
  const email = String(fd.get('email') || '').trim().slice(0, 100);
  const phone = String(fd.get('phone') || '').replace(/[^0-9+]/g, '').slice(0, 20);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL('/', req.url).origin).replace(/\/$/, '');

  try {
    const body = new URLSearchParams({
      userSecretKey: secretKey,
      categoryCode,
      billName: plan.label.slice(0, 30),
      billDescription: `Langganan ${plan.label}`,
      billPriceSetting: '1',
      billPayorInfo: '1',
      billAmount: String(plan.amountSen),
      billReturnUrl: `${siteUrl}/?pay_status=success`,
      billCallbackUrl: `${siteUrl}/api/checkout`,
      billTo: name,
      billEmail: email,
      billPhone: phone,
    });

    const res = await fetch(`${apiBase}/index.php/api/createBill`, {
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
      body,
    });
    const json: any = await res.json().catch(() => null);
    const billCode = Array.isArray(json) ? json[0]?.BillCode : json?.BillCode;

    if (!billCode) {
      return NextResponse.redirect(
        new URL('/?pay_err=Gagal+mencipta+bil+ToyyibPay.+Sila+semak+maklumat+anda.', req.url),
        303
      );
    }

    return NextResponse.redirect(`${apiBase}/${billCode}`, 303);
  } catch {
    return NextResponse.redirect(
      new URL('/?pay_err=Gangguan+sambungan+ke+ToyyibPay.+Sila+cuba+semula.', req.url),
      303
    );
  }
}
