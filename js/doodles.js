// Original doodles drawn in code: ink helpers, hand lettering, Rocky, the hero and extras.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  const INK = '#21140c', TAU = Math.PI * 2;
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const D = { boil: 0, INK, rng };

  // --- ink -----------------------------------------------------------------
  function trace(c, pts, closed, soft) {
    c.beginPath();
    if (!soft) { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (closed) c.closePath(); return; }
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) { const s = mid(pts[n - 1], pts[0]); c.moveTo(...s); for (let i = 0; i < n; i++) c.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); c.closePath(); }
    else { c.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...pts[i], ...(i === n - 2 ? pts[n - 1] : mid(pts[i], pts[i + 1]))); if (n === 2) c.lineTo(...pts[1]); }
  }
  function shape(c, pts, o = {}) {
    const { fill, stroke = INK, w = 6, j = 1.6, soft = false, closed = true, seed = 1 } = o, r = rng(seed * 97 + D.boil * 7919 + pts.length);
    trace(c, pts.map(p => [p[0] + (r() - .5) * 2 * j, p[1] + (r() - .5) * 2 * j]), closed, soft);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke && w) { c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  }
  const line = (c, pts, o) => shape(c, pts, { closed: false, soft: true, ...o });
  const oval = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx * 1.03, y + Math.sin(i / n * TAU) * ry * 1.03]);
  const round = (c, x, y, rx, ry, o) => shape(c, oval(x, y, rx, ry), { soft: true, ...o });
  // A limb-like tube: thick outline underneath, colour on top.
  function tube(c, pts, w, color, o = {}) { line(c, pts, { stroke: o.ink || INK, w: w + 12, j: 1, seed: o.seed }); line(c, pts, { stroke: color, w, j: 1, seed: o.seed }); }
  const at = (c, x, y, s, f, rot = 0, flip = false) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(flip ? -s : s, s); f(); c.restore(); };
  // Draws f with a thick pale cut-out edge, like a sticker.
  function sticker(c, x, y, w, h, f, edge = '#fffaf0', px = 14) {
    const mk = () => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
    const art = mk(), a = art.getContext('2d'), sil = mk(), s = sil.getContext('2d');
    a.translate(w / 2, h / 2); f(a);
    s.drawImage(art, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = edge; s.fillRect(0, 0, w, h);
    c.save(); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowOffsetY = 10; c.drawImage(sil, x - w / 2, y - h / 2); c.restore();
    for (let i = 0; i < 12; i++) c.drawImage(sil, x - w / 2 + Math.cos(i / 12 * TAU) * px, y - h / 2 + Math.sin(i / 12 * TAU) * px);
    c.drawImage(art, x - w / 2, y - h / 2);
  }

  // --- hand lettering: single-stroke capitals on a 4 x 6 grid ----------------
  const G = {
    A: '0,6 1.8,0 2.2,0 4,6|.8,4 3.2,4', B: '0,0 0,6 2.6,6 3.8,5.2 3.8,3.8 2.6,3 0,3|2.6,3 3.5,2.3 3.5,.8 2.5,0 0,0', C: '3.8,1 2.8,0 1.2,0 0,1.4 0,4.6 1.2,6 2.8,6 3.8,5',
    D: '0,0 0,6 2.2,6 3.9,4.4 3.9,1.6 2.2,0 0,0', E: '3.6,0 0,0 0,6 3.6,6|0,3 2.9,3', F: '3.6,0 0,0 0,6|0,3 2.8,3', G: '3.8,1 2.8,0 1.2,0 0,1.4 0,4.6 1.2,6 2.8,6 3.9,5 3.9,3.3 2.3,3.3',
    H: '0,0 0,6|3.8,0 3.8,6|0,3 3.8,3', I: '.5,0 .5,6', J: '3,0 3,4.8 2.1,6 .9,6 0,5', K: '0,0 0,6|3.6,0 0,3.4|1.2,2.5 3.8,6', L: '0,0 0,6 3.4,6', M: '0,6 .3,0 2.3,3.8 4.3,0 4.6,6',
    N: '0,6 0,0 3.8,6 3.8,0', O: '2,0 .7,.5 0,1.9 0,4.1 .7,5.5 2,6 3.3,5.5 4,4.1 4,1.9 3.3,.5 2,0', P: '0,6 0,0 2.6,0 3.8,1 3.8,2.4 2.6,3.4 0,3.4', Q: '2,0 .7,.5 0,1.9 0,4.1 .7,5.5 2,6 3.3,5.5 4,4.1 4,1.9 3.3,.5 2,0|2.6,4.4 4.2,6.4',
    R: '0,6 0,0 2.6,0 3.8,1 3.8,2.2 2.6,3.2 0,3.2|1.9,3.2 3.9,6', S: '3.6,.9 2.6,0 1.1,0 .1,1 .3,2.3 3.4,3.6 3.8,4.8 2.8,6 1.1,6 0,5', T: '0,0 4,0|2,0 2,6', U: '0,0 0,4.6 1.2,6 2.7,6 3.8,4.6 3.8,0',
    V: '0,0 2,6 4,0', W: '0,0 1.1,6 2.5,1.8 3.9,6 5,0', X: '0,0 3.8,6|3.8,0 0,6', Y: '0,0 2,3 4,0|2,3 2,6', Z: '.1,0 3.7,0 0,6 3.8,6',
    0: '2,0 .7,.5 .1,1.9 .1,4.1 .7,5.5 2,6 3.3,5.5 3.9,4.1 3.9,1.9 3.3,.5 2,0', 1: '0,1.3 1.5,0 1.5,6', 2: '.1,1.2 1.1,0 2.7,0 3.6,1.1 3.4,2.4 0,6 3.8,6', 3: '.2,.4 1.4,0 2.9,.2 3.5,1.3 2.9,2.6 1.5,2.9 3.1,3.2 3.8,4.5 2.9,5.8 1.3,6 0,5.3',
    4: '2.9,6 2.9,0 0,4.2 4,4.2', 5: '3.5,0 .5,0 .2,2.7 2.2,2.4 3.7,3.4 3.7,4.8 2.5,6 1.1,6 0,5.2', 6: '3.4,.5 2.2,0 .8,1 0,3 .1,4.9 1.3,6 2.8,6 3.8,4.9 3.6,3.5 2.4,2.8 1,3.1 .1,4.2', 7: '0,0 3.8,0 1.4,6',
    8: '2,2.8 .6,2.1 .5,.8 1.6,0 2.6,0 3.6,.8 3.4,2.1 2,2.8 .3,3.8 .1,5 1.3,6 2.8,6 3.9,5 3.7,3.8 2,2.8', 9: '.5,5.6 1.8,6 3.1,5 3.8,3 3.7,1.1 2.5,0 1,0 0,1.1 .2,2.5 1.4,3.2 2.8,2.9 3.7,1.8',
    '.': '.3,5.9 .4,6', ',': '.5,5.7 .1,6.9', '!': '.4,0 .4,4.1|.4,5.9 .4,6', '?': '.1,1.1 1.1,0 2.5,0 3.4,1.1 3,2.4 1.7,3.2 1.7,4.2|1.7,5.9 1.7,6', '-': '.2,3.2 2.4,3.2', "'": '.4,0 .2,1.4', ':': '.3,2 .3,2.1|.3,5.4 .3,5.5',
    '%': '3.8,0 0,6|.9,0 .1,.9 .9,1.8 1.7,.9 .9,0|3,4.2 2.2,5.1 3,6 3.8,5.1 3,4.2', '#': '1.4,.3 .8,5.7|3.2,.3 2.6,5.7|.2,2 3.9,2|0,4 3.7,4', '&': '3.9,6 .7,1.8 .8,.6 1.7,0 2.6,.6 2.5,1.6 .4,3.4 .1,4.9 1.2,6 2.5,5.7 3.8,3.6', '=': '.1,2.2 3.5,2.2|.1,4.1 3.5,4.1', '(': '1.4,-.3 .4,1.6 .4,4.4 1.4,6.3', ')': '.1,-.3 1.1,1.6 1.1,4.4 .1,6.3', '+': '1.8,1.4 1.8,4.8|.1,3.1 3.5,3.1', '/': '2.6,0 0,6',
  };
  const strokes = Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.split('|').map(s => s.split(' ').map(p => p.split(',').map(Number)))]));
  const wide = Object.fromEntries(Object.entries(strokes).map(([k, s]) => [k, Math.max(...s.flat().map(p => p[0]))]));
  const canLetter = t => [...t.toUpperCase()].every(ch => ch === ' ' || strokes[ch]);
  const letterWidth = (t, size, bold = .16) => [...t.toUpperCase()].reduce((a, ch) => a + (ch === ' ' ? 2.4 : wide[ch] + 1.05 + bold * 3), 0) * size / 6;
  // size = cap height. Shrinks to fit maxW.
  function letter(c, text, x, y, size, o = {}) {
    const { color = '#fff', align = 'center', bold = .16, edge, maxW = 940, seed = 3 } = o;
    text = text.toUpperCase().replace(/\s/g, ' ');
    if (!canLetter(text)) { // other scripts or symbols: use the system font
      c.font = `800 ${size * 1.25}px "Avenir Next", "Segoe UI", Roboto, "Noto Sans", sans-serif`; const m = c.measureText(text).width; if (m > maxW) c.font = c.font.replace(/[\d.]+px/, size * 1.25 * maxW / m + 'px');
      c.textAlign = align; c.textBaseline = 'alphabetic'; if (edge) { c.strokeStyle = edge; c.lineWidth = 18; c.lineJoin = 'round'; c.strokeText(text, x, y + size); } c.fillStyle = color; c.fillText(text, x, y + size); return size;
    }
    const full = letterWidth(text, size, bold); if (full > maxW) size *= maxW / full;
    const u = size / 6, w = Math.min(full, maxW), r = rng(seed + D.boil * 131);
    const draw = (col, lw) => { let px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; px += size * bold / 2; let i = 0;
      for (const ch of text) { i++;
        if (ch === ' ') { px += 2.4 * u; continue; }
        const dy = Math.sin(i * 2.3 + seed) * u * .16;
        for (const s of strokes[ch]) { trace(c, s.map(p => [px + (p[0] + (r() - .5) * .1) * u, y + dy + (p[1] + (r() - .5) * .1) * u]), false, false); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
        px += (wide[ch] + 1.05 + bold * 3) * u; } };
    if (edge) draw(edge, size * bold + 18);
    draw(color, size * bold);
    return size;
  }

  // --- Rocky: five limbs, stone facets, no face -------------------------------
  const R = { base: '#8d5c36', lit: '#b98450', dim: '#6b4227', dark: '#4a2c19', teal: '#43c2a6' };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  function seg(c, a, b, wa, wb, fill, seed) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = lerp(a, b, .38), wm = Math.max(wa, wb) * 1.12;
    shape(c, [[a[0] + nx * wa, a[1] + ny * wa], [m[0] + nx * wm, m[1] + ny * wm], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [m[0] - nx * wm, m[1] - ny * wm], [a[0] - nx * wa, a[1] - ny * wa]], { fill, seed });
    const s = nx + ny * .6 < 0 ? 1 : -1; // light comes from the upper left
    shape(c, [[a[0] + s * nx * wa * .75, a[1] + s * ny * wa * .75], [m[0] + s * nx * wm * .8, m[1] + s * ny * wm * .8], [b[0] + s * nx * wb * .7, b[1] + s * ny * wb * .7], [m[0] + s * nx * wm * .15, m[1] + s * ny * wm * .15]], { fill: R.lit, stroke: null, seed });
  }
  function hand(c, k, h, mode, seed) {
    let a = Math.atan2(h[1] - k[1], h[0] - k[0]);
    if (mode === 'foot') a = Math.PI / 2;
    const f = (ang, len, w = 11) => { const d = [Math.cos(a + ang), Math.sin(a + ang)], n = [-d[1], d[0]], m = [h[0] + d[0] * len * .55, h[1] + d[1] * len * .55];
      shape(c, [[h[0] + n[0] * w, h[1] + n[1] * w], [m[0] + n[0] * w, m[1] + n[1] * w], [h[0] + d[0] * len, h[1] + d[1] * len], [m[0] - n[0] * w, m[1] - n[1] * w], [h[0] - n[0] * w, h[1] - n[1] * w]], { fill: R.base, w: 5, seed: seed + ang }); };
    if (mode === 'fist') { shape(c, oval(h[0] + Math.cos(a) * 14, h[1] + Math.sin(a) * 14, 31, 27, 7), { fill: R.base, seed }); for (const q of [-9, 5]) line(c, [[h[0] + Math.cos(a) * 24, h[1] + q], [h[0] + Math.cos(a) * 42, h[1] + q + 1]], { w: 4, soft: false }); return; }
    if (mode === 'down') { a = 0; f(0, 30, 14); a = Math.PI / 2; f(0, 58, 13); return; }
    if (mode === 'foot') { f(-.95, 34); f(.95, 34); f(0, 30); return; }
    f(-.62, 50); f(.62, 50); f(0, 56);
  }
  // Each limb: [shoulder, elbow, hand, hand mode]. Order: back leg, left arm, right arm, left leg, right leg.
  const LEGS = [[[-70, 28], [-150, 70], [-128, 190], 'foot'], [[70, 28], [150, 70], [128, 190], 'foot']];
  const POSES = {
    stand: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-82, -18], [-205, 10], [-215, 150], 'foot'], [[82, -18], [205, 10], [215, 150], 'foot'], ...LEGS],
    wave: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-82, -18], [-205, 10], [-215, 150], 'foot'], [[80, -30], [178, -90], [160, -215], 'open'], ...LEGS],
    cheer: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-80, -30], [-182, -85], [-160, -215], 'open'], [[80, -30], [182, -85], [160, -215], 'open'], ...LEGS],
    bump: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-82, -18], [-205, 10], [-215, 150], 'foot'], [[80, -20], [168, 20], [272, -30], 'fist'], ...LEGS],
    nope: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-82, -18], [-205, 10], [-215, 150], 'foot'], [[80, -25], [170, -100], [235, -70], 'down'], ...LEGS],
    think: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-82, -18], [-205, 10], [-215, 150], 'foot'], [[80, 0], [170, 45], [92, -72], 'open', 1], ...LEGS],
    build: [[[0, 40], [22, 110], [10, 180], 'foot'], [[-80, -30], [-182, -70], [-190, -185], 'fist'], [[80, -30], [182, -70], [190, -185], 'fist'], ...LEGS],
    sleep: [[[0, 40], [10, 80], [0, 92], 'foot'], [[-80, 10], [-150, 30], [-105, 92], 'foot'], [[80, 10], [150, 30], [105, 92], 'foot'], [[-60, 30], [-105, 62], [-50, 92], 'foot'], [[60, 30], [105, 62], [50, 92], 'foot']],
  };
  function rocky(c, x, y, s, pose = 'stand', o = {}) {
    const t = o.t || 0, P = o.tuck ? POSES[pose].map((l, i) => i === 1 ? [[-78, -20], [-150, -62], [-192, 40], 'open'] : l) : POSES[pose], breath = Math.sin(t * 2) * 3;
    at(c, x, y, s, () => {
      const limb = (l, i) => {
        const wig = pose === 'wave' && i === 2 ? Math.sin(t * 7) * 26 : pose === 'cheer' && (i === 1 || i === 2) ? Math.sin(t * 6 + i * 2) * 14 : 0;
        const a = [l[0][0], l[0][1] + breath], k = l[1], h = [l[2][0] + wig, l[2][1]], dim = i === 0;
        seg(c, a, k, 29, 24, dim ? R.dark : R.base, 10 + i); hand(c, k, h, l[3], 30 + i); seg(c, k, h, 25, 17, dim ? R.dim : R.base, 20 + i);
        shape(c, oval(k[0], k[1], 25, 24, 6), { fill: dim ? R.dim : R.lit, w: 5, seed: 40 + i });
        if (i === 1) for (let q = 0; q < 4; q++) { const p = lerp(k, h, .28 + q * .13); line(c, [[p[0] - 13, p[1] - 3], [p[0] + 13, p[1] + 3]], { w: 4, stroke: R.dark, soft: false }); }
        if (i === 4) { const p = lerp(k, h, .5); shape(c, oval(p[0], p[1], 9, 12, 5), { fill: R.teal, w: 3, seed: 5 }); }
      };
      [0, 1, 2].forEach(i => P[i][4] || limb(P[i], i));
      c.save(); c.translate(0, breath);
      const out = [[-98, -14], [-74, -66], [-22, -92], [38, -88], [82, -60], [102, -4], [76, 48], [18, 76], [-40, 70], [-82, 40]];
      const inn = [[-54, -22], [-34, -52], [20, -56], [52, -30], [40, 18], [-22, 26]];
      shape(c, out, { fill: R.base, w: 8, seed: 50 });
      const facet = (p, fill, k) => shape(c, p, { fill, w: 3.5, j: 1, stroke: R.dark, seed: 60 + k });
      facet([out[0], out[1], inn[1], inn[0]], R.lit, 1); facet([out[1], out[2], inn[1]], '#c9955e', 2); facet([out[2], out[3], inn[2], inn[1]], '#d3a26a', 3);
      facet([out[3], out[4], inn[3], inn[2]], R.lit, 4); facet([out[4], out[5], inn[3]], R.base, 5); facet([out[5], out[6], inn[4], inn[3]], R.dim, 6);
      facet([out[6], out[7], inn[4]], R.dark, 7); facet([out[7], out[8], inn[5], inn[4]], R.dim, 8); facet([out[8], out[9], inn[5]], R.dim, 9); facet([out[9], out[0], inn[0], inn[5]], R.base, 10);
      facet(inn, '#a5713f', 11);
      line(c, [[-30, -28], [-8, -36], [22, -34]], { w: 4, stroke: R.dark }); line(c, [[-26, -12], [0, -20], [30, -16]], { w: 4, stroke: R.dark }); line(c, [[-18, 4], [2, -3], [24, 2]], { w: 4, stroke: R.dark });
      shape(c, [[-76, 6], [-62, -4], [-58, 14], [-70, 24]], { fill: R.teal, w: 3 }); shape(c, [[62, -44], [74, -36], [66, -26]], { fill: R.teal, w: 3 });
      shape(c, out, { w: 8, seed: 50 });
      c.restore();
      [3, 4].forEach(i => limb(P[i], i)); if (P[2][4]) limb(P[2], 2);
      if (pose === 'build') { wrench(c, -192, -238, 1); hammer(c, 194, -232, 1); }
      if (o.hat) { shape(c, [[-38, -84], [4, -190], [44, -82]], { fill: '#ff6b5e' }); line(c, [[-22, -120], [28, -112]], { stroke: '#ffe27a', w: 9 }); round(c, 4, -192, 14, 14, { fill: '#ffe27a' }); }
    }, o.rot || 0, o.flip);
    if (o.notes) notes(c, x + (o.flip ? -1 : 1) * 40 * s, y - 250 * s, s, t);
  }
  const wrench = (c, x, y, s) => at(c, x, y, s, () => { shape(c, [[-9, 70], [-9, -20], [-28, -38], [-24, -64], [-10, -48], [10, -48], [24, -64], [28, -38], [9, -20], [9, 70]], { fill: '#9fb4bd', w: 5 }); }, -.15);
  const hammer = (c, x, y, s) => at(c, x, y, s, () => { shape(c, [[-8, 70], [-8, -30], [8, -30], [8, 70]], { fill: '#d9a25f', w: 5 }); shape(c, [[-42, -62], [42, -62], [42, -28], [-42, -28]], { fill: '#8595a0', w: 5 }); }, .12);

  function note(c, x, y, s, color = '#ffe27a', two = false) {
    at(c, x, y, s, () => { const q = o => { line(c, [[12, 0], [12, -58]], { soft: false, ...o }); if (two) { line(c, [[58, -8], [58, -66]], { soft: false, ...o }); line(c, [[12, -58], [58, -66]], { soft: false, ...o }); } else line(c, [[12, -58], [32, -46], [34, -28]], o); };
      q({ w: 17 }); round(c, 0, 0, 15, 12, { fill: color, w: 6 }); if (two) round(c, 46, -8, 15, 12, { fill: color, w: 6 }); q({ w: 7, stroke: color }); }, -.08);
  }
  function notes(c, x, y, s, t, color) { for (let i = 0; i < 4; i++) { const k = (t * .22 + i / 4) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI); note(c, x + Math.sin(i * 2.4 + k * 4) * 130 * s, y + 60 * s - k * 220 * s, s * (.8 + i % 2 * .3), color, i % 2 === 1); c.restore(); } }

  // --- Clear faceted ball: a rotating icosahedron -------------------------------
  const F = (1 + Math.sqrt(5)) / 2, V = [];
  for (const a of [-1, 1]) for (const b of [-F, F]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const E = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(Math.hypot(...V[i].map((v, k) => v - V[j][k])) - 2) < .01) E.push([i, j]);
  function ball(c, x, y, r, t, inside, o = {}) {
    const ca = Math.cos(t * .35 + .4), sa = Math.sin(t * .35 + .4), P = V.map(([a, b, d]) => { const X = a * ca - d * sa, Z = a * sa + d * ca, Y = b * .92 - Z * .39; return [x + X / 1.902 * r, y + Y / 1.902 * r, b * .39 + Z * .92]; });
    const edges = front => { for (const [i, j] of E) if ((P[i][2] + P[j][2] > 0) === front) line(c, [P[i], P[j]], { soft: false, stroke: o.ink || INK, w: front ? 8 : 4, j: 1, seed: i * 12 + j }); };
    c.save(); c.globalAlpha = .5; edges(false); c.restore();
    round(c, x, y, r * .97, r * .97, { fill: o.glass || 'rgba(190,235,235,.16)', stroke: null });
    if (inside) inside();
    edges(true);
    line(c, [[x - r * .62, y - r * .4], [x - r * .45, y - r * .62], [x - r * .2, y - r * .75]], { stroke: 'rgba(255,255,255,.65)', w: 9 });
  }

  // --- The hero: a cartoon science teacher ---------------------------------------
  const H = { skin: '#f1bd92', shade: '#d99a6e', hair: '#5b3420', tee: '#fbf3e4', red: '#d8432f', redD: '#a92f22' };
  function heroHead(c, o = {}) {
    round(c, -52, 6, 13, 18, { fill: H.skin }); round(c, 52, 6, 13, 18, { fill: H.skin });
    shape(c, [[-50, -34], [50, -34], [54, 12], [38, 56], [0, 74], [-38, 56], [-54, 12]], { fill: H.skin, soft: true, w: 7 });
    shape(c, [[-58, 4], [-66, -36], [-50, -72], [-60, -92], [-26, -84], [-12, -110], [10, -86], [36, -104], [40, -78], [66, -74], [56, -46], [62, 2], [48, -26], [26, -36], [6, -26], [-14, -40], [-36, -24], [-48, -26]], { fill: H.hair, w: 7, seed: 8 });
    line(c, [[-30, -66], [-8, -76], [14, -62]], { stroke: '#8a5636', w: 5 });
    if (o.asleep) { line(c, [[-34, 6], [-23, 13], [-12, 6]], { w: 5 }); line(c, [[12, 6], [23, 13], [34, 6]], { w: 5 }); line(c, [[-8, 44], [2, 48], [12, 43]], { w: 5 }); }
    else {
      for (const x of [-24, 24]) { shape(c, [[x - 20, -12], [x + 20, -12], [x + 18, 18], [x - 18, 18]], { fill: 'rgba(255,255,255,.5)', w: 5, soft: false }); round(c, x + (o.look || 0) * 6, 4, 4.5, 6, { fill: INK, w: 1 }); line(c, [[x - 14, -24 - (o.wow ? 6 : 0)], [x, -29 - (o.wow ? 8 : 0)], [x + 13, -24 - (o.wow ? 6 : 0)]], { w: 6, stroke: H.hair }); }
      line(c, [[-5, -4], [5, -4]], { w: 5, soft: false });
      if (o.wow) round(c, 2, 47, 11, 13, { fill: '#7a2a20', w: 5 }); else shape(c, [[-18, 40], [2, 44], [22, 38], [12, 54], [-6, 55]], { fill: '#fff', w: 5, soft: true });
    }
    line(c, [[2, 18], [8, 28], [-1, 31]], { w: 4, stroke: H.shade });
  }
  const HERO = { // [shoulder, elbow, hand] for left and right arms
    stand: [[[-66, -100], [-98, -30], [-84, 40]], [[66, -100], [98, -30], [84, 40]]], bump: [[[-66, -100], [-98, -30], [-84, 40]], [[62, -98], [124, -46], [226, -36]]],
    cheer: [[[-66, -100], [-128, -160], [-112, -250]], [[66, -100], [128, -160], [112, -250]]], point: [[[-66, -100], [-98, -30], [-84, 40]], [[62, -98], [124, -120], [196, -176]]],
  };
  function hero(c, x, y, s, pose = 'stand', o = {}) {
    at(c, x, y, s, () => {
      if (o.bust) { at(c, 0, -212, 1.05, () => heroHead(c, o)); return; }
      const [L, Rr] = HERO[pose], arm = a => { tube(c, a, 28, H.skin); tube(c, [a[0], lerp(a[0], a[1], .62)], 40, H.tee); round(c, a[2][0], a[2][1], 23, 21, { fill: H.skin }); };
      if (o.legs !== false) { tube(c, [[-30, 60], [-38, 150], [-40, 236]], 54, H.red); tube(c, [[30, 60], [38, 150], [40, 236]], 54, H.red); shape(c, [[-76, 232], [-14, 232], [-12, 266], [-88, 266]], { fill: '#3a3330' }); shape(c, [[76, 232], [14, 232], [12, 266], [88, 266]], { fill: '#3a3330' }); }
      arm(L);
      shape(c, [[-24, -136], [24, -136], [74, -112], [66, -20], [64, 62], [-64, 62], [-66, -20], [-74, -112]], { fill: H.tee, soft: false, w: 7 });
      line(c, [[-26, -134], [0, -116], [26, -134]], { stroke: H.red, w: 11 });
      shape(c, [[-70, 36], [70, 36], [72, 80], [-72, 80]], { fill: H.red, w: 7 }); // jumpsuit tied round the waist
      shape(c, [[-10, 52], [-44, 122], [-20, 130], [6, 70], [30, 128], [52, 116], [18, 50]], { fill: H.redD, w: 6 }); round(c, 4, 56, 17, 14, { fill: H.red });
      at(c, 0, -62, .5, () => { for (let i = 0; i < 3; i++) at(c, 0, 0, 1, () => round(c, 0, 0, 46, 16, { w: 7, stroke: H.red }), i * Math.PI / 3); round(c, 0, 0, 8, 8, { fill: H.red, w: 2 }); });
      arm(Rr);
      tube(c, [[0, -150], [0, -134]], 28, H.shade);
      at(c, 0, -212, 1.05, () => heroHead(c, o), Math.sin((o.t || 0) * 1.6) * .03);
    }, o.rot || 0, o.flip);
  }
  // Spacesuit seen from behind, floating.
  function astronaut(c, x, y, s, o = {}) {
    const t = o.t || 0, a = o.color || '#1c1a17', rim = o.rim || '#6f7d45', k = Math.sin(t) * 8;
    at(c, x, y, s, () => {
      const K = '#0a0908';
      const T = (p, wa, wb, seed) => { const q = p.map((v, i) => [v, wa + (wb - wa) * i / (p.length - 1)]), L = [], Rr = [];
        q.forEach(([v, r], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * r, (b[0] - a[0]) / l * r]; L.push([v[0] + n[0], v[1] + n[1]]); Rr.unshift([v[0] - n[0], v[1] - n[1]]); });
        shape(c, [...L, ...Rr], { fill: a, stroke: K, w: 6, seed }); line(c, L.map(v => [v[0] - 3, v[1]]).slice(0, -1), { stroke: rim, w: 4, seed }); };
      T([[-20, 44], [-34, 92], [-30, 136 + k * .4], [-44, 178 + k]], 23, 14, 1); shape(c, [[-60, 174 + k], [-32, 176 + k], [-30, 206 + k], [-58, 212 + k]], { fill: K, w: 5, stroke: K });
      T([[20, 44], [44, 84], [40, 126], [14, 152 - k]], 23, 14, 2); shape(c, [[26, 140 - k], [18, 172 - k], [-10, 176 - k], [-6, 148 - k]], { fill: K, w: 5, stroke: K });
      T([[-38, -46], [-78, -36], [-104, -4], [-132, 26 + k]], 19, 12, 3); round(c, -138, 34 + k, 15, 14, { fill: K, w: 3, stroke: K });
      T([[38, -46], [74, -20], [86, 18], [118, 38 - k]], 19, 12, 4); round(c, 126, 42 - k, 15, 14, { fill: K, w: 3, stroke: K });
      shape(c, [[-46, -58], [-20, -70], [20, -70], [46, -58], [42, 10], [34, 58], [-34, 58], [-42, 10]], { fill: a, w: 6, stroke: K });
      round(c, 0, -92, 33, 35, { fill: a, w: 6, stroke: K }); line(c, [[-24, -104], [-12, -118], [8, -120]], { stroke: rim, w: 5 });
      shape(c, [[-32, -62], [32, -62], [38, -40], [36, 26], [-36, 26], [-38, -40]], { fill: '#2c2924', w: 6, stroke: K });
      line(c, [[-34, -30], [34, -30]], { stroke: K, w: 5, soft: false }); for (const q of [-12, 0, 12]) line(c, [[-22, q], [22, q]], { stroke: rim, w: 3, soft: false }); round(c, 14, -46, 5, 5, { fill: '#ff5a43', w: 2 });
    }, (o.rot || 0) + Math.sin(t * .7) * .05);
  }
  function tether(c, a, b, t, color = '#0d0c0a') { const s = Math.sin(t * .9) * 26, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; line(c, [a, [m[0] - 90 + s, m[1] - 60], [m[0] + 90 - s, m[1] + 50], b], { stroke: color, w: 8 }); }
  // Nose of the ship, seen from above and behind.
  function ship(c, x, y, s, o = {}) {
    const dk = '#0e0c0b', md = '#1f1b19', li = o.rim || '#75824a';
    at(c, x, y, s, () => {
      shape(c, [[-250, 0], [250, 0], [420, 520], [-420, 520]], { fill: dk, stroke: null });
      for (let i = -3; i <= 3; i++) line(c, [[i * 72, 20], [i * 118, 500]], { stroke: i % 2 ? md : li, w: i % 2 ? 16 : 5, soft: false, seed: i + 9 });
      for (const q of [130, 270, 410]) line(c, [[-260 - q * .3, q], [0, q + 46], [260 + q * .3, q]], { stroke: md, w: 20 });
      const arc = (rx, ry, y0, w, col) => line(c, Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i / 12 * Math.PI; return [Math.cos(a) * rx, y0 + Math.sin(a) * ry]; }), { stroke: col, w });
      shape(c, Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i / 12 * Math.PI; return [Math.cos(a) * 262, 50 + Math.sin(a) * 190]; }), { fill: 'rgba(10,9,8,.55)', stroke: null });
      arc(262, 190, 50, 34, dk); arc(170, 104, 50, 24, dk);
      for (let i = 1; i < 9; i++) { const a = Math.PI + i / 9 * Math.PI; line(c, [[Math.cos(a) * 170, 50 + Math.sin(a) * 104], [Math.cos(a) * 262, 50 + Math.sin(a) * 190]], { stroke: dk, w: 15, soft: false }); }
      arc(270, 199, 48, 5, li); arc(176, 110, 48, 4, li);
      round(c, 0, 50, 168, 62, { fill: md, stroke: dk, w: 10 });
      for (const [q, col] of [[-90, '#ffcf5c'], [-30, '#ff5a43'], [30, '#ffcf5c'], [90, '#7fd6c2']]) round(c, q, 52, 11, 9, { fill: col, stroke: null });
    });
  }
  function star(c, x, y, r, color, rot = 0) { shape(c, Array.from({ length: 10 }, (_, i) => { const a = rot + i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * .42 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), { fill: color, stroke: null, j: r * .06 }); }

  Object.assign(D, { shape, line, oval, round, tube, at, sticker, letter, canLetter, letterWidth, rocky, POSES, note, notes, ball, hero, astronaut, tether, ship, star, lerp });
  W.doodles = D;
})(typeof window === 'undefined' ? globalThis : window);
