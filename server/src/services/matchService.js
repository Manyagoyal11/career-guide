/**
 * match % = weight of the skills you have / weight of all skills the role needs * 100
 * This is plain arithmetic in our code. No AI is involved, so the same profile
 * always gets the same score.
 */
export function scoreRole(role, matchSkills) {
  const have = new Set(matchSkills);
  const matched = [];
  const missing = [];
  let matchedWeight = 0;
  let totalWeight = 0;

  for (const { skill, weight } of role.skills) {
    totalWeight += weight;
    if (have.has(skill)) {
      matchedWeight += weight;
      matched.push({ skill, weight });
    } else {
      missing.push({ skill, weight });
    }
  }

  const score = totalWeight === 0 ? 0 : Math.round((matchedWeight / totalWeight) * 100);
  return { score, matchedWeight, totalWeight, matched, missing };
}

export function rankRoles(roles, matchSkills) {
  return roles
    .map((role) => ({
      slug: role.slug,
      title: role.title,
      summary: role.summary,
      ...scoreRole(role, matchSkills),
    }))
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}
