import mongoose from 'mongoose';

const doseLogSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  scheduledAt: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'taken'], default: 'pending' },
  takenAt: { type: Date, default: null },
  stockDeducted: { type: Boolean, default: false }
}, { timestamps: true });

doseLogSchema.index({ medicine: 1, scheduledAt: 1 }, { unique: true });
export default mongoose.model('DoseLog', doseLogSchema);
