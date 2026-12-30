import mongoose from 'mongoose';
import { ChatMessage } from '../models/ChatMessage.js';
import { Profile } from '../models/Profile.js';
import { Roadmap } from '../models/Roadmap.js';
import { Role } from '../models/Role.js';
import { Skill } from '../models/Skill.js';
import { User } from '../models/User.js';
import { seedCatalog } from '../services/catalogService.js';

export async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  // Build all indexes (unique email, one profile per user) before accepting requests.
  await Promise.all([User, Profile, Roadmap, ChatMessage, Role, Skill].map((model) => model.init()));
  await seedCatalog();
}

export async function disconnectDB() {
  await mongoose.disconnect();
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
