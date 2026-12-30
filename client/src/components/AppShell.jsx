import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormError from './FormError.jsx';
import Logo from './Logo.jsx';
import { PageLoader } from './PageState.jsx';

const PAGES = [
  ['/home', 'Home'],
  ['/profile', 'Profile'],
  ['/careers', 'Careers'],
  ['/roadmap', 'Roadmap'],
  ['/insights', 'Insights'],
  ['/chat', 'Ask'],
];

export default function AppShell() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleLogout = async () => {
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(`You are still logged in. ${err.message}`);
    }
  };

  return (
    <div className="min-h-dvh">
      <header className="glass sticky top-0 z-20 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 py-3 sm:px-8">
          <Link to="/home">
            <Logo />
          </Link>
          <button type="button" className="btn-quiet lg:hidden" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="site-nav" aria-label="Main" className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-1 pt-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:pt-0`}>
            {PAGES.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `border-l-4 px-3 py-2 font-medium lg:border-b-4 lg:border-l-0 lg:px-2.5 lg:py-1.5 ${
                    isActive ? 'border-amber text-paper' : 'border-transparent text-mist hover:text-paper'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <button type="button" className="btn-quiet mt-2 lg:mt-0 lg:ml-3" onClick={handleLogout}>
              Log out
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <FormError>{error}</FormError>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
