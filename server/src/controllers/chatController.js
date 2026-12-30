import * as chatService from '../services/chatService.js';

export async function history(req, res) {
  res.json({ messages: await chatService.getHistory(req.user._id) });
}

export async function ask(req, res) {
  res.status(201).json({ messages: await chatService.ask(req.user, req.body.message) });
}

export async function clear(req, res) {
  await chatService.clearHistory(req.user._id);
  res.status(204).end();
}
