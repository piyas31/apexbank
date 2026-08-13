import { NextResponse } from 'next/server';
import { setCurrentUserId } from '@/lib/session';

export async function POST() {
  await setCurrentUserId('');
  return NextResponse.json({ success: true });
}
