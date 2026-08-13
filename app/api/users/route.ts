import { NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId } from '@/lib/session';

export async function GET() {
  try {
    const activeUser = await DBService.getUserById(await getCurrentUserId());
    if (!activeUser || activeUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin role required.' }, { status: 403 });
    }
    const allUsers = await DBService.getUsers();
    return NextResponse.json({ users: allUsers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
