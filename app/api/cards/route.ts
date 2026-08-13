import { NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function GET() {
  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    let cards;
    if (user.role === 'admin') {
      cards = await DBService.getCards();
    } else {
      cards = await DBService.getCards(user.id);
    }
    return NextResponse.json({ cards });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
