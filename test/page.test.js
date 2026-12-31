const test = require('node:test'), eq = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
test('start page: a warning is built in, and only goes away once the app has started', () => {
  eq.match(read('index.html'), /<p id="note" class="bad" role="status">Starting up\. If this message stays, the page did not load properly\..+<\/p>/);
  const run = drawCover => {
    const note = { textContent: 'warning', className: 'bad' }, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), set: () => true, apply: any });
    const window = { Wrapped: { doodles: {}, cards: { cards: { cover: drawCover } } } };
    try { vm.runInNewContext(read('js/app.js'), { window, document: { getElementById: id => id === 'note' ? note : any() }, matchMedia: () => ({ matches: true }), addEventListener() {}, console }); } catch (e) { eq.equal(e.message, 'broken'); }
    return note;
  };
  eq.deepEqual(run(() => {}), { textContent: '', className: '' });
  eq.deepEqual(run(() => { throw new Error('broken'); }), { textContent: 'warning', className: 'bad' });
});
