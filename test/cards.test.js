const test = require('node:test'), eq = require('node:assert/strict');
for (const f of ['strings', 'doodles', 'worlds', 'cards']) require('../js/' + f + '.js');
const W = globalThis.Wrapped;

// Runs a card on a fake canvas and records where labels and right-aligned numbers land.
function layout(id, s) {
  const labels = [], numbers = [], D = W.doodles, real = { ...D }, size = f => Number(/([\d.]+)px/.exec(f)[1]);
  const c = new Proxy({ font: '10px x' }, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? t => ({ width: t.length * size(o.font) * .62 })
    : k === 'fillText' ? (t, x, y) => labels.push({ t, x, y, right: x + t.length * size(o.font) * .62, size: size(o.font), align: o.textAlign }) : () => ({ addColorStop() {} }), set: (o, k, v) => (o[k] = v, true) });
  for (const k of Object.keys(D)) if (typeof D[k] === 'function' && !['letterWidth', 'canLetter'].includes(k)) D[k] = () => {};
  D.letter = (_, t, x, y, h, o = {}) => { if (o.align === 'right') numbers.push({ t, left: x - Math.min(D.letterWidth(t, h), o.maxW || 940) }); };
  const pop = W.worlds && W.worlds.pop; if (pop) W.worlds.pop = () => {};
  try { W.cards.cards[id](c, 1, s); } finally { Object.assign(D, real); if (pop) W.worlds.pop = pop; }
  return { labels: labels.filter(l => l.align === 'left'), numbers };
}
test('liked card: labels stay clear of their numbers and readable', () => {
  const counts = [['comedy_memes', 128476], ['music_dance', 11010], ['motivation_spiritual', 7200], ['friends_family', 1457], ['travel_outdoors', 457]].map(([id, n]) => ({ id, n }));
  const { labels, numbers } = layout('liked', { types: { liked: { total: 200000, labelled: 150000, counts } } });
  eq.equal(labels.length, 5); eq.equal(numbers.length, 5);
  labels.forEach((l, i) => { eq.ok(numbers[i].left - l.right >= 20, `${l.t} is ${Math.round(numbers[i].left - l.right)}px from ${numbers[i].t}`); eq.ok(l.size >= 24, `${l.t} shrank to ${Math.round(l.size)}px`); });
});
