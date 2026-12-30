import { useId, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import FormError from './FormError.jsx';

const MAX_BYTES = 5 * 1024 * 1024;

export default function ResumeUpload({ onDraft }) {
  const id = useId();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');

  const send = async (file) => {
    if (!file || busy) return;
    setError('');
    if (file.type !== 'application/pdf') return setError('Only PDF files work here. Save your resume as PDF first.');
    if (file.size > MAX_BYTES) return setError('This file is over 5 MB. Export a smaller PDF.');

    const body = new FormData();
    body.append('resume', file);
    setBusy(true);
    try {
      const { draft } = await api('/profile/extract', { method: 'POST', body });
      onDraft(draft);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = ''; // lets the student pick the same file again
    }
  };

  return (
    <div className="grid gap-4">
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          send(e.dataTransfer.files[0]);
        }}
        className={`glass block rounded-xl border-2 border-dashed px-6 py-10 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-amber ${busy ? 'cursor-progress' : 'cursor-pointer'} ${over ? 'border-amber' : 'border-(--field-line) hover:border-paper'}`}
      >
        <input ref={input} id={id} type="file" accept="application/pdf" className="sr-only" disabled={busy} onChange={(e) => send(e.target.files[0])} />
        <span className="block text-xl font-semibold" role="status">
          {busy ? 'Reading your resume. This can take up to a minute.' : 'Choose your resume, or drop it here'}
        </span>
        <span className="mt-1 block text-mist">PDF, up to 5 MB</span>
      </label>
      <FormError>{error}</FormError>
      <p className="max-w-[65ch] text-mist">
        Google Gemini reads the PDF to find your skills. This site does not keep the file, only the details you save.
      </p>
    </div>
  );
}
