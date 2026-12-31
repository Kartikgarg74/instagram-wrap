// Story cards. Every card draws on a 1080 x 1920 canvas so the screen and the saved PNG are identical.
(root => {
  const W = root.Wrapped = root.Wrapped || {}, D = W.doodles, B = W.worlds, S = W.str;
  const BODY = '"Avenir Next", "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", sans-serif';
  const num = n => Math.round(n).toLocaleString();
  const ago = ms => ms === null ? '-' : ms < 6e4 ? Math.round(ms / 1e3) + ' sec' : ms < 36e5 ? Math.round(ms / 6e4) + ' min' : (ms / 36e5).toFixed(1) + ' hr';
  function text(c, s, x, y, size, o = {}) {
    const { color = '#fff', weight = 600, align = 'center', maxW = 900 } = o;
    c.font = `${weight} ${size}px ${BODY}`; const m = c.measureText(s).width; if (m > maxW) c.font = `${weight} ${size * maxW / m}px ${BODY}`;
    c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = color; c.fillText(s, x, y);
  }
  function wrap(c, s, x, y, size, o = {}) { const { weight = 600, maxW = 820 } = o; c.font = `${weight} ${size}px ${BODY}`; let l = ''; for (const q of s.split(' ')) { if (l && c.measureText(l + ' ' + q).width > maxW) { text(c, l, x, y, size, o); y += size * 1.35; l = q; } else l = l ? l + ' ' + q : q; } text(c, l, x, y, size, o); return y; }
  // Names may use any script or emoji, so fall back to the system font when hand lettering cannot draw them.
  const title = (c, s, x, y, size, o = {}) => D.canLetter(s) ? D.letter(c, s, x, y, size, o) : text(c, s, x, y + size, size * 1.25, { color: o.color, weight: 800, maxW: o.maxW || 900 });
  const panel = (c, x, y, w, h, fill = 'rgba(16,8,4,.82)', stroke = '#ffcf7a') => D.shape(c, [[x, y + 14], [x + 16, y], [x + w - 12, y + 4], [x + w, y + 18], [x + w - 4, y + h - 14], [x + w - 18, y + h], [x + 14, y + h - 3], [x + 2, y + h - 18]], { fill, stroke, w: 6, j: 2, seed: 70 });

  const cards = {
    cover(c, t, s) {
      const red = t % 9 > 6; // the reel's cut from the green world to the red one
      B[red ? 'petrova' : 'adrian'](c, t);
      const rim = red ? '#a8474f' : '#75824a', y = 1120 + Math.sin(t * .8) * 14, by = 1190 + Math.sin(t * .8 + 1.4) * 16;
      D.letter(c, s.period.label, 540, 120, 118, { color: '#fff', bold: .19 });
      if (s.period.label.trim()) text(c, 'AN INSTAGRAM MISSION LOG', 540, 318, 34, { weight: 700, color: red ? '#ffc9cc' : '#e3f7a8' });
      D.tether(c, [395, y + 60], [430, 1600], t); D.tether(c, [715, by + 150], [650, 1600], t + 2);
      D.astronaut(c, 385, y, 1.25, { t, rim, rot: .12 });
      D.ball(c, 715, by, 165, t, () => D.rocky(c, 715, by + 12, .5, 'wave', { t }), { glass: 'rgba(225,250,240,.24)' });
      D.ship(c, 540, 1650, 1.12, { rim });
    },
    topChat(c, t, s) {
      const a = s.top[0]; B.tunnel(c, t);
      D.letter(c, 'First contact', 540, 100, 68, { color: '#ffdf9c' }); title(c, a.name, 540, 238, 124, { color: '#fff', edge: '#2a1206', bold: .2 });
      text(c, 'Your number one human', 540, 452, 42, { color: '#ffe9c2' });
      D.shape(c, [[80, 1290], [1000, 1290], [1080, 1470], [0, 1470]], { fill: '#2b1308', stroke: null });
      D.hero(c, 236, 1080, 1.22, 'bump', { t, look: 1 });
      D.rocky(c, 838, 1084, 1.02, 'bump', { t, flip: true, tuck: true });
      // clear wall between them
      c.save(); c.globalAlpha = .9; const wall = [[530, 560], [560, 760], [528, 960], [562, 1160], [532, 1390]];
      D.shape(c, [[506, 540], [582, 540], [590, 1400], [500, 1400]], { fill: 'rgba(255,240,200,.2)', stroke: 'rgba(255,240,205,.85)', w: 5 }); for (let i = 0; i < 4; i++) D.line(c, [wall[i], wall[i + 1]], { stroke: 'rgba(255,240,205,.7)', w: 4, soft: false }); c.restore();
      for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283, r0 = 62 + 8 * Math.sin(t * 6), r1 = r0 + 34; D.line(c, [[546 + Math.cos(q) * r0, 1046 + Math.sin(q) * r0], [546 + Math.cos(q) * r1, 1046 + Math.sin(q) * r1]], { stroke: '#fff3c4', w: 10, soft: false }); }
      D.notes(c, 850, 760, .95, t);
      panel(c, 70, 1490, 940, 330);
      [[num(a.texts[0] + a.texts[1]), 'texts'], [num(a.reels[0] + a.reels[1]), 'reels'], [num(a.posts[0] + a.posts[1]), 'posts'], [String(a.streak.days), 'day streak']].forEach(([v, l], i) => { D.letter(c, v, 190 + i * 233, 1540, 68, { color: '#ffd36b', maxW: 200 }); text(c, l, 190 + i * 233, 1678, 36, { color: '#ffe9c2' }); });
      const k = 860 * a.myShare; D.shape(c, [[110, 1722], [970, 1722], [970, 1750], [110, 1750]], { fill: '#5b3a22', stroke: null }); D.shape(c, [[110, 1722], [110 + k, 1722], [110 + k, 1750], [110, 1750]], { fill: '#ff7a4a', stroke: null });
      text(c, `You ${Math.round(a.myShare * 100)}%`, 110, 1796, 32, { align: 'left', color: '#ffb596' }); text(c, `Them ${100 - Math.round(a.myShare * 100)}%`, 970, 1796, 32, { align: 'right', color: '#e8cdb0' });
    },
    liked(c, t, s) {
      const L = s.types.liked; B.pop(c, t);
      D.letter(c, 'You liked', 540, 110, 70, { color: '#5a2413' }); D.letter(c, `${num(L.total)} reels`, 540, 215, 130, { color: '#fff', edge: '#5a2413', bold: .22 });
      D.sticker(c, 540, 770, 820, 760, k => D.rocky(k, 0, 70, 1.38, 'cheer', { t }));
      D.at(c, 540, 540, 1, () => { D.shape(c, [[-150, -58], [150, -64], [158, 44], [34, 52], [4, 100], [-26, 52], [-156, 48]], { fill: '#fffaf0', w: 8 }); D.letter(c, 'Amaze!', 0, -40, 62, { color: '#e2513c', maxW: 270 }); }, .08 + Math.sin(t * 2) * .02);
      const top = L.counts.slice(0, 5), max = top.length ? top[0].n : 1, cols = ['#e2513c', '#2f8f83', '#7a4a9c', '#c9791b', '#3d6ea8'];
      top.forEach((q, i) => { const y = 1222 + i * 108, w = 500 + 390 * q.n / max, n = num(q.n); D.shape(c, [[80, y], [80 + w, y + 3], [76 + w, y + 86], [84, y + 84]], { fill: cols[i], w: 7, seed: i + 2 }); text(c, S.types[q.id], 112, y + 58, 42, { align: 'left', weight: 800, maxW: w - D.letterWidth(n, 42) - 80 }); D.letter(c, n, 60 + w, y + 22, 42, { align: 'right' }); });
      text(c, `Rocky could sort ${Math.round(100 * L.labelled / Math.max(1, L.total))}% of them by hashtag and caption`, 540, 1826, 34, { color: '#5a2413', weight: 700 });
    },
  };
  W.cards = { cards, text, title, panel, wrap, num, ago };
})(typeof window === 'undefined' ? globalThis : window);
