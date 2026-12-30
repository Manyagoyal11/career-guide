import { useRef, useState } from 'react';

/** Shared state for the login and register forms. */
export function useAuthForm({ initial, validate, submit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

  const showErrors = (fields) => {
    setErrors(fields);
    // Move focus to the first field that needs fixing.
    const first = Object.keys(initial).find((name) => fields[name]);
    formRef.current?.elements[first]?.focus();
  };

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target;
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((old) => ({ ...old, [name]: undefined }));
    },
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setFormError('');

    const found = validate(values);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    setBusy(true);
    try {
      await submit(values); // success changes the user, and the router moves on
    } catch (err) {
      if (Object.keys(err.fields ?? {}).length > 0) showErrors(err.fields);
      else setFormError(err.message);
      setBusy(false);
    }
  };

  return { bind, busy, formError, formProps: { ref: formRef, onSubmit, noValidate: true } };
}
