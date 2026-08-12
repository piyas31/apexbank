// In-memory active user "session" simulation — mirrors the original
// Express server's behavior (a single module-scoped variable, no cookies
// or JWTs). This is intentional parity with the source project, which was
// designed as a single-process preview/demo app.
//
// NOTE: because this lives in server memory, it only works reliably when
// the app runs as a single long-lived Node.js process (e.g. `next dev`,
// `next start`, or a single container/instance). It will NOT persist
// correctly across multiple serverless function instances (e.g. Vercel's
// default deployment model horizontally scales API routes). If you deploy
// to a multi-instance/serverless platform, replace this with real
// authentication (cookies + a session store, or JWTs).

declare global {
  // eslint-disable-next-line no-var
  var __apexBankCurrentUserId: string | undefined;
}

export function getCurrentUserId(): string {
  return globalThis.__apexBankCurrentUserId ?? '';
}

export function setCurrentUserId(userId: string): void {
  globalThis.__apexBankCurrentUserId = userId;
}
