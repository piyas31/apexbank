import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { cardId, action } = await req.json(); // action: 'approve' | 'reject'
  if (!cardId || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid card action parameters' }, { status: 400 });
  }

  try {
    const adminUser = await DBService.getUserById(await getCurrentUserId());
    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
    }

    const updatedStatus = action === 'approve' ? 'approved' : 'rejected';
    const updatedCard = await DBService.updateCardStatus(cardId, updatedStatus);
    if (!updatedCard) {
      return NextResponse.json({ error: 'Card application not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, card: updatedCard });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
