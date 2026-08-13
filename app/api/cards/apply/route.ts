import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { VisaCard } from '@/lib/types';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { cardType, cardHolder } = await req.json();
  if (!cardType || !['virtual', 'physical'].includes(cardType)) {
    return NextResponse.json({ error: 'Invalid card type' }, { status: 400 });
  }

  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.status === 'frozen') {
      return NextResponse.json({ error: 'Frozen accounts cannot apply for cards.' }, { status: 400 });
    }

    // Generate simulated card details
    const randomCardNo = '4321' + Math.floor(100000000000 + Math.random() * 900000000000);
    const cvv = String(Math.floor(100 + Math.random() * 900));
    const expiry = '12/30';

    const newCard: VisaCard = {
      id: 'card_' + Date.now(),
      userId: user.id,
      cardType,
      cardNumber: randomCardNo,
      cardHolder: cardHolder || user.name,
      cvv,
      expiryDate: expiry,
      status: 'pending', // Requires admin approval!
      balance: 0.0, // Card starts with 0.00
      createdAt: new Date().toISOString(),
    };

    const created = await DBService.createCard(newCard);
    return NextResponse.json({ success: true, card: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
