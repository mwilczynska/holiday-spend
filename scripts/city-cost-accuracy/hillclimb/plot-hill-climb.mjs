// Static, annotated hill-climb chart for the methodology document, read from the data embedded in progress.html.
//   node plot-hill-climb.mjs <out.svg> [key.json] [--light]
// --light drops the dark theme: the app is light-only, and an <img> would otherwise follow the OS setting.
// Differences from the interactive progress page: every point is numbered 1..N within this figure and the key lists
// them; accepted steps and baselines are labelled on the chart; each candidate shows the 95% paired interval of its
// change; a dashed line marks the 0.015 minimum gain. R3 starts from GPT-6 Luna's uncorrected v1.1 answers (the raw
// score of its Luna + region row), the same starting point as the methodology's accuracy table, rather than Haiku.
// Light and dark themes follow prefers-color-scheme unless --light is given.
import fs from 'node:fs';
import path from 'node:path';
import { hcRoot } from './lib.mjs';

const lightOnly = process.argv.includes('--light');
const [output, keyOut] = process.argv.slice(2).filter(a => a !== '--light');
const html = fs.readFileSync(path.join(hcRoot, 'progress.html'), 'utf8');
const line = html.split('\n').find(l => l.startsWith('const DATA = '));
const DATA = JSON.parse(line.slice('const DATA = '.length).replace(/;\s*$/, ''));
const byId = (panel, id) => DATA.rows.find(r => r.panel === panel && r.id === id);

// Panels and the rows drawn in each. Labels on the chart: `tag` for accepted steps and baselines.
const PANELS = [
  { key: 'R1', head: 'R1 · 54 cities', sub: 'screening with Claude Haiku', color: ['#2a78d6', '#3987e5'] },
  { key: 'R2', head: 'R2 · 333 cities', sub: '279 smaller cities added', color: ['#eb6834', '#d95926'] },
  { key: 'R3', head: 'R3 · 333 cities', sub: 'real booking-site hotel prices', color: ['#1a9a6c', '#199e70'] },
  { key: 'S100', head: 'S100', sub: '100 of the R3 cities', color: ['#d0507f', '#d55181'] },
  { key: 'Test', head: 'Held out', sub: '142 unseen cities', color: ['#6250d6', '#9085e9'] },
];
const TAGS = {
  '000-legacy-csv-baseline': 'original v1 prices',
  '001-v11-haiku-baseline': 'v1.1, Haiku',
  '006-calibrate-anchor': 'per-item correction',
  '001-v11-haiku-baseline-cal-region': '+ by region',
  '014-v11-haiku-high-r2': 'v1.1, Haiku',
  '014-v11-haiku-high-r2-cal': 'per-item correction',
  '014-v11-haiku-high-r2-cal-region': '+ by region',
  '101-v11-luna-r2-cal-region': 'GPT-6 Luna',
  '022-bundle-luna-search-country': 'bundle 022',
  '022-bundle-s100': 'bundle 022',
  '201-v11-luna-test': 'Luna + region',
  '202-search-food-drink-luna-test': 'v1.2',
};
// R3 tags differ: the chain there is the rescore of the methods that became v1.2.
const R3TAGS = { 'r3-luna-raw': 'v1.1, Luna, uncorrected', '101-v11-luna-r2-cal-region': 'correction by region',
  '102-search-food-drink-luna-r2-cal-region': '+ food/drink search', '022-bundle-luna-search-country': '+ by country = v1.2' };

const rows = [];
for (const p of PANELS) {
  let pr = DATA.rows.filter(r => r.panel === p.key);
  if (p.key === 'R3') {
    const luna = byId('R3', '101-v11-luna-r2-cal-region');
    pr = [{ ...luna, id: 'r3-luna-raw', label: 'v1.1 prompt, unchanged (GPT-6 Luna, no correction)', kind: 'baseline',
      verdict: 'baseline', error: luna.raw, raw: null, improvement: null, ci: null, against: null,
      what: 'GPT-6 Luna\'s v1.1 answers scored without any correction: the starting point of the methodology table.' },
      ...pr.filter(r => !r.id.startsWith('014-'))];
  }
  for (const r of pr) rows.push({ ...r, panel: p.key, tag: (p.key === 'R3' ? R3TAGS[r.id] : TAGS[r.id]) ?? null });
}
rows.forEach((r, i) => { r.k = i + 1; });

