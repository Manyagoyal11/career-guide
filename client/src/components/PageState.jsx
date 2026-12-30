import { Link } from 'react-router-dom';

export function PageLoader({ label = 'Loading' }) {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">{label}</span>
      <div className="skeleton h-11 w-3/5" />
      <div className="skeleton h-5 w-2/5" />
      <div className="skeleton mt-6 h-24" />
      <div className="skeleton h-24" />
      <div className="skeleton h-24" />
    </div>
  );
}

export function Notice({ title, children, action }) {
  return (
    <section className="max-w-xl border-l-4 border-amber py-1 pl-6">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-3 text-lg text-mist">{children}</p>
      <div className="mt-6">{action}</div>
    </section>
  );
}

/** Turns an API error into the next useful step. */
export function PageError({ error, onRetry }) {
  if (error.code === 'PROFILE_MISSING') {
    return (
      <Notice title="Add your profile first" action={<Link to="/profile" className="btn-primary">Create my profile</Link>}>
        This page compares your skills with real job roles, so it needs to know your skills.
      </Notice>
    );
  }
  if (error.code === 'TARGET_MISSING') {
    return (
      <Notice title="Choose a career first" action={<Link to="/careers" className="btn-primary">See my matches</Link>}>
        A roadmap covers the skills one career needs that you do not have yet.
      </Notice>
    );
  }
  return (
    <div role="alert">
      <Notice title="This page did not load" action={<button type="button" className="btn-primary" onClick={onRetry}>Try again</button>}>
        {error.message}
      </Notice>
    </div>
  );
}
