// Read-only replay of two completed calendar windows from a saved GitHub snapshot.
// Run inside the app container: node /app/replay-pm.mjs snapshot.json output.json
import { readFile, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';

const [snapshotPath, outputPath] = process.argv.slice(2);
if (!snapshotPath || !outputPath) throw new Error('Expected snapshot path and output path');
const snapshot = JSON.parse((await readFile(snapshotPath, 'utf8')).replace(/^\uFEFF/, ''));
const endpoint = process.env.TIL_AI_URL;
if (!endpoint) throw new Error('TIL_AI_URL must point at the authorized local model');
const prompt = await readFile(new URL('./pm-status-prompt.txt', import.meta.url), 'utf8');
const outputs = [];
for (const start of ['2026-11-16', '2026-11-23']) {
  const begin = Date.parse(start + 'T00:00:00+05:00');
  const end = begin + 7 * 86400000;
  const issues = snapshot.issues.filter((x) => x.state_reason === 'completed' && x.closed_at &&
    Date.parse(x.closed_at) >= begin && Date.parse(x.closed_at) < end).sort((a,b) => a.number-b.number);
  const durations = issues.map((x) => (Date.parse(x.closed_at)-Date.parse(x.created_at))/1000).sort((a,b)=>a-b);
  const facts = { completed: issues.length, issue_numbers: issues.map((x)=>x.number), issue_numbers_complete: true,
    mean_seconds: durations.length ? durations.reduce((a,b)=>a+b,0)/durations.length : null,
    p85_seconds: durations.length ? durations[Math.ceil(durations.length*.85)-1] : null };
  const started = performance.now();
  const response = await fetch(endpoint, { method: 'POST', signal: AbortSignal.timeout(180000),
    headers: { 'Content-Type': 'application/json', ...(process.env.TIL_AI_KEY ? { Authorization: 'Bearer '+process.env.TIL_AI_KEY } : {}) },
    body: JSON.stringify({ model: process.env.TIL_AI_MODEL || 'til-tutor', temperature: 0, seed: 42, max_tokens: 220,
      messages: [{ role: 'system', content: prompt }, { role: 'user', content: JSON.stringify(facts) }] }) });
  if (!response.ok) throw new Error('Model returned '+response.status);
  const result = await response.json();
  outputs.push({ start_inclusive: start+'T00:00:00+05:00', end_exclusive: new Date(end).toISOString(), facts,
    model_draft: result.choices[0].message.content, generation_ms: Math.round(performance.now()-started), usage: result.usage });
}
await writeFile(outputPath, JSON.stringify({ captured_utc: new Date().toISOString(), source: snapshot.captured_utc,
  note: 'Two actual calendar windows, reconstructed retrospectively. This does not establish that sprint ceremonies occurred.', outputs }, null, 2));
console.log('Saved two drafts; manual verification required.');
