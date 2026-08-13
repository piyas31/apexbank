import { NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { getCurrentUserId, setCurrentUserId } from '@/lib/session';

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();
    if (!currentUserId) {
      return NextResponse.json({ user: null, isRealDB: DBService.isUsingRealDB() });
    }
    const user = await DBService.getUserById(currentUserId);
    if (!user) {
      // Fallback to first user
      const users = await DBService.getUsers();
      if (users.length > 0) {
        await setCurrentUserId(users[0].id);
        return NextResponse.json({ user: users[0], isRealDB: DBService.isUsingRealDB() });
      }
      return NextResponse.json({ user: null, isRealDB: DBService.isUsingRealDB() });
    }
    return NextResponse.json({ user, isRealDB: DBService.isUsingRealDB() });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}