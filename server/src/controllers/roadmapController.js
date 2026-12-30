import * as roadmapService from '../services/roadmapService.js';

export async function get(req, res) {
  res.json(await roadmapService.getRoadmap(req.user._id));
}

export async function build(req, res) {
  res.json(await roadmapService.buildRoadmap(req.user._id));
}

export async function setStep(req, res) {
  res.json(await roadmapService.setStepDone(req.user._id, req.body));
}
