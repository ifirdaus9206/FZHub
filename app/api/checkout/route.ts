import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { normalizePlanId } from '@/lib/verifyToyyibpay';

const ALLOWED_PLANS: Record<string, { label: string; amountSen: number; planId: string; projectId?: string | null }> = {
  'starter:39': { label: 'Bersama FZ Starter', amountSen: 3900, planId: 'starter' },
  'pro:99': { label: 'Bersama FZ Pro', amountSen: 9900, planId: 'pro' },
  'agency:249': { label: 'Bersama FZ Brand', amountSen: 24900, planId: 'brand' },
};

async function resolvePlan(
  planKey: string
): Promise<{ label: string; amountSen: number; planId: string; projectId?: string | null } | null> {
  if (ALLOWED_PLANS[planKey]) return ALLOWED_PLANS[planKey];

  if (planKey.startsWith('tier:')) {
    const parts = planKey.split(':');
    const projectId = parts[1]?.trim();
    const tierIdx = Number(parts[2]);
    if (!projectId || !Number.isInteger(tierIdx) || tierIdx < 0 || tierIdx > 3) return null;

    const [{ data: proj }, { data: prof }] = await Promise.all([
      db.from('projects').select('name').eq('id', projectId).eq('status', 'active').maybeSingle(),
      db.from('project_profiles').select('verified_facts').eq('project_id', projectId).maybeSingle(),
    ]);
    const tiers = (prof?.verified_facts as any)?.pricing_tiers;
    const tier = Array.isArray(tiers) ? tiers[tierIdx] : null;
    const priceMyr = Number(tier?.price_myr ?? 0);
    if (!proj?.name || !tier?.name || !Number.isFinite(priceMyr) || priceMyr < 1) return null;

    return {
      label: `${proj.name} ${tier.name}`.slice(0, 30),
      amountSen: Math.round(priceMyr * 100),
      planId: normalizePlanId(String(tier.name)),
      projectId,
    };
  }

  if (planKey.startsWith('project:')) {
    const projectId = planKey.slice('project:'.length).trim();
    if (!projectId) return null;

    const [{ data: proj }, { data: prof }] = await Promise.all([
      db.from('projects').select('name').eq('id', projectId).eq('status', 'active').maybeSingle(),
      db.from('project_profiles').select('verified_facts').eq('project_id', projectId).maybeSingle(),
    ]);

    const priceMyr = Number((prof?.verified_facts as any)?.price_myr ?? 0);
    if (!proj?.name || !Number.isFinite(priceMyr) || priceMyr < 1) return null;

    return {
      label: String(proj.name).slice(0, 30),
      amountSen: Math.round(priceMyr * 100),
      planId: normalizePlanId(String(proj.name)),
      projectId,
    };
  }

  return null;
}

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
  const plan = await resolvePlan(planKey);
  if (!plan) {
    return NextResponse.redirect(new URL('/?pay_err=Pelan+tidak+sah.', req.url), 303);
  }

  const name = String(fd.get('name') || '').trim().slice(0, 80);
  const email = String(fd.get('email') || '').trim().slice(0, 100);
  const phone = String(fd.get('phone') || '').replace(/[^0-9+]/g, '').slice(0, 20);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL('/', req.url).origin).replace(/\/$/, '');

  try {
    const orderRef = `FZ-${Date.now()}`;
    const body = new URLSearchParams({
      userSecretKey: secretKey,
      categoryCode,
      billName: plan.label.slice(0, 30),
      billDescription: `Langganan ${plan.label}`,
      billPriceSetting: '1',
      billPayorInfo: '1',
      billAmount: String(plan.amountSen),
      billReturnUrl: `${siteUrl}/`,
      billCallbackUrl: `${siteUrl}/api/toyyibpay-callback`,
      billExternalReferenceNo: orderRef,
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

    // Rekod pesanan pending supaya callback ToyyibPay boleh terus buka plan_id di Supabase profiles
    await db
      .from('payment_orders')
      .insert({
        bill_code: String(billCode),
        order_ref: orderRef,
        email: email.toLowerCase(),
        customer_name: name,
        phone,
        project_id: plan.projectId ?? null,
        plan_id: plan.planId,
        plan_label: plan.label,
        amount_sen: plan.amountSen,
        status: 'pending',
      })
      .then(() => {}, () => {});

    return NextResponse.redirect(`${apiBase}/${billCode}`, 303);
  } catch {
    return NextResponse.redirect(
      new URL('/?pay_err=Gangguan+sambungan+ke+ToyyibPay.+Sila+cuba+semula.', req.url),
      303
    );
  }
}
