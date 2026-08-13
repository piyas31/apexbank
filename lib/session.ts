import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'apexbank_session';
const SESSION_DURATION = 60 * 60 * 24 * 7; // 7 দিন (সেকেন্ডে)

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('❌ SESSION_SECRET environment variable is not set.');
  }
  return new TextEncoder().encode(secret);
}

// লগইন/রেজিস্টারের পর কল করুন — cookie সেট করে
export async function setCurrentUserId(userId: string): Promise<void> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION,
    path: '/',
  });
}

// যেকোনো API route থেকে বর্তমান ইউজার আইডি পড়তে কল করুন
export async function getCurrentUserId(): Promise<string> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return '';

    const { payload } = await jwtVerify(token, getSecretKey());
    return (payload.userId as string) ?? '';
  } catch (err) {
    // টোকেন এক্সপায়ার্ড বা invalid হলে চুপচাপ লগআউট অবস্থা রিটার্ন করি
    return '';
  }
}

// লগআউটের সময় কল করুন
export async function clearCurrentUserId(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}