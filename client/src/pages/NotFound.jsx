import { Link } from 'react-router-dom';
import { APP_NAME } from '../config.js';

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-5">
      <title>{`Page not found | ${APP_NAME}`}</title>
      <h1 className="text-3xl">No stop at this address</h1>
      <p className="text-mist">The page may have moved, or the link has a typo.</p>
      <div>
        <Link to="/home" className="btn-primary inline-flex items-center">
          Go to home
        </Link>
      </div>
    </main>
  );
}
