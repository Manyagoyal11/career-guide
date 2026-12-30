import { Role } from '../models/Role.js';
import { AppError } from '../utils/AppError.js';
import { rankRoles } from './matchService.js';
import { requireProfile } from './profileService.js';

export async function listRoles() {
  const roles = await Role.find().sort({ title: 1 }).lean();
  return roles.map(({ slug, title, summary, skills }) => ({ slug, title, summary, skills }));
}

export async function requireRole(slug) {
  const role = await Role.findOne({ slug }).lean();
  if (!role) throw new AppError(404, 'ROLE_NOT_FOUND', 'This career is not in our list.');
  return role;
}

export async function getMatches(userId) {
  const profile = await requireProfile(userId);
  return { targetRole: profile.targetRole, matches: rankRoles(await listRoles(), profile.matchSkills) };
}

export async function setTargetRole(userId, slug) {
  const [profile, role] = await Promise.all([requireProfile(userId), requireRole(slug)]);
  profile.targetRole = role.slug;
  await profile.save();
  return role.slug;
}
