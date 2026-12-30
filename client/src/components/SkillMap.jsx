import { motion } from 'framer-motion';

// Each line is one career. Each station is a skill it needs. SQL is an
// interchange because Java developers and data analysts both need it.
const LINES = [
  {
    color: 'var(--violet)',
    path: 'M40 52 H352 Q360 52 366 58 L394 86 Q400 92 400 100 V232 Q400 240 394 246 L327 313 Q321 319 321 327 V365 Q321 373 327 379 L394 446 Q400 452 400 460 V640',
    end: { x: 400, name: ['Data', 'analyst'] },
    stops: [
      { x: 400, y: 170, name: 'Python' },
      { x: 400, y: 490, name: 'Statistics' },
      { x: 400, y: 565, name: 'Power BI' },
    ],
  },
  {
    color: 'var(--coral)',
    path: 'M40 60 H182 Q190 60 196 66 L224 94 Q230 100 230 108 V232 Q230 240 236 246 L303 313 Q309 319 309 327 V365 Q309 373 303 379 L236 446 Q230 452 230 460 V640',
    end: { x: 230, name: ['Java', 'developer'] },
    stops: [
      { x: 230, y: 170, name: 'Java' },
      { x: 230, y: 490, name: 'Spring Boot' },
      { x: 230, y: 565, name: 'REST APIs' },
    ],
  },
  {
    color: 'var(--amber)',
    path: 'M40 60 V640',
    end: { x: 40, name: ['Full stack', 'developer'] },
    stops: [
      { x: 40, y: 170, name: 'HTML and CSS' },
      { x: 40, y: 250, name: 'JavaScript' },
      { x: 40, y: 346, name: 'React' },
      { x: 40, y: 442, name: 'Node.js' },
      { x: 40, y: 538, name: 'MongoDB' },
    ],
  },
];

const label = { fill: 'var(--paper)', fontSize: 17, fontWeight: 500, dominantBaseline: 'central' };
const SQL = { x: 315, y: 346, name: 'SQL' };
const skillsOf = (line) => [...line.stops.map((s) => s.name), ...(line.end.x === 40 ? [] : ['SQL'])];

function Station({ stop, color, known, onToggle }) {
  const isSql = stop.name === 'SQL';
  const fill = known ? color : 'var(--ink)';
  const shape = isSql ? (
    <rect x="298" y="337" width="34" height="18" rx="9" fill={fill} stroke="var(--paper)" strokeWidth="3" />
  ) : (
    <circle cx={stop.x} cy={stop.y} r={onToggle ? 9 : 7} fill={fill} stroke="var(--paper)" strokeWidth="3" />
  );
  const name = (
    <text x={stop.x + (isSql ? 27 : 18)} y={stop.y} {...label}>
      {stop.name}
    </text>
  );
  if (!onToggle) {
    return (
      <g>
        {shape}
        {name}
      </g>
    );
  }
  return (
    <g
      role="checkbox"
      aria-checked={known}
      aria-label={stop.name}
      tabIndex={0}
      className="cursor-pointer"
      onClick={() => onToggle(stop.name)}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onToggle(stop.name);
        }
      }}
    >
      <rect x={stop.x - 22} y={stop.y - 24} width="142" height="48" fill="transparent" />
      {shape}
      {name}
    </g>
  );
}

/** Pass known (a Set of names) and onToggle to let visitors tick the skills they have. */
export default function SkillMap({ className, known, onToggle }) {
  return (
    <svg
      viewBox="16 20 480 684"
      preserveAspectRatio="xMinYMid meet"
      className={className}
      role={onToggle ? 'group' : 'img'}
      aria-label="Map of three careers drawn as train lines. Each stop is a skill. SQL is shared by Java developer and data analyst."
    >
      {LINES.map((line, i) => (
        <motion.path
          key={line.end.name.join(' ')}
          d={line.path}
          fill="none"
          stroke={line.color}
          strokeWidth="8"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: (2 - i) * 0.15, ease: [0.6, 0, 0.2, 1] }}
        />
      ))}

      {LINES.flatMap((line) =>
        line.stops.map((stop) => <Station key={stop.name} stop={stop} color={line.color} known={known?.has(stop.name)} onToggle={onToggle} />),
      )}
      <Station stop={SQL} color="var(--paper)" known={known?.has('SQL')} onToggle={onToggle} />

      <rect x="29" y="41" width="22" height="30" rx="11" fill="var(--ink)" stroke="var(--paper)" strokeWidth="4" />
      <text x="62" y="32" {...label} fontWeight={650}>
        {onToggle ? 'You' : 'Your resume'}
      </text>

      {LINES.map((line) => {
        const { x, name } = line.end;
        const skills = skillsOf(line);
        const have = skills.filter((s) => known?.has(s)).length;
        return (
          <g key={x} aria-live={onToggle ? 'polite' : undefined}>
            <rect x={x - 14} y="636" width="28" height="9" rx="2" fill={line.color} />
            <text x={x - 14} y="666" {...label} fontSize="19" fontWeight="680">
              {onToggle ? (
                <>
                  <tspan>{name.join(' ')}</tspan>
                  <tspan x={x - 14} dy="22" fontWeight="500" fontSize="17">
                    {`${have} of ${skills.length} stops`}
                  </tspan>
                </>
              ) : (
                <>
                  <tspan>{name[0]}</tspan>
                  <tspan x={x - 14} dy="21">
                    {name[1]}
                  </tspan>
                </>
              )}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
