import mongoose from 'mongoose';
import { COMMISSION_TYPE } from '@/lib/constants';

const CommissionRuleSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    programId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyProgram', default: null },
    partnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', default: null, index: true },
    planId: { type: String, trim: true, default: null },
    eventType: {
      type: String,
      enum: ['purchase', 'renewal', 'all'],
      default: 'all', },
    commissionType: {
      type: String,
      enum: Object.values(COMMISSION_TYPE),
      required: true, },
    commissionValue: { type: Number, required: true, min: 0 },
    priority: { type: Number, default: 10, min: 1, max: 1000 },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, },
  { timestamps: true }
);

CommissionRuleSchema.index({ companyId: 1, isActive: 1, priority: -1 });

export default mongoose.models.CommissionRule ||
  mongoose.model('CommissionRule', CommissionRuleSchema);
