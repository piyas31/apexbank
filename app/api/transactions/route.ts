import { NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function GET() {
  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    let txs;
    if (user.role === 'admin') {
      // Admin sees ALL transactions in system
      txs = await DBService.getTransactions();
    } else {
      // Regular user sees only their transactions
      txs = await DBService.getTransactions(user.id);
    }
    return NextResponse.json({ transactions: txs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
