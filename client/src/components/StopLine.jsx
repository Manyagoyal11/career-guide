/** A role drawn as a line: one stop per skill, filled when the student has it. */
export default function StopLine({ matched, missing }) {
  const stops = [...matched.map(() => true), ...missing.map(() => false)];
  const gap = 100 / (stops.length - 1);
  return (
    <div className="relative mx-2.5 h-5" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-track" />
      <div className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 bg-amber" style={{ width: `${Math.max(0, matched.length - 1) * gap}%` }} />
      {stops.map((have, i) => (
        <span
          key={i}
          className={`absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 ${have ? 'border-amber bg-amber' : 'border-mist bg-ink'}`}
          style={{ left: `${i * gap}%` }}
        />
      ))}
    </div>
  );
}
