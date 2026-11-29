import { Router } from 'express';
import User from '../models/User.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, allowRoles('admin'));
router.get('/users', async (req, res, next) => {
  try { res.json(await User.find().select('name email role createdAt')); }
  catch (e) { next(e); }
});
export default router;
