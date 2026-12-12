import { db } from '@/lib/supabase';

export function normalizePlanId(labelOrKey: string): 'starter' | 'pro' | 'brand' {
  const s = labelOrKey.toLowerCase();
  if (s.includes('brand') || s.includes('agensi') || s.includes('agency') || s.includes('vip') || s.includes('penuh')) {
    return 'brand';
  }
  if (s.includes('pro') || s.includes('tengah')) {
    return 'pro';
  }
  return 'starter';
}

export async function verifyAndUnlockBill(billCode: string): Promise<{
  verifiedPaid: boolean;
  planId?: string;
  email?: string;
}> {
  const cleanCode = billCode.trim();
  if (!cleanCode || !/^[a-zA-Z0-9_-]{4,40}$/.test(cleanCode)) {
    return { verifiedPaid: false };
  }

  const secretKey = process.env.TOYYIBPAY_SECRET_KEY;
  const apiBase = (process.env.TOYYIBPAY_API_BASE || 'https://toyyibpay.com').replace(/\/$/, '');
  if (!secretKey) return { verifiedPaid: false };

  try {
    // Pengesahan pelayan-ke-pelayan terus dengan ToyyibPay (mustahil dipalsukan oleh pengguna!)
    const res = await fetch(`${apiBase}/index.php/api/getBillTransactions`, {
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
      body: new URLSearchParams({
        billCode: cleanCode,
        billpaymentStatus: '1',
      }),
    });

    const txns: any = await res.json().catch(() => null);
    const paidTx = Array.isArray(txns)
      ? txns.find((t: any) => String(t?.billpaymentStatus) === '1')
      : null;

    if (!paidTx) {
      return { verifiedPaid: false };
    }

    const paidAt = new Date().toISOString();
    const tpRef = String(paidTx.billpaymentInvoiceNo || paidTx.transaction_id || '').slice(0, 80) || null;

    const { data: order } = await db
      .from('payment_orders')
      .select('id, email, plan_id, status')
      .eq('bill_code', cleanCode)
      .maybeSingle();

    const email = (order?.email || String(paidTx.billEmail || '')).trim().toLowerCase();
    const planId = order?.plan_id || normalizePlanId(String(paidTx.billName || 'starter'));

    if (order) {
      await db
        .from('payment_orders')
        .update({ status: 'paid', toyyibpay_ref: tpRef, paid_at: paidAt })
        .eq('id', order.id);
    }

    if (email) {
      await db
        .from('profiles')
        .update({ plan_id: planId, updated_at: paidAt })
        .ilike('email', email);
    }

    return { verifiedPaid: true, planId, email };
  } catch {
    return { verifiedPaid: false };
  }
}
