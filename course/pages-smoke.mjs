// Read-only HTTP smoke for published Pages. Full browser lesson smoke remains separate.
import { writeFile } from 'node:fs/promises';
const url = new URL(process.env.TIL_PAGES_URL || 'https://ameke111.github.io/til-mix/');
const checks = [];
async function get(target, kind) {
  const response = await fetch(target, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${kind}: HTTP ${response.status}`);
  const body = await response.text();
  checks.push({ kind, url: String(target), status: response.status, bytes: Buffer.byteLength(body) });
  return body;
}
const html = await get(url, 'page');
if (!html.includes('Тіл') || !html.includes('dialog')) throw new Error('Learning UI markers missing');
const assets = [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)]
  .map((x) => new URL(x[1], url)).filter((x) => x.origin === url.origin);
if (!assets.some((x) => x.pathname.endsWith('.js'))) throw new Error('No JavaScript bundle');
for (const asset of new Set(assets.map(String))) await get(asset, 'asset');
const result = { captured_utc: new Date().toISOString(), source_sha: process.env.GITHUB_SHA || null,
  limitation: 'HTTP and asset checks only. Does not execute a lesson, API account, microphone or model.', checks };
await writeFile(process.env.TIL_SMOKE_OUTPUT || 'pages-smoke.json', JSON.stringify(result, null, 2));
console.log(`PASS: page and ${checks.length-1} assets. Full browser route is a separate check.`);
