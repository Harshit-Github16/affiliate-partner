import mongoose from 'mongoose';

const IntegrationLogSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    direction: {
      type: String,
      enum: ['sdk', 's2s'],
      required: true,
      index: true, },
    endpoint: { type: String, required: true },
    method: { type: String, required: true },
    eventId: { type: String, default: null, index: true },
    statusCode: { type: Number, required: true },
    success: { type: Boolean, required: true, index: true },
    errorMessage: { type: String, default: '' },
    ipAddress: { type: String, default: '' },
    latencyMs: { type: Number, default: 0 },
    requestSummary: { type: mongoose.Schema.Types.Mixed, default: {} },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), }, },
  { timestamps: true }
);

IntegrationLogSchema.index({ companyId: 1, createdAt: -1 });
IntegrationLogSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.IntegrationLog ||
  mongoose.model('IntegrationLog', IntegrationLogSchema);
