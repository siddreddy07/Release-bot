import { z } from 'zod';
import { checkForUploads, getAnnouncements } from '../services/announcementService.js';

const querySchema = z.object({
  status: z.enum(['pending', 'sent', 'skipped', 'failed']).optional(),
});

export function listAnnouncements(req, res) {
  try {
    const query = querySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({ message: 'status must be pending, sent, skipped or failed' });
    }

    return res.status(200).json({ message: 'Announcements fetched', data: getAnnouncements(query.data.status) });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Could not fetch announcements' });
  }
}

export async function checkNow(req, res) {
  try {
    const started = await checkForUploads();
    if (!started) return res.status(409).json({ message: 'A check is already running' });

    return res.status(200).json({ message: 'Check complete' });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Check failed' });
  }
}
