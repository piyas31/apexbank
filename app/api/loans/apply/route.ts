import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Loan } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { amount, termMonths, purpose } = await req.json();
  const numAmount = parseFloat(amount);
  const months = parseInt(termMonths) || 12;

  if (isNaN(numAmount) || numAmount < 1000) {
    return NextResponse.json({ error: 'Minimum loan amount is $1,000' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Frozen accounts cannot apply for loans.' }, { status: 400 });
    }

    const rate = 8.5; // Standard bank loan rate
    const totalRepayable = numAmount * (1 + (rate / 100) * (months / 12));
    const monthlyInstallment = parseFloat((totalRepayable / months).toFixed(2));

    const newLoan: Loan = {
      id: 'loan_' + Date.now() + '_' + Math.floor(Math.random() * 100),
      userId: user.id,
      amount: numAmount,
      termMonths: months,
      interestRate: rate,
      monthlyInstallment,
      remainingAmount: parseFloat(totalRepayable.toFixed(2)),
      purpose: purpose || 'Business development and setup',
      status: 'pending',
      date: new Date().toISOString(),
    };

    const created = await DBService.createLoan(newLoan);
    return NextResponse.json({ success: true, loan: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
