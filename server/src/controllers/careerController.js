import * as careerService from '../services/careerService.js';

export async function roles(_req, res) {
  res.json({ roles: await careerService.listRoles() });
}

export async function matches(req, res) {
  res.json(await careerService.getMatches(req.user._id));
}

export async function setTarget(req, res) {
  res.json({ targetRole: await careerService.setTargetRole(req.user._id, req.body.role) });
}
