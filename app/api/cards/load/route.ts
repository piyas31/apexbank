import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { DBService } from '@/lib/db/db-service';
import { Transaction } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { cardId, amount } = await req.json();
  const numAmount = parseFloat(amount);
  if (!cardId || isNaN(numAmount) || numAmount <= 0) {
    return NextResponse.json({ error: 'Invalid load details' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Account is frozen.' }, { status: 400 });
    }

    if (user.balance < numAmount) {
      return NextResponse.json({ error: 'Insufficient checking balance.' }, { status: 400 });
    }

    const cards = await DBService.getCards(user.id);
    const card = cards.find((c) => c.id === cardId);
    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }
    if (card.status !== 'approved') {
      return NextResponse.json({ error: 'Can only load funds onto approved cards.' }, { status: 400 });
    }

    // Deduct from checking balance
    const updatedUser = await DBService.updateUser(user.id, {
      balance: parseFloat((user.balance - numAmount).toFixed(2)),
    });

    // Add to card balance in the local JSON database (cards are only tracked
    // in the local file store — same behavior as the original server).
    const localDBPath = path.join(process.cwd(), 'banking-data.json');
    if (fs.existsSync(localDBPath)) {
      try {
        const content = fs.readFileSync(localDBPath, 'utf-8');
        const parsed = JSON.parse(content);
        if (!parsed.cards) parsed.cards = [];
        const cardIdx = parsed.cards.findIndex((c: any) => c.id === cardId);
        if (cardIdx !== -1) {
          parsed.cards[cardIdx].balance = parseFloat(((parsed.cards[cardIdx].balance || 0) + numAmount).toFixed(2));
          fs.writeFileSync(localDBPath, JSON.stringify(parsed, null, 2), 'utf-8');
        }
      } catch (err) {
        console.error('Error writing file balance in load card API', err);
      }
    }

    // Record transaction
    const newTx: Transaction = {
      id: 'tx_card_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: user.id,
      type: 'send',
      amount: numAmount,
      description: `Loaded money onto Visa Card ending in *${card.cardNumber.slice(-4)}`,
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
