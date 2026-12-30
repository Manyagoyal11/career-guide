import { SKILLS } from '../data/skills.js';

/** "React.JS", "react js" and "ReactJS" all become "reactjs". + and # stay, for C++ and C#. */
export const skillKey = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}+#]/gu, '');

const nameByKey = new Map();
const impliesByName = new Map();
for (const skill of SKILLS) {
  impliesByName.set(skill.name, skill.implies ?? []);
  for (const spelling of [skill.name, ...(skill.aliases ?? [])]) nameByKey.set(skillKey(spelling), skill.name);
}

/** Returns our standard name for a skill, or the cleaned text if we do not know it. */
export function normalizeSkill(text) {
  const clean = text.trim().replace(/\s+/g, ' ');
  return nameByKey.get(skillKey(clean)) ?? clean;
}

/** Normalizes a list and removes repeats, keeping the first order. */
export function normalizeSkills(list) {
  const seen = new Map();
  for (const item of list) {
    const name = normalizeSkill(item);
    const key = skillKey(name);
    if (key && !seen.has(key)) seen.set(key, name);
  }
  return [...seen.values()];
}

/** Adds what each skill proves: Spring Boot also gives Java. */
export function expandSkills(list) {
  const all = new Set(list);
  for (const name of all) {
    // A Set visits items added during the loop, so chains (Express > Node.js > JavaScript) work.
    for (const implied of impliesByName.get(name) ?? []) all.add(implied);
  }
  return [...all];
}
