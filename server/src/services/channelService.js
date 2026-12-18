import { and, eq } from 'drizzle-orm';
import { channels, db } from '../db.js';
import { decrypt, encrypt } from './cryptoService.js';
import { sendAnnouncement } from './discordService.js';
import { fetchVideos, findChannelId } from './youtubeService.js';

// Kept in memory, so Neon is not asked on every check
let saved = [];

export async function loadChannels() {
  saved = await db.select().from(channels);
}

export const getChannels = () => saved;

// The webhook URL is never sent back to the browser
export const listChannels = () => saved.map(({ channelId, webhookId, name }) => ({ channelId, webhookId, name }));

async function readChannel(channelLink) {
  const channelId = await findChannelId(channelLink);
  const videos = await fetchVideos(channelId);
  return { channelId, name: videos[0]?.channelName || channelId, latest: videos.at(-1) };
}

export async function addChannel({ channelLink, webhookUrl, template }) {
  const { channelId, name } = await readChannel(channelLink);
  const row = {
    channelId,
    webhookId: webhookUrl.match(/webhooks\/(\d+)/)[1],
    name,
    webhookUrl: encrypt(webhookUrl),
    template,
  };

  await db
    .insert(channels)
    .values(row)
    .onConflictDoUpdate({ target: [channels.channelId, channels.webhookId], set: row });
  await loadChannels();
  return { channelId, name };
}

export async function removeChannel(channelId, webhookId) {
  await db.delete(channels).where(and(eq(channels.channelId, channelId), eq(channels.webhookId, webhookId)));
  await loadChannels();
}

export async function sendTest({ channelLink, webhookUrl, template }) {
  const { name, latest } = await readChannel(channelLink);
  if (!latest) throw new Error('This channel has no videos yet');

  await sendAnnouncement(webhookUrl, template, {
    channel: name,
    title: latest.title,
    url: `https://www.youtube.com/watch?v=${latest.videoId}`,
  });
}

export const webhookUrlOf = (channel) => decrypt(channel.webhookUrl);
