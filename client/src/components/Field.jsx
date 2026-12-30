import { useId, useState } from 'react';

export default function Field({ label, hint, error, type = 'text', multiline = false, ...input }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const note = error || hint;
  const Control = multiline ? 'textarea' : 'input';

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <div className="relative">
        <Control
          id={id}
          {...(multiline ? { rows: 3 } : { type: isPassword && visible ? 'text' : type })}
          className={`field-input ${isPassword ? 'pr-20' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 px-4 font-medium text-mist hover:text-paper"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-base ${error ? 'text-coral' : 'text-mist'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
