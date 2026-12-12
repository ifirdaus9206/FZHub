import { NextRequest, NextResponse } from 'next/server';
import { verifyAndUnlockBill } from '@/lib/verifyToyyibpay';

export async function POST(req: NextRequest) {
  try {
    const ct = req.headers.get('content-type') || '';
    let billcode = '';

    if (ct.includes('application/json')) {
      const json: any = await req.json().catch(() => ({}));
      billcode = String(json?.billcode || json?.billCode || '');
    } else {
      const fd = await req.formData().catch(() => null);
      billcode = String(fd?.get('billcode') || fd?.get('billCode') || '');
    }

    if (!billcode) {
      return NextResponse.json({ ok: false, error: 'Missing billcode' }, { status: 400 });
    }

    const result = await verifyAndUnlockBill(billcode);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
