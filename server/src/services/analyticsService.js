import { Profile } from '../models/Profile.js';
import { Role } from '../models/Role.js';

const TOP = 8;

/** How many students chose each career. */
const popularRoles = () =>
  Profile.aggregate([
    { $match: { targetRole: { $ne: null } } },
    { $group: { _id: '$targetRole', students: { $sum: 1 } } },
    { $lookup: { from: 'roles', localField: '_id', foreignField: 'slug', as: 'role' } },
    { $unwind: '$role' },
    { $project: { _id: 0, name: '$role.title', value: '$students' } },
    { $sort: { value: -1, name: 1 } },
  ]);

/** Skills that the most careers in our catalogue ask for. */
const inDemandSkills = () =>
  Role.aggregate([
    { $unwind: '$skills' },
    { $group: { _id: '$skills.skill', roles: { $sum: 1 }, weight: { $sum: '$skills.weight' } } },
    { $sort: { roles: -1, weight: -1, _id: 1 } },
    { $limit: TOP },
    { $project: { _id: 0, name: '$_id', value: '$roles' } },
  ]);

/** Skills that students most often lack for the career they chose. */
const commonGaps = () =>
  Profile.aggregate([
    { $match: { targetRole: { $ne: null } } },
    { $lookup: { from: 'roles', localField: 'targetRole', foreignField: 'slug', as: 'role' } },
    { $unwind: '$role' },
    { $project: { missing: { $setDifference: ['$role.skills.skill', '$matchSkills'] } } },
    { $unwind: '$missing' },
    { $group: { _id: '$missing', students: { $sum: 1 } } },
    { $sort: { students: -1, _id: 1 } },
    { $limit: TOP },
    { $project: { _id: 0, name: '$_id', value: '$students' } },
  ]);

const totals = async () => {
  const [row] = await Profile.aggregate([
    {
      $group: {
        _id: null,
        profiles: { $sum: 1 },
        samples: { $sum: { $cond: ['$isSample', 1, 0] } },
        withCareer: { $sum: { $cond: [{ $ne: ['$targetRole', null] }, 1, 0] } },
      },
    },
    { $project: { _id: 0 } },
  ]);
  return row ?? { profiles: 0, samples: 0, withCareer: 0 };
};

export async function getAnalytics() {
  const [counts, popular, demand, gaps] = await Promise.all([totals(), popularRoles(), inDemandSkills(), commonGaps()]);
  return { totals: counts, popularRoles: popular, inDemandSkills: demand, commonGaps: gaps };
}
