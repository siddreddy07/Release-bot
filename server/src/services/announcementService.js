import { and, eq } from 'drizzle-orm';
import { announcements, db } from '../db.js';
import { getChannels, webhookUrlOf } from './channelService.js';
import { sendAnnouncement } from './discordService.js';
import { fetchVideos } from './youtubeService.js';

const MAX_AGE = 48 * 60 * 60 * 1000;

// Copy of the table kept in memory, so Neon is only used when something changes
const saved = new Map();
const keyOf = (row) => `${row.videoId}:${row.webhook}`;
let running = false;

export async function loadAnnouncements() {
  const rows = await db.select().from(announcements);
  rows.forEach((row) => saved.set(keyOf(row), row));
  console.log('Database connected');
}

export function getAnnouncements(status) {
  const rows = [...saved.values()].filter((row) => row.status !== 'test');
  return status ? rows.filter((row) => row.status === status) : rows;
}

async function findNewVideos(channel) {
  const videos = await fetchVideos(channel.channelId);
  console.log(`Checked ${channel.name}`);
  // On the first check, remember old videos without announcing them
  const firstCheck = ![...saved.values()].some(
    (row) => row.status !== 'test' && row.channelId === channel.channelId && row.webhook === channel.webhookId,
  );

  const rows = videos
    .map((video) => ({
      videoId: video.videoId,
      channelId: channel.channelId,
      webhook: channel.webhookId,
      title: video.title,
      status: firstCheck || Date.now() - video.publishedAt > MAX_AGE ? 'skipped' : 'pending',
    }))
    .filter((row) => !saved.has(keyOf(row)));

  if (rows.length === 0) {
    console.log('No new videos');
    return;
  }
  await db.insert(announcements).values(rows).onConflictDoNothing();
  rows.forEach((row) => saved.set(keyOf(row), row));

  const pending = rows.filter((row) => row.status === 'pending').length;
  if (pending) console.log(`${pending} new video(s) found`);
  else console.log(`Saved ${rows.length} old videos, nothing to post`);
}

async function setStatus(row, status) {
  row.status = status;
  await db
    .update(announcements)
    .set({ status })
    .where(and(eq(announcements.videoId, row.videoId), eq(announcements.webhook, row.webhook)));
}

// Anything that fails stays pending and is tried again on the next check
async function sendPending() {
  for (const row of getAnnouncements('pending')) {
    const channel = getChannels().find((c) => c.channelId === row.channelId && c.webhookId === row.webhook);
    if (!channel) continue; // removed by the user

    try {
      await sendAnnouncement(webhookUrlOf(channel), channel.template, {
        channel: channel.name,
        title: row.title,
        url: `https://www.youtube.com/watch?v=${row.videoId}`,
      });
      await setStatus(row, 'sent');
      console.log(`Posted to Discord: ${row.title}`);
    } catch (error) {
      console.log(`Could not send ${row.videoId}: ${error.message}`);
      // 404 means the webhook was deleted, so retrying will not help
      if (error.status === 404) await setStatus(row, 'failed');
    }
  }
}

export async function checkForUploads() {
  if (running) return false;
  running = true;

  try {
    for (const channel of getChannels()) {
      try {
        await findNewVideos(channel);
      } catch (error) {
        console.log(`Could not check ${channel.name}: ${error.message}`);
      }
    }
    await sendPending();
    return true;
  } finally {
    running = false;
  }
}
