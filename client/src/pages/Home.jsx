import { Link } from 'react-router-dom';
import { PageError, PageLoader } from '../components/PageState.jsx';
import { APP_NAME } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../lib/useLoad.js';

export default function Home() {
  const { data, error, status, reload } = useLoad('/profile');
  if (status === 'loading') return <PageLoader />;
  if (status === 'error') return <PageError error={error} onRetry={reload} />;
  // The roadmap needs a chosen career, so ask for it only then.
  return data.profile?.targetRole ? <WithRoadmap profile={data.profile} /> : <Journey profile={data.profile} />;
}

function WithRoadmap({ profile }) {
  const { data, error, status, reload } = useLoad('/roadmap');
  if (status === 'loading') return <PageLoader />;
  if (status === 'error') return <PageError error={error} onRetry={reload} />;
  return <Journey profile={profile} plan={data} />;
}

function Journey({ profile, plan }) {
  const { user } = useAuth();
  const steps = plan?.roadmap?.steps;
  const done = steps?.filter((s) => s.done).length;

  const stops = [
    { name: 'Account', detail: 'Created.', reached: true },
    {
      name: 'Profile',
      to: '/profile',
      action: 'Add my resume',
      detail: profile ? `${profile.skills.length} skills listed.` : 'Upload your resume, or type your skills.',
      reached: Boolean(profile),
    },
    {
      name: 'Career',
      to: '/careers',
      action: 'See my matches',
      detail: plan ? `${plan.role.title}, ${plan.score}% match.` : 'Compare yourself with 8 roles and choose one.',
      reached: Boolean(plan),
    },
    {
      name: 'Roadmap',
      to: '/roadmap',
      action: steps ? 'Continue my roadmap' : 'Build my roadmap',
      detail: steps ? `${done} of ${steps.length} skills learned.` : 'Learn the missing skills in the right order.',
      reached: Boolean(steps) && done === steps.length,
    },
  ];
  const next = stops.find((s) => !s.reached);

  return (
    <>
      <title>{`Home | ${APP_NAME}`}</title>
      <h1 className="page-title max-w-[24ch] break-words">Hello {user.name}</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-mist">
        {next ? `Next stop: ${next.name.toLowerCase()}. ${next.detail}` : 'You have finished every step on your roadmap. Update your resume with the new skills.'}
      </p>
      <Link to={next?.to ?? '/profile'} className="btn-primary mt-6">
        {next?.action ?? 'Update my profile'}
      </Link>

      <ol className="mt-14 lg:mt-20 lg:grid lg:grid-cols-4">
        {stops.map((stop, i) => (
          <li key={stop.name} className="relative pb-9 pl-11 last:pb-0 lg:pt-11 lg:pr-6 lg:pb-0 lg:pl-0">
            {i < stops.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-3 left-[9px] h-full w-1.5 lg:top-[9px] lg:left-3 lg:h-1.5 lg:w-full ${stops[i + 1].reached || stops[i + 1] === next ? 'bg-amber' : 'bg-track'}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`absolute top-0 left-0 z-10 size-6 rounded-full border-4 ${stop.reached ? 'border-amber bg-amber' : stop === next ? 'border-amber bg-ink' : 'border-mist bg-ink'}`}
            />
            <h2 className="text-xl">
              {stop.to ? (
                <Link to={stop.to} className="hover:text-amber">
                  {stop.name}
                </Link>
              ) : (
                stop.name
              )}
            </h2>
            <p className="mt-1.5 max-w-[34ch] text-mist">{stop.detail}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
