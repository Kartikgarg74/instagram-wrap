// The other story cards. Same 1080 x 1920 canvas and helpers as cards.js.
(root => {
  const W = root.Wrapped, D = W.doodles, B = W.worlds, S = W.str, { cards, text, title, panel, wrap, num, ago } = W.cards;
  const INKY = '#4a2c19', MON = Array.from({ length: 12 }, (_, m) => new Date(2026, m, 1).toLocaleDateString(undefined, { month: 'short' }));
  const day = (t, utc, o) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...o, ...(utc ? { timeZone: 'UTC' } : {}) });
  const dur = m => m < 60 ? Math.round(m) + ' min' : (m / 60).toFixed(m < 600 ? 1 : 0) + ' hr';
  const pct = v => Math.round(v * 100) + '%';
  const hour = h => new Date(2026, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' });
  const rect = (c, x, y, w, h, o) => D.shape(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o);
  const head = (c, small, big, o = {}) => { D.letter(c, small, 540, 105, 54, { color: o.a || '#ffd98a' }); D.letter(c, big, 540, 200, o.size || 110, { color: o.b || '#fff', edge: o.edge, bold: .2 }); };
  function monitor(c, x, y, w, h, glow = '#0d2f33') { rect(c, x - 14, y - 14, w + 28, h + 28, { fill: '#39444d', stroke: '#07090b', w: 8 }); rect(c, x, y, w, h, { fill: glow, stroke: '#07090b', w: 5 }); c.fillStyle = 'rgba(160,255,235,.05)'; for (let q = y + 8; q < y + h - 4; q += 12) c.fillRect(x + 4, q, w - 8, 4); }
  const beetle = (c, x, y, s, t, load) => D.at(c, x, y, s, () => {
    for (const q of [-1, 1]) D.shape(c, [[q * 40, -8], [q * 118, -46], [q * 128, 18], [q * 44, 22]], { fill: '#2f6f9f', w: 6 });
    D.round(c, 0, 0, 56, 40, { fill: '#e9e2d2', w: 7 }); D.shape(c, [[-22, -38], [22, -38], [15, -66], [-15, -66]], { fill: '#c93a2b', w: 6 }); D.round(c, 0, 2, 20, 17, { fill: '#2b3a44', w: 5 }); D.round(c, 5, -4, 5, 5, { fill: '#9fe8ff', stroke: null });
    D.shape(c, [[-18, 40], [18, 40], [0, 82 + Math.sin(t * 14) * 12]], { fill: '#ffb347', stroke: '#ff5a43', w: 5 });
    if (load) for (let i = 0; i < 5; i++) D.at(c, -60 + i * 30, -102 - (i % 2) * 34, 1, () => { rect(c, -24, -32, 48, 64, { fill: ['#e2513c', '#2f8f83', '#7a4a9c', '#f6b94c', '#3d6ea8'][i], w: 5 }); D.shape(c, [[-8, -12], [13, 0], [-8, 12]], { fill: '#fff', stroke: null }); }, (i - 2) * .14);
  }, Math.sin(t * 1.5 + x) * .08);
  const jar = (c, x, y, w, h, fill, color, t, i = 0) => { const top = y + h - 14 - (h - 50) * fill, wob = Math.sin(t * 2 + i) * 5; D.shape(c, [[x + 8, top + wob], [x + w - 8, top - wob], [x + w - 10, y + h - 9], [x + 10, y + h - 9]], { fill: color, stroke: null }); D.shape(c, [[x + 12, y + 22], [x, y + 52], [x + 2, y + h - 12], [x + 16, y + h], [x + w - 16, y + h], [x + w - 2, y + h - 12], [x + w, y + 52], [x + w - 12, y + 22]], { fill: 'rgba(210,240,240,.28)', w: 7 }); rect(c, x + 8, y - 8, w - 16, 32, { fill: '#8a5a33', w: 6 }); D.line(c, [[x + 18, y + 64], [x + 16, y + h - 44]], { stroke: 'rgba(255,255,255,.75)', w: 8 }); };
  const mop = (c, x, y, s, t) => D.at(c, x, y, s, () => { D.tube(c, [[0, 60], [0, 300]], 16, '#c99655'); for (let i = -5; i <= 5; i++) D.tube(c, [[i * 7, -30], [i * 13, 20], [i * 15 + Math.sin(t * 2 + i) * 6, 84]], 12, i % 2 ? '#efe5cf' : '#d9cbb0'); rect(c, -44, -46, 88, 28, { fill: '#5d7f8c', w: 6 }); for (const q of [-22, 22]) D.round(c, q, 26, 18, 16, { fill: '#fff', w: 5 }); D.line(c, [[-5, 26], [5, 26]], { w: 5, soft: false }); for (const q of [-22, 22]) D.round(c, q + 3, 28, 5, 6, { fill: D.INK, stroke: null }); D.shape(c, [[-62, 190], [0, 110], [62, 190]], { fill: '#e2513c', w: 6 }); }, Math.sin(t) * .06);
  const blob = (c, x, y, s, t) => D.at(c, x, y, s, () => { const p = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, r = 170 + Math.sin(a * 3 + t * 2) * 22 + Math.sin(a * 5 - t) * 12; return [Math.cos(a) * r * 1.15, Math.sin(a) * r]; }); D.shape(c, p, { fill: '#8fd6a0', w: 9, soft: true }); for (const [a, b, r] of [[-90, 60, 26], [80, 80, 18], [110, -60, 22], [-20, 110, 15]]) D.round(c, a, b, r, r, { fill: '#5fae78', w: 4, stroke: '#3d7f55' }); for (const q of [-46, 46]) { D.round(c, q, -44, 26, 30, { fill: '#fff', w: 6 }); D.round(c, q + 6, -40, 10, 13, { fill: D.INK, stroke: null }); } D.shape(c, [[-64, 12], [64, 12], [34, 66], [-34, 66]], { fill: '#7a2a20', w: 7, soft: true }); });
  const speck = (c, x, y, r, t, plain) => { const g = c.createRadialGradient(x, y, r * .3, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,120,110,.75)'); g.addColorStop(1, 'rgba(255,60,60,0)'); c.fillStyle = g; c.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5); D.round(c, x, y, r, r, { fill: '#e8364a', w: 6, stroke: '#4a0410' }); if (!plain) D.round(c, x - r * .3, y - r * .3, r * .2, r * .14, { fill: '#ffd0d3', stroke: null }); };
  const bunk = (c, x, y, s, t) => D.at(c, x, y, s, () => { rect(c, -330, 60, 660, 60, { fill: '#5b6a75', w: 8 }); D.shape(c, [[-310, -10], [-150, -20], [-140, 60], [-310, 60]], { fill: '#f3ecdf', w: 7 }); D.at(c, -215, -42, 1, () => D.hero(c, 0, 212, 1, 'stand', { asleep: true, bust: true, t }), -.12); D.shape(c, [[-160, -24], [20, -62], [220, -46], [318, 0], [318, 72], [-170, 72]], { fill: '#d8432f', w: 8, soft: false }); for (const q of [-90, 20, 130, 230]) D.line(c, [[q, -30], [q + 14, 20], [q + 4, 66]], { stroke: '#a92f22', w: 6 }); for (let i = 0; i < 3; i++) D.letter(c, 'z', -120 + i * 44, -170 - i * 46 - Math.sin(t * 2 + i) * 8, 34 + i * 12, { color: '#cfe8ff' }); });

  cards.numbers = (c, t, s) => {
    B.ship(c, t); head(c, 'Mission log', s.period.label.replace(/^Your /, ''), { size: 100 });
    const items = [[s.messages, 'messages'], [s.chats, 'chats'], [s.sentTexts, 'texts you sent'], [s.reels.sent, 'reels you sent'], [s.likes, 'posts liked'], [s.saves, 'posts saved']];
    items.forEach(([v, l], i) => { const x = 90 + i % 2 * 465, y = 370 + (i / 2 | 0) * 265; monitor(c, x, y, 435, 225); D.letter(c, num(v), x + 217, y + 45, 80, { color: '#8ff5dc', maxW: 380 }); text(c, l, x + 217, y + 188, 36, { color: '#d5fff5' }); });
    D.shape(c, [[190, 1920], [230, 1540], [850, 1540], [890, 1920]], { fill: '#0b1114', w: 10, stroke: '#4d5b66' });
    D.hero(c, 540, 1640, 1.3, 'cheer', { wow: true, t }); D.shape(c, [[170, 1920], [200, 1690], [880, 1690], [910, 1920]], { fill: '#55646f', w: 10 }); text(c, 'You wake up. A whole year has passed.', 540, 1820, 38, { color: '#fff', maxW: 640 });
  };
  cards.minutes = (c, t, s) => {
    B.paper(c); const T = s.time; head(c, 'Time spent', num(T.total) + ' min', { a: '#2f6f9f', b: INKY, size: 140 });
    text(c, T.source === 'typed' ? 'from your phone’s daily average' : 'estimated from what you did', 540, 420, 38, { color: '#7a4a2a' });
    D.at(c, 360, 830, 1, () => { D.round(c, 0, 0, 250, 250, { fill: '#fffaf0', w: 14 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; D.line(c, [[Math.cos(a) * 205, Math.sin(a) * 205], [Math.cos(a) * (i % 3 ? 222 : 175), Math.sin(a) * (i % 3 ? 222 : 175)]], { w: i % 3 ? 7 : 12, soft: false }); } for (const [sp, l, w, col] of [[.1, 110, 15, INKY], [1.2, 165, 10, INKY], [6.2, 180, 5, '#e2513c']]) { const a = t * sp - 1.2; D.line(c, [[0, 0], [Math.cos(a) * l, Math.sin(a) * l]], { w, stroke: col, soft: false }); } D.round(c, 0, 0, 14, 14, { fill: '#e2513c', w: 5 }); });
    D.rocky(c, 760, 1060, .95, 'think', { t }); D.letter(c, '?', 905, 700 + Math.sin(t * 3) * 10, 110, { color: '#e2513c' }); D.letter(c, '?', 805, 670 + Math.sin(t * 3 + 1) * 10, 74, { color: '#2f8f83' });
    [[dur(T.perDay), 'a day'], [(T.total / 1440).toFixed(1), 'full days'], [num(T.sessions), 'visits']].forEach(([v, l], i) => { const x = 85 + i * 310; panel(c, x, 1340, 290, 230, '#fffaf0', INKY); D.letter(c, v, x + 145, 1382, 74, { color: '#c93a2b', maxW: 240 }); text(c, l, x + 145, 1530, 36, { color: INKY }); });
    wrap(c, T.source === 'typed' ? 'Weekly and monthly charts are scaled to match this figure.' : 'Counted from messages, likes, saves and comments. Quiet scrolling leaves no trace, so the real number is probably higher.', 540, 1660, 34, { color: '#7a4a2a', maxW: 860 });
  };
  cards.weeks = (c, t, s) => {
    B.petrova(c, t); head(c, 'Your red line', 'Week by week', { a: '#ffc9cc', edge: '#3f0409' });
    const T = s.time, ws = T.weeks, max = Math.max(1, ...ws.map(w => w.minutes)), X = i => 120 + 840 * i / Math.max(1, ws.length - 1), Y = m => 1200 - 640 * m / max;
    panel(c, 60, 430, 960, 880, 'rgba(24,2,6,.84)', '#ff8c93');
    [0, .5, 1].forEach(k => { D.line(c, [[120, Y(max * k)], [960, Y(max * k)]], { stroke: 'rgba(255,190,195,.25)', w: 3, soft: false, j: 0 }); if (k === 1) text(c, dur(max * k), 125, Y(max * k) - 12, 26, { align: 'left', color: '#ffb9be' }); });
    const pts = ws.map((w, i) => [X(i), Y(w.minutes)]); c.save(); c.shadowColor = '#ff4b57'; c.shadowBlur = 30; if (pts.length > 1) D.line(c, pts, { stroke: '#ff5a66', w: 13, soft: false, j: 1 }); c.restore(); if (pts.length > 1) D.line(c, pts, { stroke: '#ffd0d3', w: 4, soft: false, j: 1 });
    const seen = new Set(); ws.forEach((w, i) => { const m = new Date(w.start).getMonth(); if (!seen.has(m) && (seen.add(m), ws.length < 30 || m % 2 === 0)) text(c, MON[m], X(i), 1262, 28, { color: '#ffb9be' }); });
    for (const [w, col] of [[T.most, '#ffe95a'], [T.least, '#8fe3ff']]) if (w) { const i = ws.indexOf(w); D.star(c, X(i), Y(w.minutes), 34, col, t * .5); }
    [[T.most, 'Most used week', '#ffe95a'], [T.least, 'Least used week', '#8fe3ff']].forEach(([w, l, col], i) => { const x = 60 + i * 490; panel(c, x, 1370, 470, 340, 'rgba(24,2,6,.84)', col); text(c, l, x + 235, 1435, 38, { color: col, weight: 800 }); D.letter(c, w ? dur(w.minutes) : '-', x + 235, 1470, 92, { maxW: 410 }); text(c, w ? `${day(w.start)} to ${day(new Date(w.start).setDate(new Date(w.start).getDate() + 6))}` : '', x + 235, 1660, 36, { color: '#ffdfe1', maxW: 420 }); });
    text(c, T.source === 'typed' ? 'Scaled to your phone’s average' : 'Estimated from your activity', 540, 1800, 32, { color: '#ffd0d3' });
  };
  cards.months = (c, t, s) => {
    B.ship(c, t); const M = s.time.months, max = Math.max(1, ...M.map(m => m.minutes)), best = M.reduce((a, b) => b.minutes > a.minutes ? b : a);
    head(c, 'Star chart', `${new Date(2026, best.month, 1).toLocaleDateString(undefined, { month: 'long' })} burned brightest`, { size: 84 }); monitor(c, 75, 360, 930, 1230, '#071a22');
    const r = D.rng(3); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(200,240,255,${.2 + r() * .6})`; c.fillRect(90 + r() * 900, 375 + r() * 1200, 4, 4); }
    const col = ['#e2513c', '#f6b94c', '#8fc21a', '#43c2a6', '#3d8fc8', '#a06ad0'];
    M.forEach((m, i) => { const x = 230 + i % 3 * 310, y = 500 + (i / 3 | 0) * 300 + Math.sin(t + i) * 5, R = 20 + 82 * Math.sqrt(m.minutes / max), off = !m.minutes; D.round(c, x, y, R, R, { fill: off ? '#22313a' : col[i % 6], w: 7 }); if (!off) { c.save(); c.globalAlpha = .4; D.line(c, [[x - R * .7, y - R * .1], [x, y + R * .12], [x + R * .72, y - R * .12]], { stroke: '#fff', w: R * .14 }); c.restore(); if (m === best) D.line(c, D.oval(x, y, R * 1.5, R * .42).concat([[x + R * 1.54, y]]), { stroke: '#ffe95a', w: 8 }); } text(c, MON[i], x, y + 130, 34, { weight: 800, color: off ? '#5d7480' : '#d5fff5' }); text(c, off ? '-' : dur(m.minutes), x, y + 166, 28, { color: off ? '#5d7480' : '#8ff5dc' }); });
    D.rocky(c, 860, 1770, .5, 'wave', { t }); text(c, 'Bigger planet, more Instagram.', 90, 1760, 42, { align: 'left', color: '#fff', maxW: 560 });
  };
  cards.rhythm = (c, t, s) => {
    B.ship(c, t); const T = s.time, peak = T.hours.indexOf(Math.max(...T.hours)), max = Math.max(1, ...T.hours), wd = T.weekdays.indexOf(Math.max(...T.weekdays));
    head(c, 'You are most awake at', hour(peak), { size: 130 }); monitor(c, 75, 410, 930, 470);
    T.hours.forEach((n, h) => { const x = 105 + h * 36.4, b = 10 + 330 * n / max; rect(c, x, 800 - b, 27, b, { fill: h < 5 ? '#a06ad0' : h === peak ? '#ffe95a' : '#43c2a6', w: 3, j: .8 }); if (h % 6 === 0) text(c, hour(h), x + 13, 850, 26, { color: '#d5fff5' }); });
    [[pct(T.night), 'midnight to 5 am'], [new Date(2026, 0, 4 + wd).toLocaleDateString(undefined, { weekday: 'long' }), 'busiest weekday'], [T.busiest ? day(T.busiest.day, true) : '-', 'busiest day']].forEach(([v, l], i) => { const x = 65 + i * 325; panel(c, x, 940, 300, 210, '#0d1a20', ['#a06ad0', '#43c2a6', '#ffe95a'][i]); title(c, v, x + 150, 985, 58, { color: '#fff', maxW: 250 }); text(c, l, x + 150, 1112, 32, { color: '#d5fff5', maxW: 260 }); });
    bunk(c, 350, 1560, .82, t); D.rocky(c, 845, 1535, .72, 'stand', { t }); D.letter(c, T.night > .15 ? 'Sleep now, question?' : 'You sleep. I watch.', 540, 1770, 54, { color: '#ffd98a' });
  };
  cards.crew = (c, t, s) => {
    B.paper(c); head(c, 'Your crew', s.top.length > 1 ? `Top ${s.top.length} chats` : 'Top chat', { a: '#2f6f9f', b: INKY, size: 104 });
    rect(c, 60, 360, 960, 1290, { fill: '#fbfbf6', stroke: '#6b7780', w: 18 }); const max = s.top[0].score, H = 122;
    s.top.forEach((a, i) => { const y = 385 + i * H, col = ['#c93a2b', '#2f8f83', '#3d6ea8'][i % 3]; D.shape(c, [[90, y + 96], [90 + 900 * a.score / max, y + 96], [90 + 900 * a.score / max, y + 108], [90, y + 108]], { fill: col, stroke: null }); D.letter(c, String(i + 1), 130, y + 26, 54, { color: col, maxW: 70 }); text(c, a.name, 185, y + 70, 46, { align: 'left', color: '#2a2420', weight: 800, maxW: 440 }); text(c, `${num(a.texts[0] + a.texts[1])} texts`, 830, y + 34, 27, { align: 'right', color: '#2a2420', maxW: 200 }); text(c, `${num(a.reels[0] + a.reels[1])} reels`, 830, y + 61, 27, { align: 'right', color: '#7a4a2a', maxW: 200 }); text(c, `${num(a.posts[0] + a.posts[1])} posts`, 830, y + 88, 27, { align: 'right', color: '#7a4a2a', maxW: 200 }); text(c, `you ${pct(a.myShare)}`, 990, y + 66, 29, { align: 'right', color: col, weight: 800, maxW: 140 }); });
    D.rocky(c, 870, 1790, .48, 'cheer', { t }); text(c, 'Texts, reels and posts score 1 each.', 80, 1750, 36, { align: 'left', color: INKY }); text(c, 'Both sides must send at least 20%.', 80, 1800, 36, { align: 'left', color: INKY });
  };
  cards.orbit = (c, t, s) => {
    B.adrian(c, t); head(c, 'Still in orbit', `${s.orbit.length} more human${s.orbit.length > 1 ? 's' : ''}`, { a: '#e3f7a8', edge: '#142005', size: 88 }); text(c, 'You both keep the signal alive', 540, 372, 38, { color: '#fff' });
    s.orbit.slice(0, 6).forEach((a, i) => { const x = 290 + i % 2 * 500, y = 640 + (i / 2 | 0) * 390 + (i % 2) * 90 + Math.sin(t + i) * 12; beetle(c, x, y, 1.05, t + i); panel(c, x - 205, y + 105, 410, 128, 'rgba(12,20,4,.86)', '#d6f27a'); text(c, a.name, x, y + 158, 42, { weight: 800, maxW: 370 }); text(c, `${num(a.texts[0] + a.texts[1])} texts, ${num(a.reels[0] + a.reels[1])} reels, ${num(a.posts[0] + a.posts[1])} posts`, x, y + 206, 30, { color: '#dff98a', maxW: 370 }); });
  };
  cards.groups = (c, t, s) => {
    B.pop(c, t, '#7fb069', '#8dbd77'); head(c, 'Everyone talks at once', 'Group chats', { a: '#1f3d17', edge: '#1f3d17', size: 124 });
    [[250, 640, 'cheer', .62], [830, 640, 'wave', .62], [540, 760, 'cheer', .82]].forEach(([x, y, p, q], i) => { D.notes(c, x, y - 60, .8, t + i * 1.3, ['#ffe27a', '#ff8f6b', '#8fe3ff'][i]); D.rocky(c, x, y, q, p, { t: t + i, hat: i === 2 }); });
    const max = s.groups[0].total; s.groups.slice(0, 5).forEach((g, i) => { const y = 1060 + i * 150; rect(c, 80, y, 920, 122, { fill: '#fffaf0', w: 7, seed: i }); rect(c, 84, y + 94, 912 * g.total / max, 24, { fill: ['#e2513c', '#7a4a9c', '#2f8f83', '#c9791b', '#3d6ea8'][i], stroke: null }); text(c, g.name, 112, y + 66, 44, { align: 'left', color: '#2a2420', weight: 800, maxW: 560 }); text(c, `${num(g.total)} messages`, 970, y + 64, 36, { align: 'right', color: '#5a2413', maxW: 280 }); });
  };
  cards.streaks = (c, t, s) => {
    B.tunnel(c, t); const a = s.streaks[0]; head(c, 'Longest streak', `${a.days} days`, { edge: '#2a1206', size: 150 }); title(c, a.name, 540, 395, 64, { color: '#ffdf9c' }); text(c, `${day(a.from, true)} to ${day(a.to, true)}`, 540, 520, 38, { color: '#ffe9c2' });
    D.shape(c, [[90, 610], [420, 570], [980, 596], [1010, 900], [970, 1130], [520, 1160], [100, 1120], [66, 860]], { fill: '#7a4c2c', w: 12 });
    const n = Math.min(a.days, 100), k = Math.ceil(n / 5), cols = 7, sz = k > 14 ? 1 : 1.25; for (let i = 0; i < n; i++) { const g = i / 5 | 0, q = i % 5, x = 160 + g % cols * 116, y = 640 + (g / cols | 0) * (k > 14 ? 160 : 210); D.line(c, q === 4 ? [[x - 14, y + 84 * sz], [x + 76, y + 12]] : [[x + q * 20, y], [x + q * 20 - 3, y + 92 * sz]], { stroke: q === 4 ? '#ffd36b' : '#f6dcae', w: 9, soft: false, seed: i }); }
    D.rocky(c, 840, 1270, .6, 'build', { t }); text(c, a.days > 100 ? 'First 100 days carved here' : 'One mark for every day', 90, 1240, 38, { align: 'left', color: '#ffe9c2' });
    panel(c, 70, 1420, 940, 96 + (s.streaks.length - 1) * 82); text(c, s.streaks.length > 1 ? 'Also unbroken' : 'Both of you, every single day', 540, 1480, 38, { color: '#ffd36b', weight: 800 }); s.streaks.slice(1).forEach((q, i) => { text(c, q.name, 120, 1556 + i * 82, 42, { align: 'left', maxW: 560 }); text(c, `${q.days} days`, 960, 1556 + i * 82, 42, { align: 'right', color: '#ffb596' }); });
  };
  cards.replies = (c, t, s) => {
    B.tunnel(c, t); const R = s.replies; head(c, 'Signal delay', 'How fast you reply', { edge: '#2a1206', size: 88 });
    [[R.mineMedian, 'You', 280], [R.theirMedian, 'Them', 800]].forEach(([v, l, x]) => { panel(c, x - 215, 380, 430, 270); text(c, l, x, 450, 46, { color: '#ffb596', weight: 800 }); D.letter(c, ago(v), x, 490, 88, { color: '#ffd36b', maxW: 370 }); });
    D.hero(c, 210, 1010, .95, 'point', { t, look: 1 }); D.rocky(c, 850, 1030, .8, 'wave', { t, flip: true }); for (let i = 0; i < 5; i++) { const k = (t * .35 + i / 5) % 1; D.note(c, 370 + k * 330, 860 - Math.sin(k * 9.4) * 60, .9, i % 2 ? '#ff8f6b' : '#ffe27a', i % 2 === 1); }
    panel(c, 70, 1330, 940, 480); text(c, 'Who starts the conversation', 540, 1396, 40, { color: '#ffd36b', weight: 800 }); rect(c, 120, 1426, 840, 40, { fill: '#5b3a22', stroke: null }); rect(c, 120, 1426, 840 * R.startShare, 40, { fill: '#ff7a4a', stroke: null }); text(c, `You ${pct(R.startShare)}`, 120, 1516, 36, { align: 'left', color: '#ffb596' }); text(c, `Them ${pct(1 - R.startShare)}`, 960, 1516, 36, { align: 'right' });
    if (R.fastest.length) { text(c, 'Fastest to reply to you', 540, 1592, 38, { color: '#ffd36b', weight: 800 }); R.fastest.forEach((q, i) => { text(c, q.name, 120, 1654 + i * 58, 38, { align: 'left', maxW: 560 }); text(c, ago(q.ms), 960, 1654 + i * 58, 38, { align: 'right', color: '#ffb596' }); }); }
  };
  cards.reels = (c, t, s) => {
    B.pop(c, t, '#ef8a6f', '#f39a81'); const R = s.reels; head(c, 'You catch, question?', 'Reels traded', { a: '#5a1d10', edge: '#5a1d10', size: 124 });
    D.hero(c, 200, 850, .95, 'cheer', { t, look: 1 }); D.rocky(c, 850, 880, .85, 'cheer', { t }); const k = Math.abs((t * .5) % 2 - 1), x = 330 + k * 380, y = 640 - Math.sin(k * Math.PI) * 170; D.round(c, x, y, 42, 40, { fill: '#2f8f83', w: 7 }); D.line(c, [[x - 36, y - 6], [x, y + 8], [x + 36, y - 8]], { stroke: '#ffe27a', w: 8 }); D.line(c, [[x, y - 38], [x + 6, y], [x, y + 38]], { stroke: '#ffe27a', w: 8 });
    [[R.sent, 'you sent', R.to, 'Mostly to', 60], [R.received, 'you got', R.from, 'Mostly from', 560]].forEach(([n, l, who, h, x]) => { panel(c, x, 1170, 460, 640, '#fffaf0', '#5a1d10'); D.letter(c, num(n), x + 230, 1210, 100, { color: '#c93a2b', maxW: 390 }); text(c, l, x + 230, 1378, 40, { color: '#5a1d10', weight: 800 }); if (who.length) text(c, h, x + 230, 1450, 32, { color: '#2f8f83', weight: 800 }); who.forEach((q, i) => { text(c, q.name, x + 34, 1512 + i * 62, 34, { align: 'left', color: '#2a2420', maxW: 270 }); text(c, num(q.n), x + 430, 1512 + i * 62, 34, { align: 'right', color: '#c93a2b', weight: 800 }); }); });
  };
  const known = L => `${pct(L.labelled / Math.max(1, L.total))} could be sorted by hashtag and caption`;
  cards.shared = (c, t, s) => {
    B.petrova(c, t); const L = s.types.sent; head(c, 'Reels you share', S.types[L.counts[0].id], { a: '#ffc9cc', edge: '#3f0409', size: 92 }); const P = [[540, 800, 235], [230, 1190, 170], [850, 1170, 165], [545, 1310, 150], [220, 1560, 135], [850, 1540, 135], [540, 1640, 120]], max = L.counts[0].n;
    L.counts.slice(0, 7).forEach((q, i) => { const [x, y, m] = P[i], r = Math.max(98, m * (.55 + .45 * Math.sqrt(q.n / max))), yy = y + Math.sin(t + i) * 10; speck(c, x, yy, r, t, true); const [a, b] = S.types[q.id].split(' & '); text(c, b ? a + ' &' : a, x, yy - (b ? 26 : 4), r * .24, { weight: 800, maxW: r * 1.7 }); if (b) text(c, b, x, yy + r * .24 - 20, r * .24, { weight: 800, maxW: r * 1.7 }); D.letter(c, num(q.n), x, yy + r * .24, r * .32, { color: '#ffe9ea', maxW: r * 1.3 }); });
    panel(c, 110, 1800, 860, 80, 'rgba(24,2,6,.84)', '#ff8c93'); text(c, known(L), 540, 1852, 32, { maxW: 800 });
  };
  cards.savedTypes = (c, t, s) => {
    B.paper(c); const L = s.types.saved, top = L.counts.slice(0, 6), max = top[0].n; head(c, 'Samples collected', `${num(L.total)} reels saved`, { a: '#2f6f9f', b: INKY, size: 104 });
    top.forEach((q, i) => { const x = 80 + i % 3 * 320, y = 420 + (i / 3 | 0) * 560; jar(c, x, y, 270, 370, .12 + .86 * q.n / max, ['#e2513c', '#8fc21a', '#3d8fc8', '#f6b94c', '#a06ad0', '#43c2a6'][i], t, i); D.letter(c, num(q.n), x + 135, y + 175, 78, { color: '#fff', edge: INKY, maxW: 200 }); D.at(c, x + 135, y + 432, 1, () => { rect(c, -146, -34, 292, 66, { fill: '#fffaf0', w: 5 }); text(c, S.types[q.id], 0, 12, 32, { color: INKY, weight: 800, maxW: 268 }); }, (i % 2 ? 1 : -1) * .025); });
    D.rocky(c, 850, 1740, .55, 'build', { t }); text(c, 'Saved for science.', 80, 1690, 46, { align: 'left', color: INKY, weight: 800 }); wrap(c, known(L), 80, 1750, 34, { align: 'left', color: '#7a4a2a', maxW: 520 });
  };
  cards.collections = (c, t, s) => {
    B.ship(c, t); const C = s.saved.collections; head(c, 'Cargo hold', C.length ? `${C.length} collection${C.length > 1 ? 's' : ''}` : 'No collections', { size: 112 }); const list = C.slice(0, 6), H = list.length > 4 ? 430 : 560;
    list.forEach((a, i) => { const x = 100 + i % 2 * 460, y = 380 + (i / 2 | 0) * H, col = ['#c9791b', '#2f8f83', '#7a4a9c', '#c93a2b', '#3d6ea8', '#6b8f2a'][i]; if (i % 2 === 0) rect(c, 60, y + 330, 960, 30, { fill: '#55646f', w: 7 }); rect(c, x, y, 420, 326, { fill: col, w: 9, seed: i }); for (const q of [84, 242]) D.line(c, [[x + 6, y + q], [x + 414, y + q]], { stroke: 'rgba(0,0,0,.28)', w: 7, soft: false }); rect(c, x + 34, y + 30, 352, 78, { fill: '#fffaf0', w: 5 }); text(c, a.name, x + 210, y + 82, 40, { color: '#2a2420', weight: 800, maxW: 326 }); D.letter(c, num(a.all), x + 210, y + 134, 84, { maxW: 300 }); const T = a.types.counts[0]; text(c, T ? 'mostly ' + S.types[T.id] : 'mixed cargo', x + 210, y + 292, 32, { maxW: 380 }); });
    const y = 1720; panel(c, 70, y - 40, 940, 160, '#0d1a20', '#ffd98a'); text(c, `${num(s.saved.loose)} saved this year with no collection`, 540, y + 26, 38, { weight: 800 }); text(c, C.length > 6 ? `Showing 6 of ${C.length}. Counts cover everything in the collection.` : 'Crate counts cover everything in the collection, from any year.', 540, y + 82, 29, { color: '#d5fff5' });
  };
  cards.creators = (c, t, s) => {
    B.adrian(c, t); head(c, 'Constellations', 'Creators and tags', { a: '#e3f7a8', edge: '#142005', size: 96 });
    [[s.creators.slice(0, 8), 'Creators you share, like, save', q => '@' + q.name, 420], [s.tags.slice(0, 8), 'Hashtags in those posts', q => '#' + q.tag, 1150]].forEach(([L, h, f, y0], g) => { panel(c, 60, y0, 960, 680, 'rgba(8,14,3,.88)', '#d6f27a'); text(c, h, 540, y0 + 62, 38, { color: '#ffe95a', weight: 800 }); const r = D.rng(40 + g), P = L.map((_, i) => [150 + r() * 60 + (i % 2) * 380, y0 + 130 + i * 68]); if (P.length > 1) D.line(c, P, { stroke: 'rgba(230,250,170,.45)', w: 4, soft: false }); L.forEach((q, i) => { D.star(c, ...P[i], 24 - i, '#ffe95a', Math.sin(t + i) * .3); text(c, f(q), P[i][0] + 38, P[i][1] + 14, 40 - i * 1.2, { align: 'left', maxW: 940 - P[i][0] - 130 }); text(c, num(q.n), 990, P[i][1] + 14, 32, { align: 'right', color: '#dff98a' }); }); });
  };
  cards.words = (c, t, s) => {
    B.paper(c); head(c, 'Translation notes', 'Your words', { a: '#2f6f9f', b: INKY, size: 130 }); const L = s.words.slice(0, 10), max = L[0].n;
    L.forEach((q, i) => { const y = 430 + i * 118; for (let k = 0; k < 3; k++) D.note(c, 140 + k * 60, y + 46 - ((q.word.charCodeAt(k % q.word.length) || 0) % 4) * 9, .62, ['#e2513c', '#2f8f83', '#f6b94c'][k], false); D.letter(c, '-', 330, y - 6, 56, { color: INKY }); const z = 40 + 26 * q.n / max; D.canLetter(q.word) ? D.letter(c, q.word, 390, y - 8, z, { align: 'left', color: INKY, maxW: 430 }) : text(c, q.word, 390, y + 44, z, { align: 'left', color: INKY, weight: 800, maxW: 430 }); text(c, num(q.n), 980, y + 42, 42, { align: 'right', color: '#c93a2b', weight: 800 }); });
    D.rocky(c, 850, 1740, .52, 'think', { t }); text(c, `${num(s.wordCount)} words sent. Many words.`, 80, 1740, 42, { align: 'left', color: INKY, weight: 800, maxW: 560 }); text(c, 'Small filler words are left out.', 80, 1794, 32, { align: 'left', color: '#7a4a2a' });
  };
  cards.emojis = (c, t, s) => {
    B.pop(c, t, '#3fa79a', '#4db5a8'); head(c, 'Five hands', 'Five emojis', { a: '#0b3b36', edge: '#0b3b36', size: 134 }); D.sticker(c, 540, 830, 920, 800, k => D.rocky(k, 0, 40, 1.4, 'cheer', { t }));
    const L = s.emojis.length ? s.emojis : s.reactions.given; [[308, 520], [772, 520], [350, 1110], [730, 1110], [540, 1140]].forEach(([x, y], i) => { if (!L[i]) return; D.round(c, x, y, 82, 82, { fill: '#fffaf0', w: 7 }); text(c, L[i].emoji, x, y + 34, 92, { maxW: 130 }); D.shape(c, [[x - 56, y + 72], [x + 56, y + 72], [x + 56, y + 118], [x - 56, y + 118]], { fill: '#0b3b36', w: 4 }); text(c, num(L[i].n), x, y + 107, 32, { weight: 800, maxW: 100 }); });
    [[s.reactions.given, 'Reactions you gave'], [s.reactions.got, 'Reactions you got']].forEach(([R, l], i) => { const y = 1320 + i * 250; panel(c, 70, y, 940, 215, '#0b3b36', '#ffe27a'); text(c, l, 540, y + 56, 38, { color: '#ffe27a', weight: 800 }); R.slice(0, 5).forEach((q, k) => { const x = 170 + k * 185; text(c, q.emoji, x, y + 135, 66, { maxW: 100 }); text(c, num(q.n), x, y + 188, 32, { maxW: 150 }); }); if (!R.length) text(c, 'None this time', 540, y + 140, 38); });
  };

  // One doodle per personality, centred on (540, 860).
  const ART = {
    rocky: (c, t) => { D.sticker(c, 540, 860, 1040, 900, k => D.rocky(k, -50, 40, 1.66, 'bump', { t, tuck: true })); D.notes(c, 330, 560, 1.25, t); },
    night: (c, t) => { D.round(c, 830, 540, 105, 105, { fill: '#ffe9a8', w: 7 }); D.round(c, 870, 515, 88, 88, { fill: '#1c2452', stroke: null }); bunk(c, 440, 1130, 1.15, t); D.rocky(c, 770, 870, .95, 'stand', { t }); },
    engineer: (c, t) => { D.sticker(c, 540, 900, 1000, 1000, k => D.rocky(k, 0, 100, 1.5, 'build', { t })); for (let i = 0; i < 6; i++) D.star(c, 160 + i * 150, 480 + (i % 2) * 60, 14 + 8 * Math.sin(t * 5 + i), '#ffe27a', t + i); },
    teacher: (c, t) => { rect(c, 420, 480, 590, 560, { fill: '#fbfbf6', stroke: '#8a5a33', w: 20 }); D.letter(c, 'E = MC', 690, 540, 74, { color: '#2f6f9f' }); D.letter(c, '2', 868, 515, 36, { color: '#2f6f9f' }); D.line(c, [[480, 960], [580, 900], [680, 790], [800, 760], [940, 690]], { stroke: '#c93a2b', w: 12 }); D.round(c, 560, 740, 44, 44, { w: 7, stroke: '#2f8f83' }); D.hero(c, 270, 960, 1.3, 'point', { t, look: 1 }); },
    director: (c, t) => { D.at(c, 540, 940, 1.5, () => { D.tube(c, [[-30, 60], [-34, 200]], 50, '#2c3440'); D.tube(c, [[30, 60], [34, 200]], 50, '#2c3440'); D.shape(c, [[-26, -136], [26, -136], [82, -108], [70, 82], [-70, 82], [-82, -108]], { fill: '#3d4a5a', w: 7 }); D.shape(c, [[-18, -136], [18, -136], [0, -58]], { fill: '#f3ecdf', w: 5 }); D.tube(c, [[0, -160], [0, -138]], 26, '#d99a6e'); D.shape(c, [[-46, -240], [46, -240], [50, -200], [30, -158], [0, -146], [-30, -158], [-50, -200]], { fill: '#f1c7a0', w: 7, soft: true }); D.shape(c, [[-54, -190], [-60, -250], [-20, -286], [30, -284], [62, -248], [54, -190], [42, -232], [-6, -246], [-42, -226]], { fill: '#a9552f', w: 7 }); D.round(c, 0, -296, 28, 22, { fill: '#a9552f', w: 7 }); for (const q of [-20, 20]) { D.round(c, q, -204, 4.5, 6, { fill: D.INK, w: 1 }); D.line(c, [[q * 1.7, -222], [q * .5, -216]], { w: 6, soft: false }); } D.line(c, [[-14, -172], [14, -172]], { w: 5, soft: false }); D.tube(c, [[-68, -92], [-100, -20], [-30, 10]], 32, '#3d4a5a'); D.tube(c, [[68, -92], [104, -20], [40, 14]], 32, '#3d4a5a'); rect(c, -48, -44, 96, 118, { fill: '#c99655', w: 6 }); rect(c, -38, -28, 76, 92, { fill: '#fffaf0', w: 4 }); for (let i = 0; i < 4; i++) D.line(c, [[-26, -10 + i * 19], [26, -10 + i * 19]], { w: 4, stroke: i < 2 ? '#2f8f83' : '#c93a2b', soft: false }); }); },
    beetle: (c, t) => { for (let i = 0; i < 7; i++) D.line(c, [[90 + i * 145, 1180 + (i % 3) * 30], [90 + i * 145, 1280 + (i % 3) * 30]], { stroke: '#8fd0ff', w: 8, soft: false }); beetle(c, 540, 960 + Math.sin(t * 2) * 16, 2.7, t, true); },
    collector: (c, t) => { D.hero(c, 540, 930, 1.4, 'stand', { t, wow: true }); [[310, 900, '#8fc21a'], [440, 960, '#e2513c'], [580, 960, '#3d8fc8'], [700, 890, '#f6b94c']].forEach(([x, y, col], i) => jar(c, x, y, 140, 200, .5 + i * .12, col, t, i)); [[130, 1060, '#a06ad0'], [840, 1080, '#43c2a6']].forEach(([x, y, col], i) => jar(c, x, y, 130, 190, .8, col, t, i + 5)); },
    astrophage: (c, t) => { D.star(c, 850, 560, 130, '#ffe95a', t * .2); for (let i = 9; i > 0; i--) { c.save(); c.globalAlpha = .5 - i * .045; D.round(c, 480 - i * 46, 930 + i * 34, 150 - i * 11, 150 - i * 11, { fill: '#ff5a43', stroke: null }); c.restore(); } speck(c, 500, 910, 170, t); for (const q of [-52, 52]) { D.round(c, 520 + q, 880, 30, 36, { fill: '#fff', w: 6 }); D.round(c, 530 + q, 878, 13, 17, { fill: D.INK, stroke: null }); } D.shape(c, [[462, 946], [592, 938], [548, 1002], [500, 1002]], { fill: '#5a0710', w: 6, soft: true }); },
    lone: (c, t) => { D.tether(c, [440, 1000], [90, 1290], t, '#cfd8e6'); D.astronaut(c, 430, 830, 2, { t, rim: '#8fb4d8', color: '#39424f' }); mop(c, 800, 760, 1.25, t); },
    taumoeba: (c, t) => { blob(c, 500, 870, 1.5, t); for (let i = 0; i < 6; i++) { const k = (t * .25 + i / 6) % 1; speck(c, 960 - k * 420, 560 + i * 90 + (890 - 560 - i * 90) * k, 30 * (1 - k * .5), t); } },
  };
  const BG = { rocky: ['#153f42', '#1f5a5c', '#2b7270'], night: ['#1c2452', '#263068', '#2f3a7c'], engineer: ['#5b3216', '#70401f', '#845029'], teacher: ['#24523f', '#2d6650', '#397a61'], director: ['#4a2230', '#5e2d3e', '#73394c'], beetle: ['#17405f', '#1f5278', '#28648f'], collector: ['#5a3d73', '#6b4b87', '#7d5a9b'], astrophage: ['#4a0812', '#651019', '#801924'], lone: ['#101a2c', '#18263e', '#213350'], taumoeba: ['#16433a', '#1e574b', '#276b5d'] };
  const fact = e => ({ reply: ago, balance: pct, night: pct, topChat: pct, starts: pct, wordsPer: v => v.toFixed(1) }[e.key] || num)(e.value);
  cards.persona = (c, t, s) => {
    const p = s.persona, [name, line] = S.personas[p.id], [a, b, d] = BG[p.id]; c.fillStyle = a; c.fillRect(0, 0, 1080, 1920);
    for (let i = 10; i > 0; i--) { const r = i * 105 + t * 40 % 105; D.round(c, 540, 860, r, r, { stroke: i % 2 ? b : d, w: 16, j: 5, seed: i }); }
    ART[p.id](c, t); D.letter(c, 'Your mission role', 540, 105, 52, { color: '#ffd98a' }); D.letter(c, name, 540, 203, 150, { edge: 'rgba(0,0,0,.6)', bold: .22 });
    const y = wrap(c, line, 540, 1400, 44, { color: '#fff3d6', weight: 700, maxW: 880 });
    p.evidence.slice(0, 3).forEach((e, i) => { const x = 60 + i * 325; panel(c, x, y + 50, 310, 230, 'rgba(0,0,0,.55)', '#ffd98a'); D.letter(c, fact(e), x + 155, y + 92, 70, { color: '#ffcf5c', maxW: 255 }); text(c, S.facts[e.key], x + 155, y + 236, 32, { maxW: 275, color: '#f3ecdf' }); });
  };
  let half;
  cards.poster = (c, t, s) => {
    B.adrian(c, t); half = half || document.createElement('canvas'); half.width = 1080; half.height = 1920; B.petrova(half.getContext('2d'), t); c.save(); c.beginPath(); c.moveTo(1080, 0); c.lineTo(1080, 1920); c.lineTo(300, 1920); c.lineTo(780, 0); c.clip(); c.drawImage(half, 0, 0); c.restore(); D.line(c, [[780, -10], [540, 960], [300, 1930]], { stroke: '#fff3c4', w: 12, soft: false });
    head(c, s.period.label, S.personas[s.persona.id][0], { a: '#fff', edge: '#140a06', size: 130 }); D.hero(c, 270, 830, 1.12, 'cheer', { t }); D.rocky(c, 770, 860, .98, 'cheer', { t, hat: true });
    panel(c, 60, 1190, 960, 620, 'rgba(14,8,6,.9)', '#ffe27a'); const T = s.types.sent.counts[0], rows = [['Messages', num(s.messages)], ['Time', dur(s.time.total) + (s.time.source === 'typed' ? '' : ' (est.)')], ['Top chat', s.top[0] ? s.top[0].name : '-'], ['Best streak', s.streaks[0] ? s.streaks[0].days + ' days' : '-'], ['Reels traded', num(s.reels.sent + s.reels.received)], ['You share', T ? S.types[T.id] : '-']];
    rows.forEach(([l, v], i) => { const y = 1276 + i * 94; text(c, l, 110, y, 40, { align: 'left', color: '#ffe27a' }); text(c, v, 970, y, 48, { align: 'right', weight: 800, maxW: 580 }); if (i < 5) D.line(c, [[110, y + 30], [970, y + 30]], { stroke: 'rgba(255,226,122,.25)', w: 3, soft: false, j: .5 }); });
  };

  // Story order, when each card appears, its transition, and what a screen reader hears.
  const names = L => L.map(a => a.name).join(', '), kinds = L => L.counts.slice(0, 5).map(q => `${S.types[q.id]} ${num(q.n)}`).join(', ');
  W.deck = [
    ['cover', () => 1, s => s.period.label + '. An Instagram mission log.'],
    ['numbers', () => 1, s => `${num(s.messages)} messages in ${s.chats} chats. You sent ${num(s.sentTexts)} texts and ${num(s.reels.sent)} reels, liked ${num(s.likes)} posts and saved ${num(s.saves)}.`],
    ['minutes', s => s.time.acts, s => `${num(s.time.total)} minutes, about ${dur(s.time.perDay)} a day. ${s.time.source === 'typed' ? 'Based on your phone average.' : 'This is an estimate.'}`],
    ['weeks', s => s.time.weeks.length > 2, s => `Most used week began ${s.time.most ? day(s.time.most.start) : 'unknown'}, least used week began ${s.time.least ? day(s.time.least.start) : 'unknown'}.`],
    ['months', s => s.time.months.filter(m => m.minutes).length > 1, s => s.time.months.filter(m => m.minutes).map(m => `${MON[m.month]} ${dur(m.minutes)}`).join(', ')],
    ['rhythm', s => s.time.acts, s => `Most active around ${hour(s.time.hours.indexOf(Math.max(...s.time.hours)))}. ${pct(s.time.night)} of activity is between midnight and 5 am.`],
    ['topChat', s => s.top.length, s => `Top chat: ${s.top[0].name}, ${num(s.top[0].texts[0] + s.top[0].texts[1])} texts, ${num(s.top[0].reels[0] + s.top[0].reels[1])} reels and ${num(s.top[0].posts[0] + s.top[0].posts[1])} posts.`],
    ['crew', s => s.top.length, s => 'Top chats: ' + names(s.top)],
    ['orbit', s => s.orbit.length, s => `Still in orbit: ${names(s.orbit.slice(0, 6))}`],
    ['groups', s => s.groups.length && s.groups[0].total, s => 'Busiest groups: ' + names(s.groups.slice(0, 5))],
    ['streaks', s => s.streaks.length, s => 'Longest streaks: ' + s.streaks.map(a => `${a.name} ${a.days} days`).join(', ')],
    ['replies', s => s.replies.mineMedian !== null && s.replies.theirMedian !== null, s => `You usually reply in ${ago(s.replies.mineMedian)}, they reply in ${ago(s.replies.theirMedian)}. You start ${pct(s.replies.startShare)} of conversations.`],
    ['reels', s => s.reels.sent + s.reels.received, s => `${num(s.reels.sent)} reels sent, ${num(s.reels.received)} received.`],
    ['shared', s => s.types.sent.labelled, s => 'Reels you share: ' + kinds(s.types.sent)],
    ['liked', s => s.types.liked.labelled, s => 'Reels you like: ' + kinds(s.types.liked)],
    ['savedTypes', s => s.types.saved.labelled, s => 'Reels you save: ' + kinds(s.types.saved)],
    ['collections', s => s.saved.collections.length, s => 'Collections: ' + s.saved.collections.map(a => `${a.name} ${a.all}`).join(', ')],
    ['creators', s => s.creators.length && s.tags.length, s => `Top creators: ${names(s.creators.slice(0, 8))}. Top hashtags: ${s.tags.slice(0, 8).map(q => q.tag).join(', ')}`],
    ['words', s => s.words.length > 2, s => 'Top words: ' + s.words.slice(0, 10).map(q => `${q.word} ${q.n}`).join(', ')],
    ['emojis', s => s.emojis.length || s.reactions.given.length, s => 'Top emojis: ' + (s.emojis.length ? s.emojis : s.reactions.given).slice(0, 5).map(q => `${q.emoji} ${q.n}`).join(', ')],
    ['persona', () => 1, s => S.personas[s.persona.id].join('. ')],
    ['poster', () => 1, s => `${s.period.label}: ${S.personas[s.persona.id][0]}. ${num(s.messages)} messages.`],
  ].map(([id, when, alt]) => ({ id, when, alt }));
  W.fmt = { day, dur, pct, hour, num, ago, MON };
})(typeof window === 'undefined' ? globalThis : window);
