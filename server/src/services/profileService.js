import { Profile } from '../models/Profile.js';
import { Roadmap } from '../models/Roadmap.js';
import { AppError } from '../utils/AppError.js';
import { expandSkills, normalizeSkills } from '../utils/skills.js';

export const findProfile = (userId) => Profile.findOne({ user: userId });

export async function requireProfile(userId) {
  const profile = await findProfile(userId);
  if (!profile) throw new AppError(404, 'PROFILE_MISSING', 'Create your profile first, by resume or by hand.');
  return profile;
}

/** matchSkills = profile skills + finished roadmap steps + everything those prove. */
async function buildMatchSkills(userId, skills) {
  const roadmaps = await Roadmap.find({ user: userId });
  const learned = roadmaps.flatMap((r) => r.steps.filter((s) => s.done).map((s) => s.skill));
  return expandSkills([...skills, ...learned]);
}

export async function saveProfile(userId, input) {
  const skills = normalizeSkills(input.skills);
  const data = { ...input, skills, matchSkills: await buildMatchSkills(userId, skills) };
  return Profile.findOneAndUpdate({ user: userId }, { $set: data }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
}

export async function refreshMatchSkills(profile) {
  profile.matchSkills = await buildMatchSkills(profile.user, profile.skills);
  await profile.save();
}
