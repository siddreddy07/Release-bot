import { Router } from 'express';
import { checkNow, listAnnouncements } from '../controllers/announcementController.js';

const router = Router();

router.get('/announcements', listAnnouncements);
router.post('/check', checkNow);

export default router;
