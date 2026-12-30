import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import Field from './Field.jsx';
import TagInput from './TagInput.jsx';

const SECTIONS = [
  {
    key: 'projects',
    title: 'Projects',
    one: 'a project',
    fields: [['title', 'Project name'], ['description', 'What it does and what you used', true]],
  },
  {
    key: 'experience',
    title: 'Experience',
    one: 'a job or internship',
    fields: [['title', 'Job title'], ['company', 'Company'], ['duration', 'Duration'], ['description', 'What you did', true]],
  },
  {
    key: 'education',
    title: 'Education',
    one: 'a degree or class',
    fields: [['degree', 'Degree or class'], ['institution', 'College or school'], ['year', 'Year']],
  },
];

export const EMPTY_PROFILE = { skills: [], interests: [], projects: [], experience: [], education: [] };
const pick = (p) => Object.fromEntries(Object.keys(EMPTY_PROFILE).map((k) => [k, p[k] ?? []]));

export default function ProfileForm({ initial, unsaved, onSaved }) {
  const [form, setForm] = useState(() => pick(initial));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(unsaved);
  const formRef = useRef(null);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors({});
    setDirty(true);
  };
  const setRow = (key, index, name, value) => set(key, form[key].map((row, i) => (i === index ? { ...row, [name]: value } : row)));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setFormError('');
    setBusy(true);
    try {
      const { profile } = await api('/profile', { method: 'PUT', body: form });
      setForm(pick(profile));
      setDirty(false);
      onSaved(profile);
    } catch (err) {
      setErrors(err.fields);
      setFormError(err.message);
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-12">
      <TagInput
        label="Skills"
        hint="Type one and press Enter, or paste a list with commas."
        error={errors.skills ?? Object.entries(errors).find(([k]) => k.startsWith('skills.'))?.[1]}
        items={form.skills}
        max={60}
        onChange={(v) => set('skills', v)}
      />

      {SECTIONS.map(({ key, title, one, fields }) => (
        <section key={key} aria-label={title}>
          <h2 className="text-2xl">{title}</h2>
          {form[key].map((row, i) => (
            // Rows have no id and are only added at the end, so the index is a stable enough key.
            <fieldset key={i} className="mt-5 grid gap-4 border-l-4 border-track pl-5 sm:grid-cols-2">
              <legend className="sr-only">{`${title} ${i + 1}`}</legend>
              {fields.map(([name, label, long]) => (
                <div key={name} className={long || name === fields[0][0] ? 'sm:col-span-2' : ''}>
                  <Field
                    label={label}
                    multiline={long}
                    maxLength={long ? 600 : 120}
                    value={row[name] ?? ''}
                    error={errors[`${key}.${i}.${name}`]}
                    onChange={(e) => setRow(key, i, name, e.target.value)}
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <button type="button" className="font-medium text-mist underline underline-offset-4 hover:text-coral" onClick={() => set(key, form[key].filter((_, n) => n !== i))}>
                  Remove this entry
                </button>
              </div>
            </fieldset>
          ))}
          {form[key].length < 12 && (
            <button type="button" className="btn-quiet mt-5" onClick={() => set(key, [...form[key], {}])}>
              Add {one}
            </button>
          )}
        </section>
      ))}

      <TagInput label="Interests" hint="For example: web apps, finance, robotics." error={errors.interests} items={form.interests} max={15} onChange={(v) => set('interests', v)} />

      <div className="glass sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3">
        <div className="min-w-0 flex-1" role="status">
          {formError ? <span className="text-coral">{formError}</span> : dirty ? 'Changes are not saved yet.' : form.skills.length === 0 ? 'Add at least one skill to save.' : 'All changes saved.'}
        </div>
        <button type="submit" className="btn-primary" disabled={busy || !dirty}>
          {busy ? 'Saving' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}
