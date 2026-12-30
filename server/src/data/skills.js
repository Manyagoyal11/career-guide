// The skill catalogue. Every role uses names from this file.
//
// aliases   other spellings that mean the same skill (ReactJS = React)
// implies   skills you must already have to know this one (Spring Boot = Java)
// stage     learning order inside a roadmap, lower comes first
// weeks     rough part-time effort for a beginner
// resources official documentation or courses only. Run "npm run check:links" to test them.

const MDN = 'https://developer.mozilla.org/en-US/docs';
const r = (title, provider, url) => ({ title, provider, url });

export const SKILLS = [
  { name: 'HTML', aliases: ['html5'], stage: 1, weeks: 1, resources: [r('Structuring content with HTML', 'MDN', `${MDN}/Learn_web_development/Core/Structuring_content`)] },
  { name: 'CSS', aliases: ['css3'], stage: 1, weeks: 2, resources: [r('CSS styling basics', 'MDN', `${MDN}/Learn_web_development/Core/Styling_basics`)] },
  { name: 'Responsive Design', aliases: ['responsive web design', 'media queries', 'mobile first design'], stage: 2, weeks: 1, resources: [r('Responsive web design', 'MDN', `${MDN}/Learn_web_development/Core/CSS_layout/Responsive_Design`)] },
  { name: 'JavaScript', aliases: ['js', 'es6', 'ecmascript', 'javascript es6', 'vanilla js', 'vanilla javascript'], stage: 1, weeks: 4, resources: [r('Dynamic scripting with JavaScript', 'MDN', `${MDN}/Learn_web_development/Core/Scripting`)] },
  { name: 'TypeScript', aliases: ['ts'], implies: ['JavaScript'], stage: 3, weeks: 2, resources: [r('The TypeScript Handbook', 'Microsoft', 'https://www.typescriptlang.org/docs/handbook/intro.html')] },
  { name: 'React', aliases: ['reactjs', 'react js', 'react 18', 'react 19'], implies: ['JavaScript'], stage: 3, weeks: 4, resources: [r('Quick start and tutorials', 'React', 'https://react.dev/learn')] },
  { name: 'Accessibility', aliases: ['web accessibility', 'a11y', 'wcag'], stage: 4, weeks: 1, resources: [r('Accessibility on the web', 'MDN', `${MDN}/Learn_web_development/Core/Accessibility`)] },
  { name: 'Node.js', aliases: ['node', 'nodejs', 'node js'], implies: ['JavaScript'], stage: 3, weeks: 3, resources: [r('Introduction to Node.js', 'Node.js', 'https://nodejs.org/learn/getting-started/introduction-to-nodejs')] },
  { name: 'Express', aliases: ['expressjs', 'express js'], implies: ['Node.js'], stage: 4, weeks: 1, resources: [r('Getting started with Express', 'Express', 'https://expressjs.com/en/starter/installing/')] },
  { name: 'REST APIs', aliases: ['rest', 'rest api', 'restful api', 'restful apis', 'restful services', 'restful web services', 'api development', 'api testing', 'postman'], stage: 3, weeks: 1, resources: [r('Overview of HTTP', 'MDN', `${MDN}/Web/HTTP/Guides/Overview`), r('Send your first API request', 'Postman', 'https://learning.postman.com/docs/getting-started/quick-start')] },
  { name: 'MongoDB', aliases: ['mongo', 'mongo db', 'mongodb atlas', 'mongoose'], stage: 4, weeks: 2, resources: [r('Introduction to MongoDB', 'MongoDB University', 'https://learn.mongodb.com/learning-paths/introduction-to-mongodb')] },
  { name: 'SQL', aliases: ['structured query language', 'rdbms', 'sql queries'], stage: 2, weeks: 3, resources: [r('PostgreSQL tutorial: the SQL language', 'PostgreSQL', 'https://www.postgresql.org/docs/current/tutorial.html')] },
  { name: 'Git', aliases: ['github', 'git and github', 'git github', 'gitlab', 'version control'], stage: 1, weeks: 1, resources: [r('Pro Git, the full book', 'Git', 'https://git-scm.com/book/en/v2')] },

  { name: 'Java', aliases: ['core java', 'java 8', 'java 11', 'java 17', 'java 21', 'java se', 'advanced java'], stage: 1, weeks: 6, resources: [r('Learn Java', 'Dev.java', 'https://dev.java/learn/')] },
  { name: 'Spring Boot', aliases: ['springboot', 'spring', 'spring framework', 'spring mvc'], implies: ['Java'], stage: 3, weeks: 4, resources: [r('Building an application with Spring Boot', 'Spring', 'https://spring.io/guides/gs/spring-boot'), r('Building a RESTful web service', 'Spring', 'https://spring.io/guides/gs/rest-service')] },
  { name: 'JPA and Hibernate', aliases: ['jpa', 'hibernate', 'spring data jpa', 'hibernate orm'], implies: ['Java'], stage: 4, weeks: 2, resources: [r('Accessing data with JPA', 'Spring', 'https://spring.io/guides/gs/accessing-data-jpa')] },
  { name: 'Maven', aliases: ['apache maven'], stage: 2, weeks: 1, resources: [r('Building Java projects with Maven', 'Spring', 'https://spring.io/guides/gs/maven')] },
  { name: 'JUnit', aliases: ['junit5', 'junit 4', 'junit testing'], implies: ['Java'], stage: 4, weeks: 1, resources: [r('Testing the web layer', 'Spring', 'https://spring.io/guides/gs/testing-web')] },

  { name: 'Python', aliases: ['python3', 'python 3', 'core python', 'python programming'], stage: 1, weeks: 4, resources: [r('The Python tutorial', 'Python', 'https://docs.python.org/3/tutorial/index.html')] },
  { name: 'NumPy', aliases: ['num py'], implies: ['Python'], stage: 2, weeks: 1, resources: [r('NumPy for absolute beginners', 'NumPy', 'https://numpy.org/doc/stable/user/absolute_beginners.html')] },
  { name: 'Pandas', aliases: ['python pandas'], implies: ['Python'], stage: 3, weeks: 2, resources: [r('Getting started tutorials', 'pandas', 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html')] },
  { name: 'Excel', aliases: ['ms excel', 'microsoft excel', 'advanced excel', 'ms excel advanced'], stage: 1, weeks: 1, resources: [r('Excel practice templates', 'Microsoft', 'https://support.microsoft.com/en-us/office/foundations-experiences/try-it-with-templates')] },
  { name: 'Power BI', aliases: ['powerbi', 'microsoft power bi', 'ms power bi'], stage: 4, weeks: 3, resources: [r('Get started with Microsoft data analytics', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/training/paths/data-analytics-microsoft/')] },
  { name: 'Statistics', aliases: ['stats', 'statistical analysis', 'probability and statistics', 'applied statistics'], stage: 2, weeks: 4, resources: [r('Introductory Statistics 2e, free textbook', 'OpenStax', 'https://openstax.org/details/books/introductory-statistics-2e')] },
  { name: 'Data Visualization', aliases: ['data visualisation'], stage: 4, weeks: 1, resources: [r('Matplotlib quick start', 'Matplotlib', 'https://matplotlib.org/stable/users/explain/quick_start.html')] },
  { name: 'Machine Learning', aliases: ['ml', 'machine learning algorithms'], stage: 4, weeks: 5, resources: [r('Machine Learning Crash Course', 'Google', 'https://developers.google.com/machine-learning/crash-course')] },
  { name: 'scikit-learn', aliases: ['sklearn', 'scikit learn'], implies: ['Python'], stage: 4, weeks: 2, resources: [r('Getting started', 'scikit-learn', 'https://scikit-learn.org/stable/getting_started.html')] },
  { name: 'PyTorch', aliases: ['py torch'], implies: ['Python'], stage: 5, weeks: 4, resources: [r('Learn the basics', 'PyTorch', 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html')] },
  { name: 'FastAPI', aliases: ['fast api'], implies: ['Python'], stage: 5, weeks: 1, resources: [r('Tutorial: user guide', 'FastAPI', 'https://fastapi.tiangolo.com/tutorial/')] },

  { name: 'Linux', aliases: ['ubuntu', 'unix', 'linux command line', 'bash', 'shell scripting', 'linux administration'], stage: 1, weeks: 2, resources: [r('The Linux command line for beginners', 'Ubuntu', 'https://ubuntu.com/tutorials/command-line-for-beginners')] },
  { name: 'Docker', aliases: ['docker compose', 'containerization'], stage: 3, weeks: 2, resources: [r('Get started with Docker containers', 'Docker', 'https://docs.docker.com/get-started/workshop/')] },
  { name: 'Kubernetes', aliases: ['k8s'], implies: ['Docker'], stage: 5, weeks: 4, resources: [r('Learn Kubernetes basics', 'Kubernetes', 'https://kubernetes.io/docs/tutorials/kubernetes-basics/')] },
  { name: 'AWS', aliases: ['amazon web services', 'aws cloud'], stage: 3, weeks: 4, resources: [r('AWS Cloud Essentials', 'AWS', 'https://aws.amazon.com/getting-started/cloud-essentials/')] },
  { name: 'Terraform', aliases: ['hashicorp terraform'], stage: 5, weeks: 2, resources: [r('Get started with Terraform on AWS', 'HashiCorp', 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started')] },
  { name: 'CI/CD', aliases: ['ci cd', 'continuous integration', 'cicd pipelines'], stage: 4, weeks: 1, resources: [r('Quickstart for GitHub Actions', 'GitHub', 'https://docs.github.com/en/actions/get-started/quickstart')] },
  { name: 'Prometheus', aliases: ['prometheus monitoring'], stage: 5, weeks: 1, resources: [r('First steps with Prometheus', 'Prometheus', 'https://prometheus.io/docs/introduction/first_steps/')] },

  { name: 'Kotlin', aliases: ['kotlin programming'], stage: 1, weeks: 4, resources: [r('A tour of Kotlin', 'Kotlin', 'https://kotlinlang.org/docs/kotlin-tour-welcome.html')] },
  { name: 'Jetpack Compose', aliases: ['compose', 'android jetpack compose'], implies: ['Kotlin'], stage: 3, weeks: 5, resources: [r('Android Basics with Compose', 'Android Developers', 'https://developer.android.com/courses/android-basics-compose/course')] },
  { name: 'Android SDK', aliases: ['android', 'android development', 'android studio', 'android app development'], stage: 4, weeks: 2, resources: [r('Architecture components', 'Android Developers', 'https://developer.android.com/courses/pathways/android-basics-compose-unit-4-pathway-1')] },
  { name: 'Room Database', aliases: ['room', 'room db', 'android room'], stage: 4, weeks: 1, resources: [r('Persist data with Room', 'Android Developers', 'https://developer.android.com/codelabs/basic-android-kotlin-compose-persisting-data-room')] },

  { name: 'Selenium', aliases: ['selenium webdriver'], stage: 3, weeks: 3, resources: [r('Getting started with WebDriver', 'Selenium', 'https://www.selenium.dev/documentation/webdriver/getting_started/')] },
  { name: 'Playwright', aliases: ['microsoft playwright'], stage: 4, weeks: 2, resources: [r('Installation and first test', 'Playwright', 'https://playwright.dev/docs/intro')] },
  { name: 'Web Security Testing', aliases: ['owasp', 'security testing', 'web security'], stage: 5, weeks: 2, resources: [r('Web Security Testing Guide', 'OWASP', 'https://owasp.org/www-project-web-security-testing-guide/')] },

  // Not required by any role, but they prove a skill that is.
  { name: 'Next.js', aliases: ['nextjs', 'next js'], implies: ['React'] },
  { name: 'Redux', aliases: ['redux toolkit'], implies: ['React'] },
  { name: 'Angular', aliases: ['angularjs', 'angular js'], implies: ['JavaScript'] },
  { name: 'Vue.js', aliases: ['vue', 'vuejs', 'vue js'], implies: ['JavaScript'] },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'], implies: ['CSS'] },
  { name: 'Bootstrap', aliases: ['bootstrap 5'], implies: ['CSS'] },
  { name: 'MySQL', aliases: ['my sql'], implies: ['SQL'] },
  { name: 'PostgreSQL', aliases: ['postgres', 'postgre sql'], implies: ['SQL'] },
  { name: 'Oracle Database', aliases: ['oracle', 'oracle db', 'pl sql', 'plsql'], implies: ['SQL'] },
  { name: 'SQL Server', aliases: ['ms sql', 'mssql', 'microsoft sql server'], implies: ['SQL'] },
  { name: 'Django', aliases: ['django rest framework'], implies: ['Python'] },
  { name: 'Flask', aliases: [], implies: ['Python'] },
  { name: 'Matplotlib', aliases: [], implies: ['Python', 'Data Visualization'] },
  { name: 'Seaborn', aliases: [], implies: ['Python', 'Data Visualization'] },
  { name: 'Tableau', aliases: [], implies: ['Data Visualization'] },
  { name: 'Jenkins', aliases: [], implies: ['CI/CD'] },
  { name: 'GitHub Actions', aliases: [], implies: ['CI/CD', 'Git'] },
  { name: 'TensorFlow', aliases: ['tensor flow', 'keras'], implies: ['Python', 'Machine Learning'] },
];
