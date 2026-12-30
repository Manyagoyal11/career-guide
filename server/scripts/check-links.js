// Opens every course link once and prints the ones that do not answer.
import { SKILLS } from '../src/data/skills.js';

const links = SKILLS.flatMap((s) => (s.resources ?? []).map((r) => ({ skill: s.name, url: r.url })));
let broken = 0;
for (const { skill, url } of links) {
  let status;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (link check)' }, signal: AbortSignal.timeout(20_000) });
    status = res.status;
    await res.body?.cancel();
  } catch (err) {
    status = err.name === 'TimeoutError' ? 'timeout' : (err.cause?.code ?? 'no answer');
  }
  // 403 and 429 mean the site blocks scripts, which is not proof of a broken page.
  const verdict = status === 200 ? 'ok   ' : status === 403 || status === 429 ? 'open by hand' : 'BROKEN';
  if (verdict === 'BROKEN') broken += 1;
  console.log(`${verdict} ${status} ${skill}: ${url}`);
}
console.log(`\n${links.length} links, ${broken} broken.`);
process.exitCode = broken ? 1 : 0;
