import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import SkillMap from '../components/SkillMap.jsx';
import { APP_NAME } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

// A worked example with the real Java Developer weights from the server.
const EXAMPLE = [
  ['Java', 3, true],
  ['Spring Boot', 3, false],
  ['SQL', 3, true],
  ['REST APIs', 2, false],
  ['JPA and Hibernate', 2, false],
  ['Git', 2, true],
  ['Maven', 1, false],
  ['JUnit', 1, false],
  ['Docker', 1, false],
];
const total = EXAMPLE.reduce((sum, [, w]) => sum + w, 0);
const have = EXAMPLE.reduce((sum, [, w, known]) => sum + (known ? w : 0), 0);

const CAREERS = [
  ['Full Stack Developer', 'JavaScript, React, Node.js'],
  ['Java Developer', 'Java, Spring Boot, SQL'],
  ['Frontend Developer', 'HTML, CSS, JavaScript, React'],
  ['Data Analyst', 'SQL, Excel'],
  ['Machine Learning Engineer', 'Python, Machine Learning, Statistics'],
  ['DevOps Engineer', 'Linux, Docker, CI/CD'],
  ['Android Developer', 'Kotlin, Jetpack Compose, Android SDK'],
  ['QA Automation Engineer', 'Selenium, Java'],
];

export default function Landing() {
  const { user } = useAuth();
  const [known, setKnown] = useState(() => new Set());
  const start = user ? ['/home', 'Open my journey'] : ['/register', 'Create an account'];

  const toggle = (name) =>
    setKnown((old) => {
      const next = new Set(old);
      if (!next.delete(name)) next.add(name);
      return next;
    });

  return (
    <div className="overflow-x-clip">
      <title>{`${APP_NAME} | Find your career line`}</title>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <Logo />
        <Link to={user ? '/home' : '/login'} className="btn-quiet">
          {user ? 'Open app' : 'Log in'}
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-20 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-4">
          <div>
            <h1 className="text-[clamp(2.4rem,1.5rem+3.6vw,4.1rem)]">Every career is a line. Find the stops you have left.</h1>
            <p className="mt-6 max-w-[48ch] text-xl text-mist">
              Upload your resume. See how closely you match 8 tech careers, which skills are missing, and what to learn next.
            </p>
            <Link to={start[0]} className="btn-primary mt-8">
              {start[1]}
            </Link>
          </div>
          <div>
            <p className="mb-4 text-lg">Tap the skills you already have.</p>
            <SkillMap className="w-full max-w-xl" known={known} onToggle={toggle} />
          </div>
        </section>

        <section className="border-y border-rule bg-raised">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
            <div>
              <h2 className="text-3xl lg:text-4xl">The score is arithmetic, not a guess</h2>
              <p className="mt-5 max-w-[55ch] text-lg text-mist">
                Each career lists its skills with points: 3 for core, 2 for important, 1 for useful. Your match is the points you have, divided by the total. The same resume always gets the same score.
              </p>
              <p className="mt-5 max-w-[55ch] text-lg text-mist">
                AI does the reading and writing: it finds skills in your PDF, explains each roadmap step and answers questions. It never sets the score.
              </p>
            </div>
            <div>
              <table className="w-full text-left">
                <caption className="mb-3 text-left font-semibold">Example: Java, SQL and Git, compared with Java Developer</caption>
                <tbody>
                  {EXAMPLE.map(([skill, weight, yes]) => (
                    <tr key={skill} className="border-b border-rule">
                      <th scope="row" className={`py-2 font-normal ${yes ? '' : 'text-mist'}`}>
                        {skill}
                      </th>
                      <td className={`py-2 text-right tabular-nums ${yes ? '' : 'text-mist'}`}>{yes ? `${weight} of ${weight}` : `0 of ${weight}`}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row" className="pt-4 text-xl font-semibold">
                      Match
                    </th>
                    <td className="pt-4 text-right text-xl font-semibold text-amber tabular-nums">
                      {have} of {total}, or {Math.round((have / total) * 100)}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="text-3xl lg:text-4xl">Eight careers you can compare</h2>
          <dl className="mt-8 border-t border-rule">
            {CAREERS.map(([title, core]) => (
              <div key={title} className="grid gap-x-8 border-b border-rule py-4 sm:grid-cols-[20rem_1fr]">
                <dt className="text-xl font-semibold">{title}</dt>
                <dd className="text-lg text-mist">Core skills: {core}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <h2 className="max-w-[22ch] text-3xl lg:text-4xl">Your resume file is not kept</h2>
          <p className="mt-5 max-w-[60ch] text-lg text-mist">
            Google Gemini reads the PDF once and this site then drops it. You see every detail that was found, correct it, and only then save it.
          </p>
          <Link to={start[0]} className="btn-primary mt-8">
            {start[1]}
          </Link>
        </section>
      </main>
      <footer className="border-t border-rule">
        <p className="mx-auto max-w-6xl px-5 py-8 text-mist sm:px-8">{APP_NAME} is a college Software Engineering project. Its suggestions are guidance, not a job guarantee.</p>
      </footer>
    </div>
  );
}
