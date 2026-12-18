import { and, eq } from 'drizzle-orm';
import { announcements, channels, db } from '../db.js';
import { decrypt, encrypt } from './cryptoService.js';
import { sendAnnouncement } from './discordService.js';
import { fetchVideos, findChannelId, InputError } from './youtubeService.js';

// Kept in memory, so Neon is not asked on every check
let saved = [];

export async function loadChannels() {
  saved = await db.select().from(channels);
}

export const getChannels = () => saved;

// The webhook URL is never sent back to the browser
export const listChannels = () => saved.map(({ channelId, webhookId, name }) => ({ channelId, webhookId, name }));

const webhookIdOf = (webhookUrl) => webhookUrl.match(/webhooks\/(\d+)/)[1];

async function readChannel(channelLink) {
  const channelId = await findChannelId(channelLink);
  const videos = await fetchVideos(channelId);
  if (videos.length === 0) throw new InputError('This channel has no videos yet');
  return { channelId, name: videos[0].channelName, latest: videos.at(-1) };
}

// Channels being saved right now, so two requests at once can't both get through
const adding = new Set();

// A channel can have only one webhook. Null if it already has one
export async function addChannel({ channelLink, webhookUrl, template }) {
  const { channelId, name } = await readChannel(channelLink);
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

// Posts the latest video, only once per channel and webhook. False if already sent
export async function sendTest({ channelLink, webhookUrl, template }) {
  const { channelId, name, latest } = await readChannel(channelLink);
  const webhookId = webhookIdOf(webhookUrl);

  // A row with its own ID, so it never mixes with the real videos.
  // Saved before sending, so two requests at once can't both send
  const row = { videoId: `test:${channelId}`, channelId, webhook: webhookId, title: latest.title, status: 'test' };
  const added = await db.insert(announcements).values(row).onConflictDoNothing().returning();
  if (added.length === 0) return false;

  try {
    await sendAnnouncement(webhookUrl, template, {
      channel: name,
      title: latest.title,
      url: `https://www.youtube.com/watch?v=${latest.videoId}`,
    });
  } catch (error) {
    // Nothing reached Discord, so allow another try
    await db.delete(announcements).where(and(eq(announcements.videoId, row.videoId), eq(announcements.webhook, webhookId)));
    throw error;
  }
  return true;
}

export const webhookUrlOf = (channel) => decrypt(channel.webhookUrl);
