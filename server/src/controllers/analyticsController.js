import { getAnalytics } from '../services/analyticsService.js';

export async function overview(_req, res) {
  res.json(await getAnalytics());
}
