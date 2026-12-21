import mongoose from 'mongoose';

const LoginEventSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
  eventId: { type: String, required: true, trim: true },
  externalCustomerId: { type: String, required: true, trim: true },
  occurredAt: { type: Date, required: true },
  visitorId: { type: String, default: '' },
  affiliateCode: { type: String, default: '' },
}, { timestamps: true });

LoginEventSchema.index({ companyId: 1, eventId: 1 }, { unique: true });

export default mongoose.models.LoginEvent || mongoose.model('LoginEvent', LoginEventSchema);
