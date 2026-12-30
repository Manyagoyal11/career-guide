import * as profileService from '../services/profileService.js';
import { extractResume } from '../services/resumeService.js';

export async function getProfile(req, res) {
  const profile = await profileService.findProfile(req.user._id);
  res.json({ profile: profile?.toPublic() ?? null });
}

export async function extract(req, res) {
  res.json({ draft: await extractResume(req.file.buffer) });
}

export async function saveProfile(req, res) {
  const profile = await profileService.saveProfile(req.user._id, req.body);
  res.json({ profile: profile.toPublic() });
}
