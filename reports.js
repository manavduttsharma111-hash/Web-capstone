import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import Member from '../models/Member.js';
import Medicine from '../models/Medicine.js';
import DoseLog from '../models/DoseLog.js';

const router = Router();
router.use(authenticate);

router.get('/refills', async (req, res, next) => {
  try {
    const members = await Member.find(req.user.role === 'caregiver' ? { caregiver: req.user._id } : { owner: req.user._id }).select('_id name');
    const meds = await Medicine.find({ member: { $in: members.map(m => m._id) }, active: true }).populate('member', 'name');
    const result = meds.map(m => {
      const dailyDoses = Math.max(1, m.times.length * m.unitsPerDose);
      const daysLeft = Math.floor(m.stock / dailyDoses);
      return { medicineId: m._id, medicine: m.name, member: m.member.name, stock: m.stock, estimatedDaysLeft: daysLeft, refillNeeded: daysLeft <= 3 };
    }).filter(x => x.refillNeeded).sort((a,b) => a.estimatedDaysLeft - b.estimatedDaysLeft);
    res.json(result);
  } catch (e) { next(e); }
});

router.get('/weekly', async (req, res, next) => {
  try {
    const members = await Member.find(req.user.role === 'caregiver' ? { caregiver: req.user._id } : { owner: req.user._id });
    const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0,0,0,0);
    const reports = await Promise.all(members.map(async member => {
      const logs = await DoseLog.aggregate([
        { $match: { member: member._id, scheduledAt: { $gte: since } } },
        { $group: { _id: null, total: { $sum: 1 }, taken: { $sum: { $cond: [{ $eq: ['$status', 'taken'] }, 1, 0] } } } }
      ]);
      const total = logs[0]?.total || 0, taken = logs[0]?.taken || 0;
      return { member: member.name, totalScheduled: total, taken, adherencePercent: total ? Math.round(taken / total * 100) : 0 };
    }));
    res.json(reports);
  } catch (e) { next(e); }
});
export default router;
