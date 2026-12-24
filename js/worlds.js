// Backgrounds, 1080 x 1920. Heavy painting is done once and cached.
(root => {
  const W = root.Wrapped = root.Wrapped || {}, D = W.doodles, w = 1080, h = 1920, TAU = Math.PI * 2;
  const cache = new Map();
  const once = (key, paint) => { if (!cache.has(key)) { const k = document.createElement('canvas'); k.width = w; k.height = h; paint(k.getContext('2d')); cache.set(key, k); } return cache.get(key); };
  const PAL = {
    adrian: { sky: ['#050705', '#101d0b', '#3b5a12'], under: '#3f6b0a', deep: ['#2f5208', '#416f0b', '#577f0d', '#6b3a12'], mid: ['#78a80f', '#8fc21a', '#a5d42a'], hi: ['#c9ee55', '#dff98a', '#f0ffc0'], hot: ['#ffd91f', '#ffe95a', '#f2b40f'], rust: ['#b4521a', '#8a3d12', '#d9731f'], rim: '#d6f27a' },
    petrova: { sky: ['#0a0204', '#2b0509', '#7a0f1c'], under: '#8a0d18', deep: ['#5a0710', '#74090f', '#3f0409', '#8d0f1b'], mid: ['#b8162a', '#cf2438', '#a31024'], hi: ['#ef7f8b', '#f5a5ac', '#ffd0d3'], hot: ['#ff4b57', '#ff7a7a', '#e8364a'], rust: ['#4a0410', '#8a1040', '#b01a4e'], rim: '#ff8c93' },
  };
  const VORT = [[760, 720, 330, 1], [170, 1110, 210, -1], [850, 1290, 170, 1], [130, 1640, 210, 1], [340, 760, 180, -1], [980, 1700, 200, -1]];
  function flow(x, y) {
    let vx = 1, vy = .32 * Math.sin(x / 190 + y / 260) - .12, near = 0, id = 0;
    VORT.forEach(([cx, cy, r, d], i) => { const dx = x - cx, dy = y - cy, q = Math.hypot(dx, dy) || 1, k = Math.exp(-((q / r) ** 2)) * 3.4; vx += (-dy * d - dx * .34) / q * k; vy += (dx * d - dy * .34) / q * k; if (k > near) { near = k; id = i; } });
    const l = Math.hypot(vx, vy) || 1; return [vx / l, vy / l, near, id];
  }
  const CX = 540, CY = 2120, RAD = 1720; // planet; its top edge sits near y = 400
  function planet(c, name) {
    const P = PAL[name], r = D.rng(name.length * 77), pick = a => a[r() * a.length | 0];
    const g = c.createLinearGradient(0, 0, 0, 560); P.sky.forEach((s, i) => g.addColorStop([0, .45, 1][i], s)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.globalAlpha = .3 + r() * .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(r() * w, r() ** 1.5 * 480, .8 + r() ** 4 * 4, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    c.save(); c.beginPath(); c.arc(CX, CY, RAD, 0, TAU); c.shadowColor = P.rim; c.shadowBlur = 90; c.fillStyle = P.under; c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(CX, CY, RAD, 0, TAU); c.clip(); c.lineCap = 'round';
    const brush = (n, colors, wide, len, alpha) => { for (let i = 0; i < n; i++) {
      let x = r() * (w + 200) - 100, y = 370 + r() * 1600; const f = flow(x, y), col = colors(x, y, f); if (!col) continue;
      c.globalAlpha = alpha * (.7 + r() * .3); c.strokeStyle = col; c.lineWidth = wide * (.5 + r()); c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < len * (.5 + r()); k++) { const [vx, vy] = flow(x, y); x += vx * 11; y += vy * 11; c.lineTo(x, y); } c.stroke(); } };
    const band = (x, y) => Math.sin(y / 88 + Math.sin(x / 210) * 1.7 + x / 460) + Math.sin((x - y) / 170) * .5;
    brush(2600, () => pick(P.deep), 26, 14, .9);
    brush(3200, (x, y, f) => band(x, y) + f[2] * .25 > .05 ? pick(P.mid) : r() < .25 ? pick(P.mid) : null, 17, 16, .85);
    brush(900, (x, y) => Math.sin(x / 330 + 2) + Math.sin(y / 240) > 1.15 ? pick(P.rust) : null, 15, 15, .75);
    brush(2300, (x, y, f) => (band(x, y) > .8 || (f[2] > 1.2 && band(x * 1.4, y * 1.4) > .1 && r() < .5)) ? pick(P.hi) : null, 9, 17, .85);
    brush(1100, (x, y, f) => Math.abs(band(x, y) - .45) < .16 || (f[2] > 3.2 && f[3] % 2 && r() < .4) ? pick(P.hot) : null, 11, 15, .9);
    brush(2000, (x, y) => band(x, y) < -.55 || band(x * 1.4, y * 1.4) < -.95 ? pick(P.deep) : null, 8, 20, .85);
    const shade = c.createLinearGradient(0, 1100, 0, 1920); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, name === 'petrova' ? 'rgba(20,0,3,.6)' : 'rgba(10,20,0,.35)'); c.globalAlpha = 1; c.fillStyle = shade; c.fillRect(0, 0, w, h);
    c.globalAlpha = 1; c.restore();
    c.save(); c.globalAlpha = .55; c.strokeStyle = P.hi[1]; c.lineCap = 'round'; // loose curls off the rim
    for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + (r() - .5) * .66, q = RAD + r() * 26 - 6; c.lineWidth = 2 + r() * 5; c.beginPath(); c.arc(CX, CY, q, a, a + .012 + r() * .04); c.stroke(); }
    c.restore();
    for (let i = 0; i < 90; i++) { c.fillStyle = pick([...P.hi, ...P.hot]); c.globalAlpha = .9; c.beginPath(); c.arc(r() * w, 480 + r() * 1400, 2 + r() * 6, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  function sparkle(c, t, color, n, y0, y1, seed) { const r = D.rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = y0 + r() * (y1 - y0), q = r(); c.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * (.6 + q) + i)); D.star(c, x, y, 7 + q * 20, color, i); } c.globalAlpha = 1; }
  const drift = (c, img, t) => { const z = 1.05 + Math.sin(t * .12) * .012; c.drawImage(img, (w - w * z) / 2 + Math.sin(t * .09) * 14, (h - h * z) / 2, w * z, h * z); };

  const worlds = {
    adrian(c, t) { drift(c, once('adrian', k => planet(k, 'adrian')), t); sparkle(c, t, '#ffe95a', 5, 560, 1750, 4); sparkle(c, t, '#f6ffd8', 4, 520, 1500, 9); },
    petrova(c, t) {
      drift(c, once('petrova', k => planet(k, 'petrova')), t);
      const r = D.rng(21); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 240; i++) { const big = r() < .09, q = big ? 22 + r() * 46 : 2 + r() * 7, sp = 8 + r() * 30, x = (r() * 1200 + t * sp) % 1200 - 60, y = r() * h + Math.sin(t * .6 + i) * 12, a = (big ? .16 : .75) * (.6 + .4 * Math.sin(t * 1.5 + i));
        c.fillStyle = `rgba(255,${big ? 130 : 170},${big ? 150 : 165},${a})`; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
      c.globalCompositeOperation = 'source-over'; sparkle(c, t, '#fff3f3', 7, 480, 1600, 6);
    },
    tunnel(c, t) {
      c.drawImage(once('tunnel', k => {
        const r = D.rng(5), g = k.createRadialGradient(540, 860, 60, 540, 900, 1150); [['#ffd98a', 0], ['#e8952f', .16], ['#9a4d12', .4], ['#3c1a08', .7], ['#120805', 1]].forEach(([a, b]) => g.addColorStop(b, a)); k.fillStyle = g; k.fillRect(0, 0, w, h);
        const rings = [150, 300, 480, 700, 960, 1290].map((q, i) => Array.from({ length: 11 }, (_, j) => { const a = (j + (i % 2) / 2 + (r() - .5) * .35) / 11 * TAU; return [540 + Math.cos(a) * q * .86, 860 + Math.sin(a) * q * 1.12]; }));
        for (let i = 1; i < rings.length; i++) for (let j = 0; j < 11; j++) { const a = rings[i - 1][j], b = rings[i - 1][(j + 1) % 11], o = i % 2 ? j : (j + 1) % 11, d = rings[i][o], e = rings[i][(o + 1) % 11];
          for (const tri of [[a, b, d], [b, d, e]]) { const q = r(); D.shape(k, tri, { fill: q < .4 ? `rgba(255,190,90,${.05 + r() * .16})` : `rgba(20,8,2,${.08 + r() * .3})`, stroke: 'rgba(28,12,4,.75)', w: 2 + i * 1.3, j: 2 }); if (q > .86) D.line(k, [a, d], { stroke: 'rgba(255,226,160,.7)', w: 4, soft: false }); } }
      }), 0, 0);
      const g = c.createRadialGradient(540, 860, 20, 540, 860, 520); g.addColorStop(0, `rgba(255,236,180,${.42 + .08 * Math.sin(t * 1.3)})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    },
    pop(c, t, bg = '#f6b94c', ray = '#f9c967') {
      c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = ray;
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .03; c.beginPath(); c.moveTo(540, 800); c.arc(540, 800, 1700, a, a + TAU / 28); c.fill(); }
      const r = D.rng(12); for (let i = 0; i < 46; i++) { const x = r() * w, y = (r() * h + t * (14 + r() * 26)) % h, col = ['#e2513c', '#2f8f83', '#fff6e0', '#7a4a9c'][i % 4]; i % 3 ? D.at(c, x, y, 1, () => { c.fillStyle = col; c.fillRect(-9, -4, 18, 8); }, i + t * .8) : D.star(c, x, y, 13, col, i + t * .3); }
    },
    paper(c) {
      c.drawImage(once('paper', k => { const r = D.rng(31); k.fillStyle = '#f3e9d2'; k.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { k.fillStyle = `rgba(${r() < .5 ? '120,90,50' : '255,255,255'},${r() * .12})`; k.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 2); }
        for (let y = 150; y < h; y += 62) D.line(k, [[0, y], [540, y + 1], [w, y]], { stroke: 'rgba(80,130,160,.22)', w: 2.5, j: .8 }); D.line(k, [[96, 0], [97, 960], [96, h]], { stroke: 'rgba(210,70,60,.35)', w: 3, j: .6 }); }), 0, 0);
    },
    ship(c, t) {
      c.drawImage(once('ship', k => { k.fillStyle = '#12161b'; k.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) D.shape(k, [[60 + i * 8, 80 + i * 320], [1020 - i * 8, 80 + i * 320], [1020 - i * 8, 370 + i * 320], [60 + i * 8, 370 + i * 320]], { fill: i % 2 ? '#1a2128' : '#1e262e', stroke: '#0a0d10', w: 9 });
        for (let i = 0; i < 6; i++) for (const x of [86, 994]) for (const y of [106, 344]) D.round(k, x, y + i * 320, 8, 8, { fill: '#3a4650', w: 4, stroke: '#0a0d10' }); }), 0, 0);
      const r = D.rng(8); for (let i = 0; i < 34; i++) { const x = r() < .5 ? 24 + r() * 26 : 1030 + r() * 26, y = r() * h; c.globalAlpha = Math.sin(t * (1 + r() * 2) + i) > -.2 ? 1 : .2; c.fillStyle = ['#ffb347', '#ff5a43', '#62d6c0', '#cfe8ff'][i % 4]; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); } c.globalAlpha = 1;
    },
  };
  W.worlds = worlds; W.PAL = PAL;
})(typeof window === 'undefined' ? globalThis : window);
