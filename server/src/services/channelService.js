import { and, eq } from 'drizzle-orm';
import { announcements, channels, db } from '../db.js';
import { decrypt, encrypt } from './cryptoService.js';
import { sendAnnouncement } from './discordService.js';
import { fetchFeed, findChannelId, InputError } from './youtubeService.js';

// Kept in memory, so Neon is not asked on every check
let saved = [];

export async function loadChannels() {
  saved = await db.select().from(channels);
}

export const getChannels = () => saved;

// The webhook URL is never sent back to the browser
export const listChannels = () => saved.map(({ channelId, webhookId, name }) => ({ channelId, webhookId, name }));

const webhookIdOf = (webhookUrl) => webhookUrl.match(/webhooks\/(\d+)/)[1];

// latest is undefined when the channel has no videos yet
async function readChannel(channelLink) {
  const channelId = await findChannelId(channelLink);
  const { name, videos } = await fetchFeed(channelId);
  return { channelId, name, latest: videos.at(-1) };
}

// Channels being saved right now, so two requests at once can't both get through
const adding = new Set();

// A channel can have only one webhook. Null if it already has one
export async function addChannel({ channelLink, webhookUrl, template }) {
  const { channelId, name, latest } = await readChannel(channelLink);
  if (!latest) throw new InputError('This channel has no videos yet');
  if (adding.has(channelId) || saved.some((c) => c.channelId === channelId)) return null;
  adding.add(channelId);

  try {
    await db.insert(channels).values({
      channelId,
      webhookId: webhookIdOf(webhookUrl),
      name,
      webhookUrl: encrypt(webhookUrl),
      template,
    });
    await loadChannels();
    return { channelId, name };
  } finally {
    adding.delete(channelId);
  }
}

export async function removeChannel(channelId, webhookId) {
  await db.delete(channels).where(and(eq(channels.channelId, channelId), eq(channels.webhookId, webhookId)));
  await loadChannels();
}

// Posts the latest video, or a demo message if there is none, to show the webhook works.
// Only once per channel and webhook. False if already sent
export async function sendTest({ channelLink, webhookUrl, template }) {
  const { channelId, name, latest } = await readChannel(channelLink);
  const webhookId = webhookIdOf(webhookUrl);

  const title = latest?.title ?? 'Demo video (test message)';
  const url = latest
    ? `https://www.youtube.com/watch?v=${latest.videoId}`
    : `https://www.youtube.com/channel/${channelId}`;

  // A row with its own ID, so it never mixes with the real videos.
  // Saved before sending, so two requests at once can't both send
  const row = { videoId: `test:${channelId}`, channelId, webhook: webhookId, title, status: 'test' };
  const added = await db.insert(announcements).values(row).onConflictDoNothing().returning();
  if (added.length === 0) return false;

  try {
    await sendAnnouncement(webhookUrl, template, { channel: name, title, url });
  } catch (error) {
    // Nothing reached Discord, so allow another try
    await db.delete(announcements).where(and(eq(announcements.videoId, row.videoId), eq(announcements.webhook, webhookId)));
    throw error;
  }
  return true;
}

export const webhookUrlOf = (channel) => decrypt(channel.webhookUrl);
