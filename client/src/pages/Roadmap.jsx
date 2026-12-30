import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import FormError from '../components/FormError.jsx';
import { Notice, PageError, PageLoader } from '../components/PageState.jsx';
import { APP_NAME } from '../config.js';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function Step({ step, last, onToggle }) {
  const id = useId();
  return (
    <li className="relative pb-12 pl-14 last:pb-0">
      {!last && <span aria-hidden="true" className={`absolute top-4 left-[13px] h-full w-1.5 ${step.done ? 'bg-amber' : 'bg-track'}`} />}
      <input
        id={id}
        type="checkbox"
        checked={step.done}
        onChange={(e) => onToggle(step.skill, e.target.checked)}
        className="peer absolute top-0 left-0 z-10 size-8 cursor-pointer appearance-none rounded-full border-4 border-mist bg-ink checked:border-amber checked:bg-amber hover:border-paper"
      />
      <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute top-2 left-2 z-10 size-4 opacity-0 peer-checked:opacity-100" fill="none" stroke="var(--ink)" strokeWidth="3">
        <path d="M2 8.5l4 4 8-9" />
      </svg>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="text-2xl">
          <label htmlFor={id} className="cursor-pointer">
            {step.skill}
          </label>
        </h2>
        <span className="text-mist">{step.done ? 'Learned' : `about ${plural(step.weeks, 'week')}`}</span>
      </div>
      <p className="mt-2 max-w-[65ch]">{step.why}</p>
      {step.topics.length > 0 && (
        <ol className="mt-4 list-decimal space-y-1 pl-5 marker:text-mist">
          {step.topics.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      )}
      <p className="mt-4 max-w-[65ch]">
        <strong className="font-semibold">Practice:</strong> {step.practice}
      </p>
      <ul className="mt-4 grid gap-1.5">
        {step.resources.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer" className="text-link">
              {r.title}
            </a>{' '}
            <span className="text-mist">by {r.provider}, opens in a new tab</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default function Roadmap() {
  const { data, error, status, reload, setData } = useLoad('/roadmap');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (status === 'loading') return <PageLoader label="Loading your roadmap" />;
  if (status === 'error') return <PageError error={error} onRetry={reload} />;

  const { role, score, roadmap } = data;

  const build = async () => {
    setBusy(true);
    setActionError('');
    try {
      setData(await api('/roadmap', { method: 'POST' }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const withStep = (d, skill, done, newScore) => ({
    ...d,
    score: newScore ?? d.score,
    roadmap: { ...d.roadmap, steps: d.roadmap.steps.map((s) => (s.skill === skill ? { ...s, done } : s)) },
  });

  const toggle = async (skill, done) => {
    if (busy) return;
    setBusy(true); // one change at a time, so the score cannot go out of order
    setActionError('');
    setData(withStep(data, skill, done)); // show it at once, undo if saving fails
    try {
      const result = await api('/roadmap/step', { method: 'PATCH', body: { skill, done } });
      setData(withStep(data, skill, done, result.score));
    } catch (err) {
      setData(data);
      setActionError(`${skill} was not saved. ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  if (!roadmap) {
    return (
      <>
        <title>{`Roadmap | ${APP_NAME}`}</title>
        <Notice
          title={`Plan your way to ${role.title}`}
          action={
            <button type="button" className="btn-primary" disabled={busy} onClick={build}>
              {busy ? 'Building your roadmap. This can take a minute.' : 'Build my roadmap'}
            </button>
          }
        >
          You match {score}% today. The roadmap puts the missing skills in learning order, with a small project and an official guide for each.
        </Notice>
        <div className="mt-6 max-w-xl">
          <FormError>{actionError}</FormError>
        </div>
      </>
    );
  }

  const { steps } = roadmap;
  const left = steps.filter((s) => !s.done);
  const weeks = left.reduce((sum, s) => sum + s.weeks, 0);

  return (
    <>
      <title>{`Roadmap | ${APP_NAME}`}</title>
      <div className="grid gap-12 lg:grid-cols-[1fr_17rem]">
        <div>
          <h1 className="page-title">Your line to {role.title}</h1>
          {steps.length === 0 ? (
            <p className="mt-4 max-w-[60ch] text-lg text-mist">You already have every skill on our list for this role. Work on bigger projects, or compare another career.</p>
          ) : (
            <ol className="mt-10">
              {steps.map((step, i) => (
                <Step key={step.skill} step={step} last={i === steps.length - 1} onToggle={toggle} />
              ))}
            </ol>
          )}
        </div>

        <aside className="order-first lg:order-none">
          <div className="glass rounded-xl p-5 lg:sticky lg:top-24">
            <p className="text-5xl font-bold tabular-nums" style={{ fontStretch: '118%' }}>
              {score}%
            </p>
            <p className="text-mist">match with {role.title}</p>
            {steps.length > 0 && (
              <p className="mt-4" role="status">
                {steps.length - left.length} of {plural(steps.length, 'skill')} learned.
                {left.length > 0 && ` About ${plural(weeks, 'week')} left, part time.`}
              </p>
            )}
            {roadmap.outdated && <p className="mt-4 text-amber">Your profile changed after this plan was made.</p>}
            {roadmap.source === 'standard' && steps.length > 0 && (
              <p className="mt-4 text-mist">This is the standard plan, because the AI was not available. Rebuild it later for a personal one.</p>
            )}
            <button type="button" className="btn-quiet mt-5 w-full" disabled={busy} onClick={build}>
              {busy ? 'Working' : 'Rebuild roadmap'}
            </button>
            <Link to="/careers" className="text-link mt-4 inline-block">
              Change career
            </Link>
            <div className="mt-3">
              <FormError>{actionError}</FormError>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