// Best accepted so far, per panel, and whether each candidate was judged against that value.
for (const p of PANELS) {
  let best = null, bestId = null;
  for (const r of rows.filter(x => x.panel === p.key)) {
    r.incumbent = best; r.incumbentId = bestId;
    if (r.kind === 'baseline' || r.verdict === 'reference' && best === null && false) { best = r.error; bestId = r.id; }
    else if (r.verdict === 'accept' && r.error < best) { best = r.error; bestId = r.id; }
    r.best = best;
  }
}
// The interval is centred on the candidate: [error − (upper − mean), error + (mean − lower)] in error units.
for (const r of rows) if (r.ci) { r.lo = r.error - (r.ci[1] - r.improvement); r.hi = r.error + (r.improvement - r.ci[0]); }

// Geometry
const W = 1180, ml = 76, mr = 78, top = 166, plotH = 400, bottom = top + plotH;
const gap = 0.7, MIN = { R1: 0, R2: 0, R3: 9, S100: 6, Test: 5.5 };
const slotsOf = p => Math.max(MIN[p.key], rows.filter(r => r.panel === p.key).length);
const totalSlots = PANELS.reduce((s, p) => s + slotsOf(p), 0) + gap * (PANELS.length - 1);
const slot = (W - ml - mr) / totalSlots;
let cursor = ml; const span = {};
for (const p of PANELS) {
  const n = rows.filter(r => r.panel === p.key).length, w = slotsOf(p) * slot, pad = Math.min((w - n * slot) / 2, slot * 0.8);
  span[p.key] = { x0: cursor, x1: cursor + w };
  rows.filter(r => r.panel === p.key).forEach((r, i) => { r.x = cursor + pad + slot * (i + 0.5); });
  cursor += w + gap * slot;
}
const y0 = 0.14, y1 = 0.45, Y = v => top + (y1 - v) / (y1 - y0) * plotH;
const pct = v => Math.round((Math.exp(v) - 1) * 100);

const pal = (i, dark) => PANELS[i].color[dark ? 1 : 0];
const css = `
  svg { --surface:#fcfcfb; --ink:#141413; --ink2:#4d4c48; --muted:#85847e; --grid:#e6e5e0; --band:#f3f2ee;
    ${PANELS.map((p, i) => `--${p.key}:${pal(i, false)};`).join(' ')} }
  ${lightOnly ? '/* light only */' : ''} @media ${lightOnly ? 'not all' : '(prefers-color-scheme: dark)'} { svg { --surface:#1a1a19; --ink:#f0efec; --ink2:#c3c2b7; --muted:#8f8e86; --grid:#2e2e2c; --band:#222220;
    ${PANELS.map((p, i) => `--${p.key}:${pal(i, true)};`).join(' ')} } }
  text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; fill: var(--ink2); font-size: 12px; }
  .title { fill: var(--ink); font-size: 17px; font-weight: 600; } .sub { font-size: 12.5px; }
  .head { fill: var(--ink); font-size: 12.5px; font-weight: 600; } .psub { fill: var(--ink2); font-size: 11px; } .best { font-size: 11.5px; font-weight: 600; }
  .axis { fill: var(--muted); font-size: 11px; font-variant-numeric: tabular-nums; }
  .atitle { fill: var(--ink2); font-size: 12px; }
  .tag { fill: var(--ink); font-size: 11.5px; paint-order: stroke; stroke: var(--surface); stroke-width: 4px; stroke-linejoin: round; }
  .val { font-variant-numeric: tabular-nums; }
  .num { fill: var(--muted); font-size: 10.5px; font-variant-numeric: tabular-nums; }
`;
const o = [];
const H = bottom + 146;
o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">`);
o.push(`<title id="t">City-cost hill climb: estimate error by experiment, October 2026</title>`);
o.push(`<desc id="d">Each point is one experiment scored against reference prices; lower is better. The line in each panel is the best accepted method so far. The method adopted as v1.2 scores 0.163 on 333 development cities and 0.190 on 142 held-out cities.</desc>`);
o.push(`<style>${css}</style><rect width="${W}" height="${H}" fill="var(--surface)"/>`);
o.push(`<text class="title" x="16" y="30">How the city-cost estimates were improved, one tested change at a time (October 2026)</text>`);
o.push(`<text class="sub" x="16" y="52">Each point is one experiment, scored against real prices; lower is better. The line is the best method accepted so far. A change was accepted only if</text>`);
o.push(`<text class="sub" x="16" y="70">it lowered the error by at least 0.015 (to or below the dashed line) and its whole 95% interval was an improvement. Compare heights only within a panel.</text>`);

