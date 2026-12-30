import { z } from 'zod';

export const LIMITS = { skill: 50, skills: 60, interests: 15, text: 120, description: 600, rows: 12 };

const text = z.string().trim().max(LIMITS.text, `Use at most ${LIMITS.text} characters.`).default('');
const description = z.string().trim().max(LIMITS.description, `Use at most ${LIMITS.description} characters.`).default('');
const needed = (message) => z.string({ error: message }).trim().min(1, message).max(LIMITS.text, `Use at most ${LIMITS.text} characters.`);
const word = z.string().trim().min(1).max(LIMITS.skill, `Use at most ${LIMITS.skill} characters for one item.`);
const rows = (shape) => z.array(z.object(shape)).max(LIMITS.rows, `Add at most ${LIMITS.rows} entries.`).default([]);

export const profileSchema = z.object({
  skills: z.array(word, { error: 'Add at least one skill.' }).min(1, 'Add at least one skill.').max(LIMITS.skills, `Add at most ${LIMITS.skills} skills.`),
  education: rows({ degree: needed('Enter the degree or class.'), institution: text, year: text }),
  projects: rows({ title: needed('Enter the project name.'), description }),
  experience: rows({ title: needed('Enter the job title.'), company: text, duration: text, description }),
  interests: z.array(word).max(LIMITS.interests, `Add at most ${LIMITS.interests} interests.`).default([]),
});

export const targetSchema = z.object({ role: z.string({ error: 'Choose a career.' }).trim().min(1).max(60) });
export const stepSchema = z.object({ skill: z.string().trim().min(1).max(60), done: z.boolean() });
export const chatSchema = z.object({
  message: z.string({ error: 'Type a question.' }).trim().min(1, 'Type a question.').max(1000, 'Keep the question under 1,000 characters.'),
});
