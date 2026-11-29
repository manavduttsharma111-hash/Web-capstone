import { Router } from 'express';
import Member from '../models/Member.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'caregiver'
      ? { caregiver: req.user._id } : { owner: req.user._id };
    res.json(await Member.find(filter).populate('caregiver', 'name email'));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'patient') return res.status(403).json({ message: 'Only patients can add family members' });
    if (!req.body.name) return res.status(400).json({ message: 'Member name is required' });
    res.status(201).json(await Member.create({ name: req.body.name, relationship: req.body.relationship, owner: req.user._id }));
  } catch (e) { next(e); }
});

router.post('/link-caregiver', async (req, res, next) => {
  try {
    if (req.user.role !== 'patient') return res.status(403).json({ message: 'Only patients can link a caregiver' });
    const { memberId, caregiverEmail } = req.body;
    const member = await Member.findOne({ _id: memberId, owner: req.user._id });
    const caregiver = await User.findOne({ email: (caregiverEmail || '').toLowerCase(), role: 'caregiver' });
    if (!member || !caregiver) return res.status(404).json({ message: 'Member or caregiver account not found' });
    member.caregiver = caregiver._id;
    await member.save();
    res.json({ message: 'Caregiver linked', member });
  } catch (e) { next(e); }
});
export default router;
