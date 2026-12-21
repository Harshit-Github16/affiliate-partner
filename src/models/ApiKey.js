import mongoose from 'mongoose';

const ApiKeySchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true, trim: true, default: 'Default Production Key' },
    publishableKey: { type: String, required: true, unique: true, index: true },
    secretKeyHash: { type: String, required: true, unique: true, index: true },
    secretKeyEncrypted: { type: String, required: true, select: false },
    secretKeyMasked: { type: String, required: true },
    isActive: { type: Boolean, default: true, index: true },
    lastUsedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, },
  { timestamps: true }
);

ApiKeySchema.index({ companyId: 1, isActive: 1 });

export default mongoose.models.ApiKey || mongoose.model('ApiKey', ApiKeySchema);
