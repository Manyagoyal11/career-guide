import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function Tip({ active, payload, describe }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div className="rounded-md border border-(--field-line) bg-ink px-3 py-2">
      <strong className="font-semibold">{name}</strong>
      <br />
      {describe(value)}
    </div>
  );
}

/** One measure, many names: a horizontal bar chart in a single colour, plus the same numbers as a table. */
export default function BarList({ title, note, data, describe, max }) {
  return (
    <section aria-label={title} className="border-t border-rule pt-6">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-1.5 max-w-[55ch] text-mist">{note}</p>
      {data.length === 0 ? (
        <p className="mt-6">No data yet. It appears when students choose a career.</p>
      ) : (
        <>
          <div className="mt-5" style={{ height: data.length * 38 + 8 }} aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 0, right: 34, bottom: 0, left: 0 }} barCategoryGap={10} accessibilityLayer={false}>
                <XAxis type="number" hide domain={[0, max ?? 'dataMax']} />
                <YAxis type="category" dataKey="name" width={148} axisLine={false} tickLine={false} tick={{ fill: 'var(--paper)', fontSize: 15 }} interval={0} />
                <Tooltip cursor={{ fill: 'var(--ink-raised)', stroke: 'none' }} content={<Tip describe={describe} />} isAnimationActive={false} />
                <Bar dataKey="value" fill="var(--amber)" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
                  <LabelList dataKey="value" position="right" fill="var(--paper)" fontSize={15} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3">
            <summary className="w-fit cursor-pointer text-mist hover:text-paper">Show as table</summary>
            <table className="mt-3 w-full max-w-md text-left">
              <tbody>
                {data.map((row) => (
                  <tr key={row.name} className="border-b border-rule">
                    <th scope="row" className="py-1.5 pr-4 font-normal">
                      {row.name}
                    </th>
                    <td className="py-1.5 text-right tabular-nums">{describe(row.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
