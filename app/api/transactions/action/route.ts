import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { transactionId, action } = await req.json(); // action: 'approve' | 'reject'
  if (!transactionId || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  try {
    const adminUser = await DBService.getUserById(await getCurrentUserId());
    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
    }

    const allTxs = await DBService.getTransactions();
    const tx = allTxs.find((t) => t.id === transactionId);
    if (!tx) {
      return NextResponse.json({ error: 'Transaction record not found.' }, { status: 404 });
    }

    if (tx.status !== 'pending') {
      return NextResponse.json({ error: 'Transaction has already been processed.' }, { status: 400 });
    }

    const sender = await DBService.getUserById(tx.userId);
    if (!sender) {
      return NextResponse.json({ error: 'Sender user record not found.' }, { status: 404 });
    }

    if (action === 'reject') {
      // Refund the sender
      await DBService.updateUser(sender.id, {
        balance: parseFloat((sender.balance + tx.amount).toFixed(2)),
      });

      // Update sender transaction to failed
      const updatedTx = await DBService.updateTransactionStatus(transactionId, 'failed');
      return NextResponse.json({ success: true, transaction: updatedTx, message: 'Transaction rejected and sender refunded.' });
    }

    // Approve transfer
    if (tx.transferChannel && tx.transferChannel !== 'own') {
      // External Transfer - No internal recipient to credit, just mark as completed!
      const updatedTx = await DBService.updateTransactionStatus(transactionId, 'completed');
      return NextResponse.json({ success: true, transaction: updatedTx });
    }

    // Internal Transfer: credit recipient
    const recipient = await DBService.getUserByAccountNo(tx.recipientAccount || '');
    if (!recipient) {
      // Refund sender if recipient has vanished/frozen
      await DBService.updateUser(sender.id, {
        balance: parseFloat((sender.balance + tx.amount).toFixed(2)),
      });
      await DBService.updateTransactionStatus(transactionId, 'failed');
      return NextResponse.json({ error: 'Recipient account not found. Refunded sender.' }, { status: 400 });
    }

    await DBService.updateUser(recipient.id, {
      balance: parseFloat((recipient.balance + tx.amount).toFixed(2)),
    });

    // Mark sender transaction as completed
    const updatedTx = await DBService.updateTransactionStatus(transactionId, 'completed');

    // Create recipient credit entry
    const recipientTx: Transaction = {
      id: 'tx_r_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: recipient.id,
      senderName: sender.name,
      type: 'add',
      amount: tx.amount,
      description: `Received from ${sender.name}`,
      reference: tx.reference || '',
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(recipientTx);

    return NextResponse.json({ success: true, transaction: updatedTx });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
