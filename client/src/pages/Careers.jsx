import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormError from '../components/FormError.jsx';
import { PageError, PageLoader } from '../components/PageState.jsx';
import StopLine from '../components/StopLine.jsx';
import { APP_NAME } from '../config.js';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const WEIGHT = { 3: 'core', 2: 'important', 1: 'useful' };

function SkillList({ title, items, empty }) {
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-mist">{empty}</p>
      ) : (
        <ul className="mt-2 grid gap-1.5">
          {items.map(({ skill, weight }) => (
            <li key={skill} className="flex justify-between gap-4 border-b border-rule pb-1.5">
              <span>{skill}</span>
              <span className="text-mist">{WEIGHT[weight]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Careers() {
  const navigate = useNavigate();
  const { data, error, status, reload } = useLoad('/careers/matches');
  const [opened, setOpened] = useState(undefined); // undefined = the best match is open
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');

  if (status === 'loading') return <PageLoader label="Comparing your skills" />;
  if (status === 'error') return <PageError error={error} onRetry={reload} />;

  const { matches, targetRole } = data;
  const openSlug = opened === undefined ? matches[0].slug : opened;

  const choose = async (role) => {
    setBusy(true);
    setSaveError('');
    try {
      await api('/careers/target', { method: 'PUT', body: { role } });
      navigate('/roadmap');
    } catch (err) {
      setSaveError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <title>{`Careers | ${APP_NAME}`}</title>
      <h1 className="page-title">How close you are to each career</h1>
      <p className="mt-3 max-w-[65ch] text-lg text-mist">
        Core skills count 3 points, important ones 2, useful ones 1. Your match is the points you have, divided by the points the role needs.
      </p>

      <ol className="mt-10 border-t border-rule">
        {matches.map((m) => {
          const open = m.slug === openSlug;
          return (
            <li key={m.slug} className="border-b border-rule">
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`role-${m.slug}`}
                  onClick={() => setOpened(open ? null : m.slug)}
                  className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-5 text-left hover:text-amber md:grid-cols-[17rem_1fr_5rem]"
                >
                  <span className="text-xl leading-tight">
                    {m.title}
                    {m.slug === targetRole && <span className="mt-1 block text-base font-medium text-amber" style={{ fontStretch: '100%' }}>Your choice</span>}
                  </span>
                  <span className="order-last col-span-2 md:order-none md:col-span-1">
                    <StopLine matched={m.matched} missing={m.missing} />
                  </span>
                  <span className="text-right text-3xl tabular-nums">{m.score}%</span>
                </button>
              </h2>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={`role-${m.slug}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-8 pt-1 pb-8 md:grid-cols-[17rem_1fr_1fr]">
                      <div>
                        <p>{m.summary}</p>
                        <p className="mt-3 text-mist">
                          {m.matchedWeight} of {m.totalWeight} points
                        </p>
                        <button type="button" className="btn-primary mt-5" disabled={busy} onClick={() => choose(m.slug)}>
                          {m.slug === targetRole ? 'Open my roadmap' : 'Choose this career'}
                        </button>
                        <div className="mt-3">
                          <FormError>{saveError}</FormError>
                        </div>
                      </div>
                      <SkillList title="You have" items={m.matched} empty="None of these skills yet. Every career starts here." />
                      <SkillList title="Still to learn" items={m.missing} empty="Nothing. You cover every skill on this list." />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 max-w-[65ch] text-mist">
        The score covers only the skills listed here. It does not measure how well you know them, and it is not a prediction of getting a job.
      </p>
    </>
  );
}
