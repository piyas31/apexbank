import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { userId, status } = await req.json();
  if (!userId || !status) {
    return NextResponse.json({ error: 'Missing userId or status' }, { status: 400 });
  }
  try {
    const activeUser = await DBService.getUserById(await getCurrentUserId());
    if (!activeUser || activeUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    const updated = await DBService.updateUser(userId, { status });
    return NextResponse.json({ success: true, user: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
