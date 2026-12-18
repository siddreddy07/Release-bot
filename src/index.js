import express from 'express';
import { fileURLToPath } from 'node:url';
import announcementRoutes from './routes/announcementRoutes.js';
import channelRoutes from './routes/channelRoutes.js';
import { loadChannels } from './services/channelService.js';
import { checkForUploads, loadAnnouncements } from './services/announcementService.js';

const PORT = process.env.PORT || 3000;
const CHECK_EVERY = 5 * 60 * 1000;

const app = express();
app.use(express.json());
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url)))); // setup page
app.get('/health', (req, res) => res.status(200).json({ message: 'OK' }));
app.use(announcementRoutes);
app.use(channelRoutes);

const check = () => checkForUploads().catch((error) => console.log(`Check failed: ${error.message}`));

try {
  await loadChannels();
  await loadAnnouncements();
  app.listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Server running on http://localhost:${PORT}`);
    check();
    setInterval(check, CHECK_EVERY);
  });
} catch (error) {
  console.log(`Could not start: ${error.cause?.message ?? error.message}`);
  process.exit(1);
}
