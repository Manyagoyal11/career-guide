import { motion } from 'framer-motion';

export function FullPageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status">
      <div className="w-48 text-center">
        <svg viewBox="0 0 192 16" aria-hidden="true">
          <path d="M8 8H184" stroke="var(--rule)" strokeWidth="4" />
          {[8, 96, 184].map((x) => (
            <circle key={x} cx={x} cy="8" r="5" fill="var(--ink)" stroke="var(--mist)" strokeWidth="2.5" />
          ))}
          <motion.circle
            cy="8"
            r="5"
            fill="var(--amber)"
            initial={{ cx: 8 }}
            animate={{ cx: 184 }}
            transition={{ duration: 1.1, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          />
        </svg>
        <p className="mt-4 text-mist">Checking your login</p>
      </div>
    </div>
  );
}

export function FullPageError({ message, onRetry }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-5">
      <h1 className="text-3xl">Service is paused</h1>
      <p className="text-mist" role="alert">
        {message}
      </p>
      <div>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    </main>
  );
}
