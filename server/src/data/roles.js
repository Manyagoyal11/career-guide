// weight 3 = core (you cannot do the job without it), 2 = important, 1 = useful.
// These weights are our own judgement, not survey data. Edit them here.

const skills = (core, important, useful) => [
  ...core.map((skill) => ({ skill, weight: 3 })),
  ...important.map((skill) => ({ skill, weight: 2 })),
  ...useful.map((skill) => ({ skill, weight: 1 })),
];

export const ROLES = [
  {
    slug: 'full-stack-developer',
    title: 'Full Stack Developer',
    summary: 'Builds both the screens people use and the server and database behind them.',
    skills: skills(['JavaScript', 'React', 'Node.js'], ['HTML', 'CSS', 'Express', 'MongoDB', 'REST APIs', 'Git'], ['SQL', 'TypeScript', 'Docker']),
  },
  {
    slug: 'java-developer',
    title: 'Java Developer',
    summary: 'Writes server applications in Java, often for banks, telecom and large companies.',
    skills: skills(['Java', 'Spring Boot', 'SQL'], ['REST APIs', 'JPA and Hibernate', 'Git'], ['Maven', 'JUnit', 'Docker']),
  },
  {
    slug: 'frontend-developer',
    title: 'Frontend Developer',
    summary: 'Turns designs into fast, usable pages that work on every screen size.',
    skills: skills(['HTML', 'CSS', 'JavaScript', 'React'], ['Responsive Design', 'TypeScript', 'Git'], ['Accessibility', 'REST APIs']),
  },
  {
    slug: 'data-analyst',
    title: 'Data Analyst',
    summary: 'Finds answers in business data and explains them with reports and charts.',
    skills: skills(['SQL', 'Excel'], ['Python', 'Pandas', 'Statistics', 'Power BI'], ['Data Visualization', 'NumPy']),
  },
  {
    slug: 'machine-learning-engineer',
    title: 'Machine Learning Engineer',
    summary: 'Trains models on data and puts them to work inside real products.',
    skills: skills(['Python', 'Machine Learning', 'Statistics'], ['scikit-learn', 'Pandas', 'NumPy', 'PyTorch'], ['SQL', 'FastAPI', 'Docker', 'Git']),
  },
  {
    slug: 'devops-engineer',
    title: 'DevOps Engineer',
    summary: 'Automates how software is built, released and kept running.',
    skills: skills(['Linux', 'Docker', 'CI/CD'], ['AWS', 'Kubernetes', 'Git', 'Terraform'], ['Python', 'Prometheus']),
  },
  {
    slug: 'android-developer',
    title: 'Android Developer',
    summary: 'Builds Android apps with Kotlin and publishes them on the Play Store.',
    skills: skills(['Kotlin', 'Jetpack Compose', 'Android SDK'], ['REST APIs', 'Room Database', 'Git'], ['Java', 'CI/CD']),
  },
  {
    slug: 'qa-automation-engineer',
    title: 'QA Automation Engineer',
    summary: 'Writes tests that catch bugs before users do.',
    skills: skills(['Selenium', 'Java'], ['REST APIs', 'JUnit', 'SQL', 'Git', 'CI/CD'], ['Playwright', 'JavaScript', 'Web Security Testing']),
  },
];
