import { APP_NAME } from '../config.js';

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-2xl font-bold" style={{ fontStretch: '118%' }}>
      <svg viewBox="0 0 28 30" className="h-7 w-auto" aria-hidden="true">
        <path d="M6 1v9l15 11v8" fill="none" stroke="var(--amber)" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="13.5" cy="15.5" r="5" fill="var(--ink)" stroke="var(--paper)" strokeWidth="2.6" />
      </svg>
      {APP_NAME}
    </span>
  );
}
