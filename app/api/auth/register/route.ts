import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { User } from '@/lib/types';
import { setCurrentUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
  }

  try {
    const existing = await DBService.getUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const randomAcc = '10010' + Math.floor(10000 + Math.random() * 90000);
    const newUser: User = {
      id: 'usr_' + Date.now(),
      name,
      email: email.toLowerCase().trim(),
      role: 'user',
      balance: 0.0, // Accounts always open with 0.00 balance now!
      savingsBalance: 0.0,
      accountNo: randomAcc,
      status: 'active',
      createdAt: new Date().toISOString(),
      password,
    };

    const created = await DBService.createUser(newUser);
    await setCurrentUserId(created.id);
    return NextResponse.json({ success: true, user: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}