#!/usr/bin/env node
// Builds a private, ready-to-open wrap from an export:  node wrap.js <export folder or .zip> [--year 2026] [--daily 75]
// Prints counts only, never names or messages, so it is safe to run from an AI tool.
const fs = require('fs'), path = require('path');
for (const f of ['ingest', 'period', 'reeltypes', 'stats', 'persona']) require(path.join(__dirname, 'js', f + '.js'));
const W = globalThis.Wrapped;
const HELP = 'Usage: node wrap.js <export folder or .zip> [--year 2026] [--daily minutes]';
const WHY = { NO_EXPORT: 'No Instagram JSON data found there.', HTML_EXPORT: 'This export is HTML. Request a new one in JSON format.', UNREADABLE: 'The export files could not be read. Unzip a fresh copy and pass the folder.', NO_ACTIVITY: 'No messages, likes or saves found.', BAD_ZIP: 'ZIP could not be read. Unzip it and pass the folder.', ZIP64: 'ZIP is too large. Unzip it and pass the folder.', OLD_BROWSER: 'This Node is too old to open ZIP files. Use Node 22, or unzip it and pass the folder.' };
const fail = m => { console.error(m); process.exit(1); };
const args = process.argv.slice(2).flatMap(a => /^--\w+=/.test(a) ? a.split('=') : [a]);
const flag = n => { const i = args.indexOf('--' + n); if (i < 0) return null; const v = Number(args[i + 1]); return v > 0 ? v : fail(`--${n} needs a number.\n${HELP}`); };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.isFile() ? [path.join(d, e.name)] : []);

(async () => {
  const src = args[0]; const odd = args.find(a => a.startsWith('--') && !['--year', '--daily'].includes(a)); if (odd) fail(`Unknown option ${odd}.\n${HELP}`); if (!src || src.startsWith('--')) fail(HELP); if (!fs.existsSync(src)) fail('That path does not exist.');
  const entries = fs.statSync(src).isDirectory() ? walk(src).map(p => ({ path: p.split(path.sep).join('/'), text: () => fs.promises.readFile(p, 'utf8') })) : await W.ingest.unzip(await fs.openAsBlob(src));
  const data = await W.ingest.parse(entries), periods = W.period.offer(...data.range), year = flag('year');
  const period = year ? periods.find(p => p.year === year) : periods.find(p => p.default); if (!period) fail('Years available: ' + periods.map(p => p.year).join(', '));
  const s = W.stats.compute(data, period, { dailyMinutes: Math.min(1440, flag('daily') || 0) }); s.persona = W.persona.pick(s);
  for (const c of [...s.top, ...s.orbit, ...s.groups]) { delete c.myReplies; delete c.theirReplies; delete c.id; }
  const out = path.join(__dirname, 'my-wrap.html'), html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(__dirname, 'my-wrap-data.js'), 'window.WRAP = ' + JSON.stringify(s) + ';\n');
  fs.writeFileSync(out, html.replace('<script src="js/app.js">', '<script src="my-wrap-data.js"></script><script src="js/app.js">'));
  console.log(JSON.stringify({ open: out, period: period.label, years: periods.map(p => p.year), chats: s.chats, messages: s.messages, likes: s.likes, saves: s.saves, minutes: Math.round(s.time.total), timeSource: s.time.source, persona: s.persona.id, skippedFiles: data.problems.length }, null, 2));
})().catch(e => fail(WHY[e.message] || 'Could not read the export: ' + e.name));
