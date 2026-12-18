import { drizzle } from 'drizzle-orm/node-postgres';
import { pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import pg from 'pg';

process.loadEnvFile();

// Which YouTube channel posts to which Discord webhook
export const channels = pgTable(
  'channels',
  {
    channelId: text('channel_id').notNull(),
    webhookId: text('webhook_id').notNull(),
    name: text('name').notNull(),
    webhookUrl: text('webhook_url').notNull(), // encrypted
    template: text('template').notNull(),
  },
  (t) => [primaryKey({ columns: [t.channelId, t.webhookId] })],
);

// One row for each video and webhook, so nothing is announced twice
export const announcements = pgTable(
  'announcements',
  {
    videoId: text('video_id').notNull(),
    channelId: text('channel_id').notNull(),
    webhook: text('webhook').notNull(), // webhook ID
    title: text('title').notNull(),
    status: text('status').notNull(), // pending, sent, skipped
  },
  (t) => [primaryKey({ columns: [t.videoId, t.webhook] })],
);

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
pool.on('error', (err) => console.log(err.message)); // Neon closes idle connections
export const db = drizzle(pool);
