import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Bill, Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { provider, accountNo, amount } = await req.json();
  const numAmount = parseFloat(amount);

  if (!provider || !accountNo || isNaN(numAmount) || numAmount <= 0) {
    return NextResponse.json({ error: 'Invalid bill details' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Account is frozen.' }, { status: 400 });
    }

    if (user.balance < numAmount) {
      return NextResponse.json({ error: 'Insufficient account balance.' }, { status: 400 });
    }

    // Deduct from balance
    const updatedUser = await DBService.updateUser(user.id, {
      balance: parseFloat((user.balance - numAmount).toFixed(2)),
    });

    // Save Bill record
    const newBill: Bill = {
      id: 'bill_' + Date.now(),
      userId: user.id,
      provider,
      accountNo,
      amount: numAmount,
      status: 'paid',
      date: new Date().toISOString(),
    };
    const createdBill = await DBService.createBill(newBill);

    // Create transaction log
    const newTx: Transaction = {
      id: 'tx_bill_' + Date.now(),
      userId: user.id,
      type: 'bill_pay',
      amount: numAmount,
      description: `Utility Payment: ${provider} Bill (Acc: ${accountNo})`,
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(newTx);

    return NextResponse.json({
      success: true,
      user: updatedUser,
      bill: createdBill,
      transaction: newTx,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