// Panel bands and headers
PANELS.forEach(p => {
  const s = span[p.key];
  o.push(`<rect x="${s.x0}" y="${top - 64}" width="${s.x1 - s.x0}" height="${plotH + 64}" rx="6" fill="var(--band)"/>`);
  o.push(`<rect x="${s.x0 + 8}" y="${top - 54}" width="12" height="3" rx="1.5" fill="var(--${p.key})"/>`);
  o.push(`<text class="head" x="${s.x0 + 24}" y="${top - 48}">${p.head}</text>`);
  o.push(`<text class="psub" x="${s.x0 + 8}" y="${top - 30}">${p.sub}</text>`);
});
// Grid: left error score, right typical price miss
for (let v = 0.15; v <= y1 + 1e-9; v += 0.05) {
  o.push(`<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/>`);
  o.push(`<text class="axis" x="${ml - 8}" y="${Y(v) + 4}" text-anchor="end">${v.toFixed(2)}</text>`);
}
for (const p of [15, 20, 25, 30, 40, 50]) {
  const v = Math.log(1 + p / 100);
  o.push(`<line x1="${W - mr}" x2="${W - mr + 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--muted)"/>`);
  o.push(`<text class="axis" x="${W - mr + 7}" y="${Y(v) + 4}">${p}%</text>`);
}
const midY = top + plotH / 2;
o.push(`<text class="atitle" transform="rotate(-90 20 ${midY})" x="20" y="${midY}" text-anchor="middle">Error score (lower is better)</text>`);
o.push(`<text class="atitle" transform="rotate(90 ${W - 18} ${midY})" x="${W - 18}" y="${midY}" text-anchor="middle">Typical price miss</text>`);

// Best line, minimum-gain line and value label per panel
PANELS.forEach(p => {
  const pr = rows.filter(r => r.panel === p.key && r.best !== null);
  if (!pr.length) return;
  let d = '', g = '', prev = null;
  for (const r of pr) {
    const xa = r.x - slot / 2;
    if (prev === null) { d = `M${r.x - slot * 0.35},${Y(r.best)} L${r.x},${Y(r.best)}`; g = `M${r.x},${Y(r.best - 0.015)}`; }
    else if (r.best !== prev) { d += ` L${r.x},${Y(prev)} L${r.x},${Y(r.best)}`; g += ` L${r.x},${Y(prev - 0.015)} M${r.x},${Y(r.best - 0.015)}`; }
    prev = r.best;
  }
  const end = pr[pr.length - 1].x + slot * 0.4;
  d += ` L${end},${Y(prev)}`; g += ` L${end},${Y(prev - 0.015)}`;
  o.push(`<path d="${g}" fill="none" stroke="var(--${p.key})" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/>`);
  o.push(`<path d="${d}" fill="none" stroke="var(--${p.key})" stroke-width="2.5" stroke-linejoin="round"/>`);
});

// Intervals, points, numbers and tags
const nudge = { // label offsets [dx, dy, anchor] by figure number, tuned to avoid collisions
  4: [-8, 17, 'end'], 17: [-6, -8, 'end'], 26: [-9, 4, 'end'], 3: [8, -12, 'start'], 29: [8, -10, 'start'], 30: [4, 22, 'start'],
  32: [-2, 21, 'start'], 36: [-6, -10, 'start'], 37: [9, 4, 'start'],
};
for (const r of rows) {
  const c = `var(--${r.panel})`, y = Y(r.error);
  if (r.ci) {
    o.push(`<line x1="${r.x}" x2="${r.x}" y1="${Y(r.lo)}" y2="${Y(r.hi)}" stroke="${c}" stroke-width="1.5" opacity=".55"/>`);
    for (const e of [r.lo, r.hi]) o.push(`<line x1="${r.x - 3}" x2="${r.x + 3}" y1="${Y(e)}" y2="${Y(e)}" stroke="${c}" stroke-width="1.5" opacity=".55"/>`);
  }
  const ring = `stroke="var(--surface)" stroke-width="2"`;
  o.push(`<g><title>${r.k}. ${r.label}: ${r.error.toFixed(3)} (about ${pct(r.error)}%)${r.ci ? `; change ${(-r.improvement).toFixed(3)}, 95% interval ${(-r.ci[1]).toFixed(3)} to ${(-r.ci[0]).toFixed(3)}` : ''}</title>`);
  if (r.verdict === 'reference') o.push(`<path d="M${r.x},${y - 6} L${r.x + 6},${y} L${r.x},${y + 6} L${r.x - 6},${y} Z" fill="${c}" ${ring}/>`);
  else if (r.kind === 'baseline') o.push(`<rect x="${r.x - 5}" y="${y - 5}" width="10" height="10" fill="${c}" ${ring}/>`);
  else if (r.verdict === 'accept') o.push(`<circle cx="${r.x}" cy="${y}" r="5.5" fill="${c}" ${ring}/>`);
  else if (r.verdict === 'not_adopted') o.push(`<circle cx="${r.x}" cy="${y}" r="4.6" fill="var(--surface)" stroke="${c}" stroke-width="1.5"/><circle cx="${r.x}" cy="${y}" r="1.8" fill="${c}"/>`);
  else o.push(`<circle cx="${r.x}" cy="${y}" r="4.6" fill="var(--surface)" stroke="${c}" stroke-width="1.5"/>`);
  o.push(`</g>`);
  o.push(`<text class="num" x="${r.x}" y="${bottom + 16}" text-anchor="middle">${r.k}</text>`);
  if (r.tag) {
    const [dx, dy, anchor] = nudge[r.k] ?? [8, -9, 'start'];
    o.push(`<text class="tag" x="${r.x + dx}" y="${y + dy}" text-anchor="${anchor}">${r.tag}</text>`);
  }
}
// Final value of each panel's line
PANELS.forEach(p => {
  const pr = rows.filter(r => r.panel === p.key), last = pr[pr.length - 1];
  if (last.best === null) return;
  o.push(`<text class="best val" x="${span[p.key].x0 + 8}" y="${top - 6}" fill="var(--${p.key})">best ${last.best.toFixed(3)} ≈ ${pct(last.best)}%</text>`);
});
o.push(`<text class="atitle" x="${(ml + W - mr) / 2}" y="${bottom + 34}" text-anchor="middle">Experiment number (see the key)</text>`);

