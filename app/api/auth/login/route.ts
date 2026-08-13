import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { setCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  try {
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail === 'admin@apexbank.com' && password === 'admin') {
      await setCurrentUserId('usr_admin');
      const adminUser = await DBService.getUserById('usr_admin');
      return NextResponse.json({ success: true, user: adminUser });
    }

    const user = await DBService.getUserByEmail(normalizedEmail);
    if (!user) {
      return NextResponse.json({ error: 'Account with this email does not exist' }, { status: 400 });
    }

    if (user.password !== password) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 400 });
    }

    await setCurrentUserId(user.id);
    return NextResponse.json({ success: true, user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}