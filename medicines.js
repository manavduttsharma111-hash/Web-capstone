import { Router } from 'express';
import Medicine from '../models/Medicine.js';
import Member from '../models/Member.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const members = await Member.find(req.user.role === 'caregiver' ? { caregiver: req.user._id } : { owner: req.user._id }).select('_id');
    res.json(await Medicine.find({ member: { $in: members.map(m => m._id) }, active: true }).populate('member', 'name'));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { member, name, dose, times, startDate, endDate, stock, unitsPerDose = 1, instructions = '' } = req.body;
    if (req.user.role !== 'patient') return res.status(403).json({ message: 'Caregiver view is read-only' });
    const owned = await Member.findOne({ _id: member, owner: req.user._id });
    if (!owned) return res.status(404).json({ message: 'Family member not found' });
    if (!name || !dose || !Array.isArray(times) || !times.length || stock < 0)
      return res.status(400).json({ message: 'Medicine name, dose, dose times and valid stock are required' });
    res.status(201).json(await Medicine.create({ member, name, dose, times, startDate, endDate: endDate || null, stock, unitsPerDose, instructions }));
  } catch (e) { next(e); }
});
export default router;
