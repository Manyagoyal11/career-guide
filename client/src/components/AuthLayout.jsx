import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import SkillMap from './SkillMap.jsx';

/** The three career lines, oversized, passing behind the glass form panel. */
function BackdropLines() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-30"
      viewBox="0 0 600 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeWidth="26"
      aria-hidden="true"
    >
      <path d="M60 -40 V160 L420 520 V940" stroke="var(--amber)" />
      <path d="M100 -40 V144 L460 504 V940" stroke="var(--coral)" />
      <path d="M140 -40 V128 L640 628" stroke="var(--violet)" />
    </svg>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section className="hidden flex-col gap-8 px-12 py-10 lg:flex xl:px-20">
        <Link to="/" className="w-fit">
          <Logo />
        </Link>
        <h2 className="max-w-[16ch] text-4xl xl:text-5xl">Every career is a line. See which stops you have left.</h2>
        <SkillMap className="max-h-[62vh] w-full max-w-xl" />
      </section>

      <main className="relative isolate flex flex-col overflow-hidden px-5 py-8 sm:px-8 lg:justify-center">
        <BackdropLines />
        <div className="mx-auto mb-8 w-full max-w-md lg:hidden">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
        </div>
        <div className="glass mx-auto w-full max-w-md rounded-xl p-6 sm:p-9">{children}</div>
      </main>
    </div>
  );
}
