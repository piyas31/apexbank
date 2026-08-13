import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { loanId, action } = await req.json(); // action: 'approve' | 'reject'
  if (!loanId || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid action parameters' }, { status: 400 });
  }

  try {
    const adminUser = await DBService.getUserById(await getCurrentUserId());
    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
    }

    const allLoans = await DBService.getLoans();
    const loan = allLoans.find((l) => l.id === loanId);
    if (!loan) {
      return NextResponse.json({ error: 'Loan application not found.' }, { status: 404 });
    }

    if (loan.status !== 'pending') {
      return NextResponse.json({ error: 'This loan application has already been processed.' }, { status: 400 });
    }

    if (action === 'reject') {
      const updatedLoan = await DBService.updateLoan(loanId, 'rejected');
      return NextResponse.json({ success: true, loan: updatedLoan });
    }

    // Approve: Update status, disburse funds to applicant
    const applicant = await DBService.getUserById(loan.userId);
    if (!applicant) {
      return NextResponse.json({ error: 'Loan applicant user record not found.' }, { status: 404 });
    }

    // Check system liquidity / Admin bank balance first!
    if (adminUser.balance < loan.amount) {
      return NextResponse.json({ error: 'System has insufficient liquidity to approve this loan right now.' }, { status: 400 });
    }

    // Deduct from Admin's pool, add to Applicant
    await DBService.updateUser(adminUser.id, {
      balance: parseFloat((adminUser.balance - loan.amount).toFixed(2)),
    });

    await DBService.updateUser(applicant.id, {
      balance: parseFloat((applicant.balance + loan.amount).toFixed(2)),
    });

    const updatedLoan = await DBService.updateLoan(loanId, 'approved');

    // Log disburse transaction for applicant
    const disburseTx: Transaction = {
      id: 'tx_ld_' + Date.now(),
      userId: applicant.id,
      type: 'loan_disburse',
      amount: loan.amount,
      description: `Loan disbursed into account. Term: ${loan.termMonths} Months.`,
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(disburseTx);

    return NextResponse.json({
      success: true,
      loan: updatedLoan,
      disbursement: disburseTx,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
