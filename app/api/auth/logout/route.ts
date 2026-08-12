import { NextResponse } from 'next/server';
import { setCurrentUserId } from '@/lib/session';

export async function POST() {
  setCurrentUserId('');
  return NextResponse.json({ success: true });
}
