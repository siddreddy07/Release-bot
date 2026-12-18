import { Router } from 'express';
import { create, getAll, remove, test } from '../controllers/channelController.js';

const router = Router();

router.get('/channels', getAll);
router.post('/channels', create);
router.post('/channels/test', test);
router.delete('/channels/:channelId/:webhookId', remove);

export default router;
