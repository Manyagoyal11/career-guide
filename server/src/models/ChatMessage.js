import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  from: { type: String, enum: ['student', 'guide'], required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});
chatMessageSchema.index({ user: 1, createdAt: -1 });

export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
