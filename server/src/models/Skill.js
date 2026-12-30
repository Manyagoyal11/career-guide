import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  stage: { type: Number, default: 5 },
  weeks: { type: Number, default: 1 },
  resources: [{ _id: false, title: String, provider: String, url: String }],
});

export const Skill = mongoose.model('Skill', skillSchema);
