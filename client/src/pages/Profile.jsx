import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageError, PageLoader } from '../components/PageState.jsx';
import ProfileForm, { EMPTY_PROFILE } from '../components/ProfileForm.jsx';
import ResumeUpload from '../components/ResumeUpload.jsx';
import { APP_NAME } from '../config.js';
import { useLoad } from '../lib/useLoad.js';

export default function Profile() {
  const { data, error, status, reload, setData } = useLoad('/profile');
  const [draft, setDraft] = useState(null); // { id, values } from a resume, or an empty form
  const [showUpload, setShowUpload] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  if (status === 'loading') return <PageLoader />;
  if (status === 'error') return <PageError error={error} onRetry={reload} />;

  const saved = data.profile;
  const openDraft = (values, fromResume) => {
    setDraft({ id: Date.now(), values, fromResume });
    setShowUpload(false);
    setJustSaved(false);
    window.scrollTo(0, 0);
  };

  if (!saved && !draft) {
    return (
      <div className="max-w-2xl">
        <title>{`Profile | ${APP_NAME}`}</title>
        <h1 className="page-title">Start with your resume</h1>
        <p className="mt-3 mb-8 text-lg text-mist">We fill in your profile from it. You check everything before it is saved.</p>
        <ResumeUpload onDraft={(d) => openDraft(d, true)} />
        <p className="mt-8">
          No resume yet?{' '}
          <button type="button" className="text-link" onClick={() => openDraft(EMPTY_PROFILE, false)}>
            Fill in the profile yourself
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <title>{`Profile | ${APP_NAME}`}</title>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="page-title">{draft?.fromResume ? 'Check what we found' : 'Your profile'}</h1>
        {saved && !showUpload && (
          <button type="button" className="btn-quiet" onClick={() => setShowUpload(true)}>
            Upload a new resume
          </button>
        )}
      </div>
      <p className="mt-3 mb-8 max-w-[60ch] text-lg text-mist">
        {draft?.fromResume
          ? 'The AI can miss things or read them wrong. Fix anything that is not right, then save.'
          : 'Your skills decide your career matches, so keep this list honest and complete.'}
      </p>
      {justSaved && (
        <p role="status" className="mb-8 border-l-4 border-amber py-1 pl-5">
          Profile saved.{' '}
          <Link to="/careers" className="text-link">
            See my matches
          </Link>
        </p>
      )}
      {showUpload && (
        <div className="mb-10">
          <ResumeUpload onDraft={(d) => openDraft(d, true)} />
        </div>
      )}
      <ProfileForm
        key={draft?.id ?? 'saved'}
        initial={draft?.values ?? saved}
        unsaved={Boolean(draft?.fromResume)}
        onSaved={(profile) => {
          setData({ profile });
          setDraft((d) => d && { ...d, fromResume: false });
          setJustSaved(true);
          window.scrollTo(0, 0);
        }}
      />
    </div>
  );
}
