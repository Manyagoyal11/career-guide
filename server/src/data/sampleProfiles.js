import mongoose from 'mongoose';
import { Profile } from '../models/Profile.js';
import { expandSkills, normalizeSkills } from '../utils/skills.js';

// [chosen career, skills]. Invented data for demos.
const SAMPLES = [
  ['full-stack-developer', 'HTML, CSS, JavaScript, React, Git'],
  ['full-stack-developer', 'HTML, CSS, JS, Node, Express, MongoDB'],
  ['full-stack-developer', 'HTML, CSS, Bootstrap, JavaScript, MySQL'],
  ['full-stack-developer', 'JavaScript, ReactJS, NodeJS, MongoDB, GitHub, REST API'],
  ['full-stack-developer', 'HTML, CSS, Python, Django, SQL'],
  ['full-stack-developer', 'HTML, CSS, JavaScript, React, Tailwind, Git'],
  ['java-developer', 'Core Java, SQL, HTML, CSS'],
  ['java-developer', 'Java, MySQL, Git'],
  ['java-developer', 'Java, Spring Boot, MySQL, GitHub'],
  ['java-developer', 'Java 8, Oracle, C, C++'],
  ['java-developer', 'Java, Hibernate, SQL, Maven'],
  ['data-analyst', 'Excel, SQL, Python'],
  ['data-analyst', 'MS Excel, Power BI, SQL'],
  ['data-analyst', 'Python, Pandas, NumPy, Matplotlib'],
  ['data-analyst', 'Advanced Excel, Statistics, Tableau'],
  ['data-analyst', 'Excel, MySQL, Power BI, Python'],
  ['frontend-developer', 'HTML, CSS, JavaScript'],
  ['frontend-developer', 'HTML5, CSS3, JavaScript, React, Git'],
  ['frontend-developer', 'HTML, CSS, Bootstrap, Responsive Web Design'],
  ['machine-learning-engineer', 'Python, NumPy, Pandas, sklearn, ML'],
  ['machine-learning-engineer', 'Python, Statistics, SQL'],
  ['devops-engineer', 'Linux, Git, AWS, Python'],
  ['android-developer', 'Java, Kotlin, Android Studio, GitHub'],
  ['qa-automation-engineer', 'Java, Selenium, SQL'],
];

export async function removeSampleProfiles() {
  return (await Profile.deleteMany({ isSample: true })).deletedCount;
}

export async function addSampleProfiles() {
  await removeSampleProfiles();
  await Profile.insertMany(
    SAMPLES.map(([targetRole, list]) => {
      const skills = normalizeSkills(list.split(','));
      return { user: new mongoose.Types.ObjectId(), targetRole, skills, matchSkills: expandSkills(skills), isSample: true };
    }),
  );
  return SAMPLES.length;
}
