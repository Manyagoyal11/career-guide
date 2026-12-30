import { useState } from 'react';
import BarList from '../components/BarList.jsx';
import { PageError, PageLoader } from '../components/PageState.jsx';
import { APP_NAME } from '../config.js';
import { useLoad } from '../lib/useLoad.js';

const students = (n) => `${n} ${n === 1 ? 'student' : 'students'}`;
const WEIGHT = { 3: 'Core, 3 points', 2: 'Important, 2 points', 1: 'Useful, 1 point' };

export default function Insights() {
  const stats = useLoad('/analytics');
  const careers = useLoad('/careers/roles');
  const [slug, setSlug] = useState('');

  const failed = [stats, careers].find((x) => x.status === 'error');
  if (failed) return <PageError error={failed.error} onRetry={failed.reload} />;
  if (stats.status === 'loading' || careers.status === 'loading') return <PageLoader label="Counting" />;

  const { totals, popularRoles, inDemandSkills, commonGaps } = stats.data;
  const { roles } = careers.data;
  const role = roles.find((r) => r.slug === slug) ?? roles[0];

  return (
    <>
      <title>{`Insights | ${APP_NAME}`}</title>
      <h1 className="page-title">What students choose, and what they lack</h1>
      <p className="mt-3 max-w-[65ch] text-lg text-mist">
        {totals.profiles === 0
          ? 'No student has saved a profile yet.'
          : `Counted from ${totals.profiles} student ${totals.profiles === 1 ? 'profile' : 'profiles'}. ${totals.withCareer} chose a career.`}
        {totals.samples > 0 && ` ${totals.samples} of these are made-up sample profiles for the demo.`}
      </p>

      <div className="mt-10 grid gap-x-14 gap-y-12 lg:grid-cols-2">
        <BarList title="Careers students choose" note="Students who picked each career as their goal." data={popularRoles} describe={students} />
        <BarList title="Skills they lack most" note="Students missing this skill for the career they picked." data={commonGaps} describe={students} />
        <BarList
          title="Skills most careers ask for"
          note={`How many of our ${roles.length} careers list each skill. This is our own catalogue, not a job market survey.`}
          data={inDemandSkills}
          describe={(n) => `${n} of ${roles.length} careers`}
          max={roles.length}
        />
        <div>
          <label className="mb-6 block font-medium">
            Career
            <select className="field-input mt-1.5" value={role.slug} onChange={(e) => setSlug(e.target.value)}>
              {roles.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.title}
                </option>
              ))}
            </select>
          </label>
          <BarList
            title={`Skill points for ${role.title}`}
            note="Points each skill adds to the match score."
            data={role.skills.map((s) => ({ name: s.skill, value: s.weight }))}
            describe={(n) => WEIGHT[n]}
            max={3}
          />
        </div>
      </div>
    </>
  );
}
