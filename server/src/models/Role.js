import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  summary: { type: String, required: true },
  skills: [{ _id: false, skill: { type: String, required: true }, weight: { type: Number, required: true, min: 1, max: 3 } }],
});

export const Role = mongoose.model('Role', roleSchema);
