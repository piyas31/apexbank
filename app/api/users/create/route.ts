import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/lib/db/db-service';
import { User } from '@/lib/types';

export async function POST(req: NextRequest) {
  const { name, email } = await req.json();
  if (!name || !email) {
    return NextResponse.json({ error: 'Name and Email are required' }, { status: 400 });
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
      balance: 0.0, // Defaults to empty balance
      savingsBalance: 0.0,
      accountNo: randomAcc,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    const created = await DBService.createUser(newUser);
    return NextResponse.json({ success: true, user: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
