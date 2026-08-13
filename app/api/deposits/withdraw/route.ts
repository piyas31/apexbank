import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { depositId } = await req.json();
  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Account is frozen.' }, { status: 400 });
    }

    const deps = await DBService.getDeposits(user.id);
    const deposit = deps.find((d) => d.id === depositId);
    if (!deposit) {
      return NextResponse.json({ error: 'Deposit not found' }, { status: 404 });
    }

    if (deposit.status !== 'active') {
      return NextResponse.json({ error: 'Deposit is already closed or withdrawn.' }, { status: 400 });
    }

    // Calculate payout
    // Let's say: principal + simple interest accumulated based on time elapsed
    const start = new Date(deposit.startDate).getTime();
    const now = new Date().getTime();
    const end = new Date(deposit.endDate).getTime();

    const elapsedRatio = Math.min(1, (now - start) / (end - start));
    const totalPossibleInterest = deposit.amount * (deposit.interestRate / 100) * (deposit.termMonths / 12);
    const earnedInterest = totalPossibleInterest * elapsedRatio;
    const totalPayout = parseFloat((deposit.amount + earnedInterest).toFixed(2));

    // Update user balance
    const newSavingsBalance =
      deposit.type === 'savings_goal'
        ? parseFloat(Math.max(0, user.savingsBalance - deposit.amount).toFixed(2))
        : user.savingsBalance;

    const updatedUser = await DBService.updateUser(user.id, {
      balance: parseFloat((user.balance + totalPayout).toFixed(2)),
      savingsBalance: newSavingsBalance,
    });

    // Mark deposit as withdrawn
    const updatedDep = await DBService.updateDepositStatus(depositId, 'withdrawn');

    // Create transaction
    const newTx: Transaction = {
      id: 'tx_wd_' + Date.now(),
      userId: user.id,
      type: 'add',
      amount: totalPayout,
      description: `Withdrew Deposit: ${deposit.type === 'fixed' ? 'Fixed FD' : 'Savings Goal'} (Interest earned: $${earnedInterest.toFixed(2)})`,
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(newTx);

    return NextResponse.json({
      success: true,
      user: updatedUser,
      deposit: updatedDep,
      payout: totalPayout,
      interestEarned: earnedInterest,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
