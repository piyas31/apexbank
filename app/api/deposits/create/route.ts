import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Deposit, Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { type, amount, termMonths, targetAmount, interestRate } = await req.json();
  const numAmount = parseFloat(amount);
  const months = parseInt(termMonths) || 12;

  if (isNaN(numAmount) || numAmount <= 0) {
    return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Account is frozen.' }, { status: 400 });
    }

    if (user.balance < numAmount) {
      return NextResponse.json({ error: 'Insufficient regular balance to open deposit.' }, { status: 400 });
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(startDate.getMonth() + months);

    const rate = interestRate || (type === 'fixed' ? 7.5 : 4.5);

    // Deduct from regular balance
    const updatedUser = await DBService.updateUser(user.id, {
      balance: parseFloat((user.balance - numAmount).toFixed(2)),
      savingsBalance:
        type === 'savings_goal' ? parseFloat((user.savingsBalance + numAmount).toFixed(2)) : user.savingsBalance,
    });

    const newDep: Deposit = {
      id: 'dep_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: user.id,
      type,
      amount: numAmount,
      targetAmount: targetAmount ? parseFloat(targetAmount) : undefined,
      interestRate: rate,
      termMonths: months,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      status: 'active',
    };

    const createdDep = await DBService.createDeposit(newDep);

    // Record transaction
    const newTx: Transaction = {
      id: 'tx_dep_' + Date.now(),
      userId: user.id,
      type: 'deposit',
      amount: numAmount,
      description:
        type === 'fixed' ? `Opened ${months}-month Fixed Term Deposit (FD)` : `Added money to Savings Goal`,
      date: startDate.toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(newTx);

    return NextResponse.json({
      success: true,
      user: updatedUser,
      deposit: createdDep,
      transaction: newTx,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
