import mongoose from 'mongoose';

const DemoRequestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true },
  mobile: { type: String, trim: true, default: '', maxlength: 24 },
  audience: { type: String, enum: ['company', 'partner'], required: true },
  companyName: { type: String, trim: true, default: '', maxlength: 140 },
  message: { type: String, trim: true, default: '', maxlength: 2000 },
  status: { type: String, enum: ['new', 'contacted', 'resolved'], default: 'new', index: true },
}, { timestamps: true });

export default mongoose.models.DemoRequest || mongoose.model('DemoRequest', DemoRequestSchema);
