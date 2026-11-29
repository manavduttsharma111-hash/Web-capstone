import { Router } from 'express';
import DoseLog from '../models/DoseLog.js';
import Medicine from '../models/Medicine.js';
import Member from '../models/Member.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

function dayBounds() {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(start); end.setDate(end.getDate() + 1);
  return { start, end };
}

router.get('/today', async (req, res, next) => {
  try {
    const members = await Member.find(req.user.role === 'caregiver' ? { caregiver: req.user._id } : { owner: req.user._id }).select('_id');
    const ids = members.map(m => m._id);
    const medicines = await Medicine.find({ member: { $in: ids }, active: true }).populate('member', 'name');
    const { start, end } = dayBounds();
    const entries = [];
    for (const med of medicines) {
      const medStart = new Date(med.startDate); medStart.setHours(0,0,0,0);
      if (medStart > start || (med.endDate && new Date(med.endDate) < start)) continue;
      for (const time of med.times) {
        const [h, m] = time.split(':').map(Number);
        const scheduledAt = new Date(start); scheduledAt.setHours(h, m, 0, 0);
        let log = await DoseLog.findOne({ medicine: med._id, scheduledAt });
        if (!log) {
          try { log = await DoseLog.create({ medicine: med._id, member: med.member._id, scheduledAt }); }
          catch { log = await DoseLog.findOne({ medicine: med._id, scheduledAt }); }
        }
        entries.push({ ...log.toObject(), medicine: { _id: med._id, name: med.name, dose: med.dose, stock: med.stock, unitsPerDose: med.unitsPerDose }, member: med.member });
      }
    }
    entries.sort((a,b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
    res.json(entries);
  } catch (e) { next(e); }
});

router.patch('/:id/taken', async (req, res, next) => {
  try {
    if (req.user.role !== 'patient') return res.status(403).json({ message: 'Caregiver view is read-only' });
    const log = await DoseLog.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Dose not found' });
    const member = await Member.findOne({ _id: log.member, owner: req.user._id });
    if (!member) return res.status(403).json({ message: 'Not allowed' });
    if (log.status === 'taken') return res.json({ message: 'Dose was already marked taken', log });
    const med = await Medicine.findById(log.medicine);
    if (!med) return res.status(404).json({ message: 'Medicine not found' });
    if (med.stock < med.unitsPerDose) return res.status(400).json({ message: 'Not enough stock. Update stock before marking this dose.' });
    med.stock -= med.unitsPerDose;
    log.status = 'taken'; log.takenAt = new Date(); log.stockDeducted = true;
    await Promise.all([med.save(), log.save()]);
    res.json({ message: 'Dose marked taken and stock updated', log, remainingStock: med.stock });
  } catch (e) { next(e); }
});
export default router;
