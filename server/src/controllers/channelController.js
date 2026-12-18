import { z } from 'zod';
import { checkForUploads } from '../services/announcementService.js';
import { addChannel, listChannels, removeChannel, sendTest } from '../services/channelService.js';
import { InputError } from '../services/youtubeService.js';

const channelSchema = z.object({
  channelLink: z.string().trim().min(1, 'Enter a YouTube channel link or channel ID'),
  webhookUrl: z
    .string()
    .trim()
    .regex(/^https:\/\/(ptb\.|canary\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/, 'Enter a Discord webhook URL'),
  template: z.string().trim().max(1500).default(''),
});

const DEFAULT_TEMPLATE = '🎬 **{channel}** just uploaded: **{title}**\n{url}';

function readBody(req) {
  const result = channelSchema.safeParse(req.body);
  if (!result.success) return { message: result.error.issues[0].message };
  return { data: { ...result.data, template: result.data.template || DEFAULT_TEMPLATE } };
}

export function getAll(req, res) {
  try {
    return res.status(200).json({ message: 'Channels fetched', data: listChannels() });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Could not fetch channels' });
  }
}

export async function create(req, res) {
  try {
    const { data, message } = readBody(req);
    if (!data) return res.status(400).json({ message });

    const channel = await addChannel(data);
    if (!channel) {
      return res.status(409).json({ message: 'This channel already has a webhook. Remove it to add a new one' });
    }

    // Records the existing videos now, so only newer uploads get posted
    checkForUploads().catch((error) => console.log(error.message));
    return res.status(201).json({ message: `Added ${channel.name}`, data: channel });
  } catch (error) {
    console.log(`Could not add channel: ${error.message}`);
    if (error instanceof InputError) return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Could not add the channel. Check the link and try again' });
  }
}

export async function test(req, res) {
  try {
    const { data, message } = readBody(req);
    if (!data) return res.status(400).json({ message });

    const sent = await sendTest(data);
    if (!sent) return res.status(409).json({ message: 'A test was already sent for this channel and webhook' });

    return res.status(200).json({ message: 'Test message sent. Check Discord' });
  } catch (error) {
    console.log(`Could not send test: ${error.message}`);
    if (error instanceof InputError) return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Could not send. Check the channel link and webhook' });
  }
}

export async function remove(req, res) {
  try {
    await removeChannel(req.params.channelId, req.params.webhookId);
    return res.status(200).json({ message: 'Channel removed' });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Could not remove the channel' });
  }
}
