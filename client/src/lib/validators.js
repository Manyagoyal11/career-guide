// Quick checks for instant feedback. The server repeats them and has the final say.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailError = (email) => {
  if (!email.trim()) return 'Enter your email address.';
  if (!EMAIL.test(email.trim())) return 'Enter a valid email, like asha@college.edu.';
  return undefined;
};

const onlyErrors = (fields) => Object.fromEntries(Object.entries(fields).filter(([, message]) => message));

export function validateLogin({ email, password }) {
  return onlyErrors({
    email: emailError(email),
    password: password ? undefined : 'Enter your password.',
  });
}

export function validateRegister({ name, email, password }) {
  let passwordError;
  if (password.length < 8) passwordError = 'Password needs at least 8 characters.';
  else if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    passwordError = 'Password needs at least one letter and one number.';
  }
  return onlyErrors({
    name: name.trim().length < 2 ? 'Name needs at least 2 characters.' : undefined,
    email: emailError(email),
    password: passwordError,
  });
}
