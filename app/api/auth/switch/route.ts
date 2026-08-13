import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { setCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { userId } = await req.json();
  try {
    const user = await DBService.getUserById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    await setCurrentUserId(userId);
    return NextResponse.json({ success: true, user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
