import mongoose from 'mongoose';
import { COMMISSION_TYPE } from '@/lib/constants';

const CompanyProgramSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 1000 },
    planId: { type: String, trim: true, default: null },
    commissionType: {
      type: String,
      enum: Object.values(COMMISSION_TYPE),
      required: true,
      default: COMMISSION_TYPE.PERCENTAGE, },
    // Percentage stored in basis points (2000 = 20.00%); fixed stored in integer minor units
    commissionValue: { type: Number, required: true, min: 0 },
    renewalCommissionType: {
      type: String,
      enum: [...Object.values(COMMISSION_TYPE), null],
      default: null, },
    renewalCommissionValue: { type: Number, default: null, min: 0 },
    eligibleEvents: {
      type: [String],
      default: ['purchase', 'renewal'], },
    isDefault: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true }, },
  { timestamps: true }
);

CompanyProgramSchema.index({ companyId: 1, isActive: 1 });

export default mongoose.models.CompanyProgram ||
  mongoose.model('CompanyProgram', CompanyProgramSchema);
