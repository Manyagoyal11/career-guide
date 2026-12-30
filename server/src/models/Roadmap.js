import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true },
    weeks: Number,
    why: String,
    topics: [String],
    practice: String,
    done: { type: Boolean, default: false },
  },
  { _id: false },
);

const roadmapSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true },
    // 'ai' = written by Gemini, 'standard' = built from our own data when AI was not available
    source: { type: String, enum: ['ai', 'standard'], required: true },
    steps: [stepSchema],
  },
  { timestamps: true },
);
roadmapSchema.index({ user: 1, role: 1 }, { unique: true });

export const Roadmap = mongoose.model('Roadmap', roadmapSchema);
