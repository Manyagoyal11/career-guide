import { ROLES } from '../data/roles.js';
import { SKILLS } from '../data/skills.js';
import { Role } from '../models/Role.js';
import { Skill } from '../models/Skill.js';

/** Copies src/data into MongoDB. Safe to run many times, so it runs on every start. */
export async function seedCatalog() {
  const learnable = SKILLS.filter((s) => s.resources);
  await Skill.bulkWrite(
    learnable.map(({ name, stage, weeks, resources }) => ({
      updateOne: { filter: { name }, update: { $set: { stage, weeks, resources } }, upsert: true },
    })),
  );
  await Role.bulkWrite(
    ROLES.map(({ slug, ...rest }) => ({
      updateOne: { filter: { slug }, update: { $set: rest }, upsert: true },
    })),
  );
  // Remove roles and skills that were deleted from the data files.
  await Role.deleteMany({ slug: { $nin: ROLES.map((x) => x.slug) } });
  await Skill.deleteMany({ name: { $nin: learnable.map((s) => s.name) } });
}
