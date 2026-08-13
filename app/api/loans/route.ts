import { NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function GET() {
  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    let loans;
    if (user.role === 'admin') {
      loans = await DBService.getLoans();
    } else {
      loans = await DBService.getLoans(user.id);
    }
    return NextResponse.json({ loans });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
