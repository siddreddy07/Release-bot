import { defineConfig } from 'drizzle-kit';

process.loadEnvFile();

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db.js',
  dbCredentials: { url: process.env.DATABASE_URL },
});
