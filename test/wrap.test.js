const test = require('node:test'), eq = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { at, A, msg, chat, me } = require('./helpers');
test('wrap.js builds a page and prints no names', async () => {
  // run a copy, so a real my-wrap.html in this folder is never overwritten
  const root = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wrap-')), app = path.join(dir, 'app');
  for (const f of ['wrap.js', 'index.html', 'js']) fs.cpSync(path.join(root, f), path.join(app, f), { recursive: true });
  const ms = Array.from({ length: 12 }, (_, i) => msg(i % 2 ? 'Me' : 'Secretname', at(2025, 3, 1 + i, 12), 'privatetext'));
  for (const e of [me, chat('secretname_1', ['Secretname', 'Me'], ms)]) { const f = path.join(dir, e.path); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, await e.text()); }
  const r = spawnSync(process.execPath, [path.join(app, 'wrap.js'), path.join(dir, 'export')], { encoding: 'utf8' });
  eq.equal(r.status, 0, r.stderr); eq.equal(JSON.parse(r.stdout).messages, 12); eq.doesNotMatch(r.stdout + r.stderr, /secretname|privatetext/i);
  eq.match(fs.readFileSync(path.join(app, 'my-wrap.html'), 'utf8'), /my-wrap-data\.js/);
  eq.equal(spawnSync(process.execPath, [path.join(app, 'wrap.js'), dir + '/nope']).status, 1);
});
