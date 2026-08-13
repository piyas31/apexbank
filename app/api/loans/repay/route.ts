import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { loanId, amount } = await req.json();
  const numAmount = parseFloat(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return NextResponse.json({ error: 'Invalid repayment amount' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Frozen accounts cannot execute payments.' }, { status: 400 });
    }

    const loans = await DBService.getLoans(user.id);
    const loan = loans.find((l) => l.id === loanId);

    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
    }

    if (loan.status !== 'approved') {
      return NextResponse.json({ error: 'You can only repay approved active loans.' }, { status: 400 });
    }

    if (user.balance < numAmount) {
      return NextResponse.json({ error: 'Insufficient account balance to make repayment.' }, { status: 400 });
    }

    const payAmount = Math.min(numAmount, loan.remainingAmount);
    const newRemaining = parseFloat((loan.remainingAmount - payAmount).toFixed(2));
    const newStatus = newRemaining <= 0 ? 'paid' : 'approved';

    // Deduct from user balance
    const updatedUser = await DBService.updateUser(user.id, {
      balance: parseFloat((user.balance - payAmount).toFixed(2)),
    });

    // Update loan details
    const updatedLoan = await DBService.updateLoan(loanId, newStatus, newRemaining);

    // Log transaction
    const newTx: Transaction = {
      id: 'tx_lr_' + Date.now(),
      userId: user.id,
      type: 'loan_repay',
      amount: payAmount,
      description: `Loan Repayment. Remaining: $${newRemaining.toFixed(2)}`,
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(newTx);

    return NextResponse.json({
      success: true,
      user: updatedUser,
      loan: updatedLoan,
      paymentAmount: payAmount,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
