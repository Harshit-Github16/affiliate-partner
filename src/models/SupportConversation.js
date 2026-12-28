import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['visitor', 'admin'], required: true },
  text: { type: String, required: true, maxlength: 2000 },
  sentAt: { type: Date, default: Date.now },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { _id: true });
const SupportConversationSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true, select: false },
  notificationEmail: { type: String, default: null, select: false },
  pendingEmail: { type: String, default: null, select: false },
  emailCodeHash: { type: String, default: null, select: false },
  emailCodeExpiresAt: { type: Date, default: null, select: false },
  emailCodeAttempts: { type: Number, default: 0, select: false },
  status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
  messages: { type: [MessageSchema], default: [] },
  lastMessageAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true });
export default mongoose.models.SupportConversation || mongoose.model('SupportConversation', SupportConversationSchema);
