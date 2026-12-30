import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROLES } from '../src/data/roles.js';
import { SKILLS } from '../src/data/skills.js';
import { rankRoles, scoreRole } from '../src/services/matchService.js';
import { expandSkills, normalizeSkill, normalizeSkills, skillKey } from '../src/utils/skills.js';

test('different spellings become one skill', () => {
  for (const s of ['ReactJS', 'react.js', ' React JS ', 'REACT']) assert.equal(normalizeSkill(s), 'React');
  assert.deepEqual(normalizeSkills(['NodeJS', 'node.js', 'Node', 'GitHub', 'git']), ['Node.js', 'Git']);
});

test('similar names stay different', () => {
  assert.equal(normalizeSkill('Java'), 'Java');
  assert.equal(normalizeSkill('Javascript'), 'JavaScript');
  assert.deepEqual(normalizeSkills(['C', 'C++', 'C#']), ['C', 'C++', 'C#']);
});

test('a skill also proves the skills under it', () => {
  assert.deepEqual(expandSkills(['Express']).sort(), ['Express', 'JavaScript', 'Node.js']);
  assert.ok(expandSkills(['MySQL']).includes('SQL'));
});

test('match score = matched weight / total weight * 100', () => {
  const role = { skills: [{ skill: 'A', weight: 3 }, { skill: 'B', weight: 2 }, { skill: 'C', weight: 1 }] };
  const result = scoreRole(role, ['A', 'C', 'Z']);
  assert.equal(result.score, 67); // 4 / 6
  assert.deepEqual(result.missing, [{ skill: 'B', weight: 2 }]);
  assert.equal(scoreRole(role, []).score, 0);
  assert.equal(scoreRole(role, ['A', 'B', 'C']).score, 100);
});

test('roles are ranked by score', () => {
  const ranked = rankRoles(ROLES, expandSkills(['Spring Boot', 'MySQL']));
  assert.equal(ranked[0].slug, 'java-developer');
});

test('catalogue is complete: 8 roles, known skills, https links, no clashing aliases', () => {
  assert.equal(ROLES.length, 8);
  const byName = new Map(SKILLS.map((s) => [s.name, s]));
  for (const role of ROLES) {
    for (const { skill } of role.skills) assert.ok(byName.get(skill)?.resources?.length, `${role.slug}: ${skill}`);
  }
  const owner = new Map();
  for (const skill of SKILLS) {
    for (const implied of skill.implies ?? []) assert.ok(byName.has(implied), implied);
    for (const res of skill.resources ?? []) assert.equal(new URL(res.url).protocol, 'https:');
    for (const spelling of [skill.name, ...(skill.aliases ?? [])]) {
      const key = skillKey(spelling);
      assert.ok(!owner.has(key) || owner.get(key) === skill.name, `alias used twice: ${spelling}`);
      owner.set(key, skill.name);
    }
  }
});
