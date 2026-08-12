import { defineConfig } from 'drizzle-kit';

// drizzle-kit needs DATABASE_URL to introspect/manage your real Neon
// Postgres database. This project falls back to a local JSON file when
// DATABASE_URL is unset (see lib/db/db-service.ts) — but that fallback
// only applies to the app itself, not to drizzle-kit, so a real
// DATABASE_URL is required to use `drizzle-kit studio` or `push`/`generate`.
if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. Add it to your .env file to use drizzle-kit (studio, push, generate, etc).',
  );
}

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
