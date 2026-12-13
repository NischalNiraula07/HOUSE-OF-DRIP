import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, default: 'Website inquiry' },
  message: { type: String, required: true },
  status: { type: String, enum: ['New', 'Open', 'Resolved'], default: 'New' },
  supportNotes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema);
