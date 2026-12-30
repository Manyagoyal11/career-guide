import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import Field from '../components/Field.jsx';
import FormError from '../components/FormError.jsx';
import { APP_NAME } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAuthForm } from '../lib/useAuthForm.js';
import { validateLogin } from '../lib/validators.js';

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const { bind, busy, formError, formProps } = useAuthForm({
    initial: { email: '', password: '' },
    validate: validateLogin,
    submit: login,
  });

  return (
    <AuthLayout>
      <title>{`Log in | ${APP_NAME}`}</title>
      <h1 className="text-3xl">Log in</h1>
      <p className="mt-2 text-mist">Pick up where you left off.</p>

      <form {...formProps} className="mt-7 grid gap-5">
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Password" type="password" autoComplete="current-password" {...bind('password')} />
        <FormError>{formError}</FormError>
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Logging in' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-mist">
        New here?{' '}
        <Link to="/register" state={location.state} className="text-link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
