import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import Field from '../components/Field.jsx';
import FormError from '../components/FormError.jsx';
import { APP_NAME } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAuthForm } from '../lib/useAuthForm.js';
import { validateRegister } from '../lib/validators.js';

export default function Register() {
  const { register } = useAuth();
  const location = useLocation();
  const { bind, busy, formError, formProps } = useAuthForm({
    initial: { name: '', email: '', password: '' },
    validate: validateRegister,
    submit: register,
  });

  return (
    <AuthLayout>
      <title>{`Create an account | ${APP_NAME}`}</title>
      <h1 className="text-3xl">Create an account</h1>
      <p className="mt-2 text-mist">It keeps your profile and progress in one place.</p>

      <form {...formProps} className="mt-7 grid gap-5">
        <Field label="Full name" autoComplete="name" maxLength={60} {...bind('name')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          {...bind('password')}
        />
        <FormError>{formError}</FormError>
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Creating account' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-mist">
        Already registered?{' '}
        <Link to="/login" state={location.state} className="text-link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
