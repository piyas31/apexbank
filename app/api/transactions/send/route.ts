import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { recipientAccount, amount, reference, description, transferChannel, bankName, recipientName } =
    await req.json();
  const numAmount = parseFloat(amount);
  const channel = transferChannel || 'own';

  if (!recipientAccount || isNaN(numAmount) || numAmount <= 0) {
    return NextResponse.json({ error: 'Invalid transfer details' }, { status: 400 });
  }

  try {
    const sender = await DBService.getUserById(await getCurrentUserId());
    if (!sender) return NextResponse.json({ error: 'Sender not found' }, { status: 404 });

    if (sender.status === 'frozen') {
      return NextResponse.json({ error: 'Your account is frozen. Please contact administrator.' }, { status: 400 });
    }

    if (channel === 'own' && sender.accountNo === recipientAccount) {
      return NextResponse.json({ error: 'Cannot send money to your own account.' }, { status: 400 });
    }

    if (sender.balance < numAmount) {
      return NextResponse.json({ error: 'Insufficient account balance.' }, { status: 400 });
    }

    // Determine if it is a large transfer requiring admin approval (>= $5000)
    const isLargeTransfer = numAmount >= 5000;

    if (channel !== 'own') {
      // External Transfer Channel (BEFTN, NPSB, RTGS, MTB)
      // Deduct balance from sender to lock funds (or execute immediately)
      const updatedSender = await DBService.updateUser(sender.id, {
        balance: parseFloat((sender.balance - numAmount).toFixed(2)),
      });

      // Create transaction for sender
      const extTx: Transaction = {
        id: 'tx_s_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        userId: sender.id,
        recipientName: recipientName || 'External Account',
        recipientAccount: recipientAccount,
        type: 'send',
        amount: numAmount,
        description:
          description || `${channel.toUpperCase()} transfer to ${recipientName || 'External Recipient'} (${bankName || 'Other Bank'})`,
        reference: reference || '',
        date: new Date().toISOString(),
        status: isLargeTransfer ? 'pending' : 'completed',
        transferChannel: channel,
        bankName: bankName || 'External Bank',
      };
      await DBService.createTransaction(extTx);

      return NextResponse.json({
        success: true,
        pendingApproval: isLargeTransfer,
        sender: updatedSender,
        transaction: extTx,
        message: isLargeTransfer
          ? `Large external transfer (${channel.toUpperCase()}) initiated. Pending Admin security approval.`
          : `External ${channel.toUpperCase()} transfer executed successfully.`,
      });
    }

    // Internal Transfer (Own transfer channel)
    const recipient = await DBService.getUserByAccountNo(recipientAccount);
    if (!recipient) {
      return NextResponse.json({ error: 'Recipient account number not found.' }, { status: 404 });
    }

    if (recipient.status === 'frozen') {
      return NextResponse.json({ error: 'Recipient account is frozen and cannot receive funds.' }, { status: 400 });
    }

    if (isLargeTransfer) {
      // Deduct balance from sender to lock funds
      const updatedSender = await DBService.updateUser(sender.id, {
        balance: parseFloat((sender.balance - numAmount).toFixed(2)),
      });

      // Create PENDING transaction for sender
      const pendingTx: Transaction = {
        id: 'tx_s_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        userId: sender.id,
        recipientName: recipient.name,
        recipientAccount: recipient.accountNo,
        type: 'send',
        amount: numAmount,
        description: description || `Transferred to ${recipient.name} (Pending Approval)`,
        reference: reference || '',
        date: new Date().toISOString(),
        status: 'pending', // Admin must approve
        transferChannel: 'own',
      };
      await DBService.createTransaction(pendingTx);

      return NextResponse.json({
        success: true,
        pendingApproval: true,
        sender: updatedSender,
        transaction: pendingTx,
        message: 'Large transfer initiated. Pending Admin security approval.',
      });
    }

    // Standard transfer (Instant execution)
    const updatedSender = await DBService.updateUser(sender.id, {
      balance: parseFloat((sender.balance - numAmount).toFixed(2)),
    });

    await DBService.updateUser(recipient.id, {
      balance: parseFloat((recipient.balance + numAmount).toFixed(2)),
    });

    const senderTx: Transaction = {
      id: 'tx_s_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: sender.id,
      recipientName: recipient.name,
      recipientAccount: recipient.accountNo,
      type: 'send',
      amount: numAmount,
      description: description || `Transferred to ${recipient.name}`,
      reference: reference || '',
      date: new Date().toISOString(),
      status: 'completed',
      transferChannel: 'own',
    };
    await DBService.createTransaction(senderTx);

    const recipientTx: Transaction = {
      id: 'tx_r_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: recipient.id,
      senderName: sender.name,
      type: 'add',
      amount: numAmount,
      description: `Received from ${sender.name}`,
      reference: reference || '',
      date: new Date().toISOString(),
      status: 'completed',
    };
    await DBService.createTransaction(recipientTx);

    return NextResponse.json({
      success: true,
      sender: updatedSender,
      transaction: senderTx,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
