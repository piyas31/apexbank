import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { amount, sourceCard, cardType } = await req.json();
  const numAmount = parseFloat(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return NextResponse.json({ error: 'Invalid amount to add' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Account is frozen.' }, { status: 400 });
    }

    // Update balance
    const updatedUser = await DBService.updateUser(user.id, {
      balance: parseFloat((user.balance + numAmount).toFixed(2)),
    });

    // Create transaction
    const newTx: Transaction = {
      id: 'tx_add_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: user.id,
      type: 'add',
      amount: numAmount,
      description: `Added money from ${cardType || 'Card'} ending *${sourceCard || '9999'}`,
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(newTx);

    return NextResponse.json({
      success: true,
      user: updatedUser,
      transaction: newTx,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
