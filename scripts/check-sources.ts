/**
 * Opens every public source an account or a case file cites and fails on any that is gone. The site is a static build, so
 * this is how a company's record stays honest between releases: .github/workflows/sources.yml runs it every week.
 * Run: pnpm sources:check
 */
import { loadCases } from '../src/lib/cases';
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';

const AT_ONCE = 6;
/** The page is gone. Anything else (403, 429, a timeout) is a site that turns robots away, which a person has to open. */
const GONE = new Set([404, 410]);

async function status(url: string): Promise<number | null> {
  try {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' } });
    await response.body?.cancel();
    return response.status;
  } catch {
    return null;
  }
}

async function main(): Promise<number> {
  const cited = new Map<string, string[]>();
  for (const item of [...Object.values(loadCurriculum().accounts), ...loadCases()]) {
    for (const fact of item.facts) cited.set(fact.source.url, [...(cited.get(fact.source.url) ?? []), item.id]);
  }
  const queue = [...cited.entries()];
  const gone: string[] = [];
  const unread: string[] = [];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const [url, ids] = next;
        const code = await status(url);
        const line = `${code ?? 'no answer'} ${url} (${[...new Set(ids)].join(', ')})`;
        if (code !== null && GONE.has(code)) gone.push(line);
        else if (code === null || code >= 400) unread.push(line);
      }
    })
  );
  console.log(`${cited.size} sources: ${cited.size - gone.length - unread.length} open, ${unread.length} closed to robots, ${gone.length} gone.`);
  for (const line of unread) console.log(`::notice::Open by hand: ${line}`);
  for (const line of gone) console.log(`::error::Source is gone: ${line}`);
  return gone.length > 0 ? 1 : 0;
}

main().then((code) => {
  process.exitCode = code;
});
