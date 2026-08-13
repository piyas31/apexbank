import { NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function GET() {
  try {
    const user = await DBService.getUserById(await getCurrentUserId());
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    let bills;
    if (user.role === 'admin') {
      bills = await DBService.getBills();
    } else {
      bills = await DBService.getBills(user.id);
    }
    return NextResponse.json({ bills });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
