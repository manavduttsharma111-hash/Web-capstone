import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  name: { type: String, required: true, trim: true },
  instructions: { type: String, default: '' },
  dose: { type: String, required: true },
  times: [{ type: String, required: true }], // 24-hour HH:mm values
  startDate: { type: Date, required: true },
  endDate: { type: Date, default: null },
  stock: { type: Number, required: true, min: 0 },
  unitsPerDose: { type: Number, default: 1, min: 1 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Medicine', medicineSchema);
