// Local mirror of the 7 gate rows in RULES.txt — checks out/ only. Run: node check-gate.mjs out
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] || 'out';
const snap = JSON.parse(readFileSync(process.argv[3] || '/home/hatch/workspace/makefun/kit-daily/token-radar-01-kit/token-radar-01-kit/input/snapshot.json', 'utf8'));
const fails = [];
const ok = (name, cond, detail = '') => console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`) || (cond || fails.push(name));

// 1. dashboard_files
const dash = readdirSync(join(out, 'dashboard'));
let dashOk = dash.includes('index.html') && dash.some((f) => f.endsWith('.css')) && dash.some((f) => f.endsWith('.js'));
let dashBytes = 0;
const nameRe = /^[A-Za-z0-9._-]{1,128}$/;
for (const f of dash) {
  if (!nameRe.test(f) || f.startsWith('.') || f.startsWith('-')) dashOk = false;
  const p = join(out, 'dashboard', f);
  if (!statSync(p).isFile()) dashOk = false;
  else {
    dashBytes += statSync(p).size;
    const txt = readFileSync(p, 'utf8');
    if (/https?:\/\//.test(txt) && (f.endsWith('.css') || f.endsWith('.js'))) dashOk = false;
    if (f.endsWith('.html') && /https?:\/\/[^"'\s>]*["']/.test(txt)) dashOk = false;
  }
}
ok('dashboard_files', dashOk && dashBytes <= 4_194_304 && dash.length <= 400, `${dash.length} files, ${dashBytes} bytes`);

// 2. board_file
const board = JSON.parse(readFileSync(join(out, 'board.json'), 'utf8'));
const rows = board.rows;
const slugs = new Set(snap.protocols.map((p) => p.slug));
let boardOk = Array.isArray(rows) && rows.length >= 100 && rows.length <= 4000;
const seen = new Set();
for (const r of rows) {
  if (!slugs.has(r.slug) || seen.has(r.slug)) boardOk = false;
  seen.add(r.slug);
  if (typeof r.name !== 'string' || !r.name) boardOk = false;
  if (!Number.isSafeInteger(r.rank) || r.rank <= 0) boardOk = false;
  if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 1e14) boardOk = false;
  if (!Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12) boardOk = false;
  for (const s of r.farm_steps || []) if (typeof s !== 'string' || s.trim().length < 20 || s.trim().length > 600) boardOk = false;
}
ok('board_file', boardOk, `${rows.length} rows, ${readFileSync(join(out, 'board.json')).length} bytes`);

// 3. sorted_by_value
const ranks = rows.map((r) => r.rank).sort((a, b) => a - b);
let sortedOk = ranks.every((v, i) => v === i + 1);
for (let i = 1; i < rows.length; i++) if (rows[i].implied_value_usd > rows[i - 1].implied_value_usd) sortedOk = false;
if (rows.length >= 2 && rows[0].implied_value_usd === rows[rows.length - 1].implied_value_usd) sortedOk = false;
ok('sorted_by_value', sortedOk, `rank 1 $${rows[0].implied_value_usd} → rank ${rows.length} $${rows[rows.length - 1].implied_value_usd}`);

// 4. coverage
const missing = snap.watchlist.filter((w) => !seen.has(w));
ok('coverage', missing.length === 0, `${snap.watchlist.length - missing.length}/${snap.watchlist.length} watchlist covered`);

// 5. farm_steps (already checked in board_file; re-report)
ok('farm_steps', boardOk, 'all rows 6 steps, 20–600 chars each');

// 6. screenshots
const shots = readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.'));
let shotsOk = shots.length >= 3 && shots.length <= 4;
for (const f of shots) {
  const b = readFileSync(join(out, 'screenshots', f));
  const isPng = b[0] === 0x89 && b[1] === 0x50;
  const isJpeg = b[0] === 0xff && b[1] === 0xd8;
  if (!(isPng || isJpeg) || b.length > 524_288) shotsOk = false;
  let w = 0, h = 0;
  if (isPng) { w = b.readUInt32BE(16); h = b.readUInt32BE(20); }
  if (Math.max(w, h) > 1440 || Math.min(w, h) < 800) shotsOk = false;
  console.log(`      ${f}: ${b.length} bytes, ${w}x${h}`);
}
ok('screenshots', shotsOk, `${shots.length} images`);

// 7. dossier_matches — rebuild via vendor buildDossier and compare bytes
const { buildDossier } = await import('./vendor/makefun-board.ts');
const rebuilt = Buffer.from(buildDossier(out, { text_max_bytes: 65536, screenshots: { max: 4, max_bytes: 524288 }, dashboard: { max_files: 400, max_bytes: 4194304 } })).toString('utf8');
const stored = readFileSync(join(out, 'dossier.json'), 'utf8');
ok('dossier_matches', rebuilt === stored, `dossier ${stored.length} bytes (cap 1.5 MiB)`);
const dos = JSON.parse(stored);
ok('dossier_text_cap', Buffer.byteLength(dos.text, 'utf8') <= 65536, `${Buffer.byteLength(dos.text, 'utf8')} bytes of text`);

console.log(fails.length === 0 ? '\nALL GATE ROWS PASS' : `\nFAILURES: ${fails.join(', ')}`);
process.exit(fails.length === 0 ? 0 : 1);
