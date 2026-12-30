import { useId, useState } from 'react';

/** A list of short words. Enter or a comma adds one; pasting "a, b, c" adds three. */
export default function TagInput({ label, hint, error, items, onChange, max }) {
  const id = useId();
  const [text, setText] = useState('');

  const add = (raw) => {
    const have = new Set(items.map((s) => s.toLowerCase()));
    const fresh = [];
    for (const word of raw.split(/[,\n]/).map((s) => s.trim().slice(0, 50)).filter(Boolean)) {
      if (!have.has(word.toLowerCase())) {
        have.add(word.toLowerCase());
        fresh.push(word);
      }
    }
    if (fresh.length > 0) onChange([...items, ...fresh].slice(0, max));
    setText('');
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {items.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="flex items-center rounded-full border border-(--field-line) pl-3.5">
              <span className="break-all">{item}</span>
              <button
                type="button"
                className="grid size-9 place-items-center rounded-full text-mist hover:text-coral"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(items.filter((s) => s !== item))}
              >
                <svg viewBox="0 0 12 12" className="size-3" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M1 1l10 10M11 1L1 11" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          className="field-input"
          value={text}
          enterKeyHint="done"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-note`}
          onChange={(e) => (/[,\n]/.test(e.target.value) ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              add(text);
            }
          }}
          onBlur={() => add(text)}
        />
        <button type="button" className="btn-quiet shrink-0" onClick={() => add(text)}>
          Add
        </button>
      </div>
      <p id={`${id}-note`} className={`mt-1.5 text-base ${error ? 'text-coral' : 'text-mist'}`}>
        {error || hint}
      </p>
    </div>
  );
}