// Legend
const ly = bottom + 64; let lx = 16;
const item = (svg, text, w) => { o.push(`<g transform="translate(${lx},${ly})">${svg}<text x="18" y="4">${text}</text></g>`); lx += w; };
item(`<rect x="1" y="-5" width="10" height="10" fill="var(--muted)"/>`, 'Starting point', 120);
item(`<circle cx="6" cy="0" r="5.5" fill="var(--muted)"/>`, 'Accepted', 96);
item(`<circle cx="6" cy="0" r="4.6" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`, 'Rejected', 92);
item(`<circle cx="6" cy="0" r="4.6" fill="none" stroke="var(--muted)" stroke-width="1.5"/><circle cx="6" cy="0" r="1.8" fill="var(--muted)"/>`, 'Passed, but an accepted method was already better', 330);
item(`<path d="M6,-6 L12,0 L6,6 L0,0 Z" fill="var(--muted)"/>`, 'Original v1 prices', 150);
item(`<line x1="6" x2="6" y1="-7" y2="7" stroke="var(--muted)" stroke-width="1.5"/>`, '95% interval of the change', 190);
lx = 16;
const ly2 = ly + 24;
o.push(`<g transform="translate(${lx},${ly2})"><line x1="0" x2="14" y1="0" y2="0" stroke="var(--muted)" stroke-width="2.5"/><text x="20" y="4">Best accepted so far</text></g>`);
o.push(`<g transform="translate(${lx + 170},${ly2})"><line x1="0" x2="14" y1="0" y2="0" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="3 3"/><text x="20" y="4">0.015 below the best: the minimum gain to be accepted</text></g>`);
o.push(`<text class="axis" x="16" y="${ly2 + 44}">Points ${rows.filter(r => r.against && r.incumbentId && r.against !== r.incumbentId && r.panel !== 'Test').map(r => r.k).join(', ').replace(/, (\d+)$/, ' and $1')} were judged against a variant other than the line beside them (listed in the key); their intervals are relative to that variant.</text>`);
o.push(`<text class="axis" x="16" y="${ly2 + 26}">Error score: budget-weighted mean of |ln(estimate ÷ reference)| per city, averaged over the panel. Typical price miss = e^score − 1.</text>`);
o.push(`</svg>`);
fs.writeFileSync(output, o.join('\n') + '\n');

// Which candidates were judged against something other than the line they sit beside
const off = rows.filter(r => r.against && r.incumbentId && r.against !== r.incumbentId && r.panel !== 'Test');
console.log(`${rows.length} points -> ${output}`);
for (const r of off) console.log(`  #${r.k} ${r.label}: judged against ${r.against}, line is ${r.incumbentId}`);
if (keyOut) fs.writeFileSync(keyOut, JSON.stringify(rows.map(({ k, panel, label, what, error, verdict, improvement, ci, against }) =>
  ({ k, panel, label, what, error, verdict, improvement, ci, against })), null, 2) + '\n');
