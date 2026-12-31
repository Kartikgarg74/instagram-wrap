// Screens, story navigation and saving. Nothing here talks to a network.
(() => {
  const W = window.Wrapped, D = W.doodles, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = $('stage').getContext('2d'); let data, periods, stats, deck = [], at = 0, began = 0, raf = 0, last = 0, spent = 0, playing = !calm.matches, held = 0;
  const SLOW = new Set(['minutes', 'weeks', 'crew', 'orbit', 'replies', 'reels', 'collections', 'creators', 'words', 'persona', 'poster']), length = () => at ? SLOW.has(deck[at].id) ? 11e3 : 8e3 : 5e3;
  const log = (event, info = {}) => console.info(JSON.stringify({ app: 'instagram-wrap', event, ...info })); // counts and timings only, never names or text
  const show = id => { for (const s of ['start', 'story', 'report']) $(s).hidden = s !== id; if (id !== 'story') cancelAnimationFrame(raf); window.scrollTo(0, 0); };

  function paint(card, c, t) { D.boil = Math.floor(t * 4) % 3; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; W.cards.cards[card.id](c, t, stats); }
  function loop(now) {
    raf = requestAnimationFrame(loop); if (now - last <= 40) return;
    if (playing && !held) spent += Math.min(100, now - last); // capped, so a hidden tab does not skip ahead
    last = now; fill(); if (!calm.matches) paint(deck[at], ctx, (now - began) / 1e3);
    if (spent >= length()) { if (at < deck.length - 1) go(at + 1); else play(false); }
  }
  const fill = () => { const d = $('dots').children[at]; if (d) d.firstChild.style.transform = `scaleX(${Math.min(1, spent / length())})`; };
  function play(on) { if (on && spent >= length()) { playing = true; go(0); } playing = on; $('play').textContent = on ? 'Pause' : 'Play'; }
  function go(i) {
    if (i < 0 || i >= deck.length) return; const back = i < at; at = i; spent = 0; began = last = performance.now(); cancelAnimationFrame(raf);
    try { paint(deck[at], ctx, calm.matches ? 1.3 : 0); } catch (e) { log('card_failed', { card: deck[at].id, error: e.name }); throw e; }
    [...$('dots').children].forEach((d, k) => d.firstChild.style.transform = `scaleX(${k < at ? 1 : 0})`); $('count').textContent = `${at + 1} / ${deck.length}`; $('say').textContent = deck[at].alt(stats); const end = at === deck.length - 1, lost = document.activeElement === (end ? $('next') : !at ? $('prev') : null); $('prev').disabled = !at; $('next').disabled = end; if (lost) $(end ? 'prev' : 'next').focus();
    if (!calm.matches) { $('stage').getAnimations().forEach(a => a.cancel()); $('stage').animate([{ transform: `translateX(${back ? -7 : 7}%) rotate(${back ? -1.5 : 1.5}deg) scale(.95)`, filter: 'brightness(1.9)' }, { transform: 'none', filter: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    raf = requestAnimationFrame(loop);
  }
  function build() {
    const p = periods.find(x => String(x.year) === $('year').value) || periods.find(x => x.default), daily = (+$('hrs').value || 0) * 60 + (+$('mins').value || 0);
    begin(W.stats.compute(data, p, { dailyMinutes: Math.min(1440, Math.max(0, daily)) }), p);
  }
  function begin(s, p) {
    stats = s; stats.persona = stats.persona || W.persona.pick(stats); deck = W.deck.filter(c => c.when(stats));
    $('dots').replaceChildren(...deck.map(() => { const i = document.createElement('i'); i.append(document.createElement('b')); return i; })); at = 0; show('story'); go(0); play(!calm.matches); $('next').focus({ preventScroll: true }); log('story_ready', { cards: deck.length, days: p.days });
  }
  function loaded(d) {
    data = d; periods = W.period.offer(...data.range); $('year').replaceChildren(...periods.slice().reverse().map(p => { const o = new Option(p.label, p.year); o.selected = !!p.default; return o; }));
    $('ready').hidden = false; $('pick').hidden = true; $('note').textContent = data.problems.length ? `${data.problems.length} file(s) could not be read and were skipped: ${[...new Set(data.problems)].slice(0, 3).join(', ')}` : 'Export read. Everything stayed on this device.'; $('launch').focus();
  }
  async function read(files) {
    if (!files.length) return; const t0 = performance.now(), busy = on => { for (const id of ['folder', 'zip', 'demo']) $(id).disabled = on; }; busy(true); $('bar').hidden = false; $('bar').value = 0; $('note').textContent = 'Reading your export...'; $('note').classList.remove('bad');
    try { loaded(await W.ingest.parse(await W.ingest.fromFiles(files), v => { $('bar').value = v; })); log('import_ok', { files: files.length, chats: data.chats.length, skipped: data.problems.length, ms: Math.round(performance.now() - t0) }); }
    catch (e) { const code = W.str.errors[e.message] ? e.message : 'OTHER'; $('note').textContent = W.str.errors[code]; $('note').classList.add('bad'); log('import_failed', { code, error: e.name }); }
    busy(false); $('bar').hidden = true; $('folder').value = $('zip').value = '';
  }
  function save() {
    const k = document.createElement('canvas'); k.width = 1080; k.height = 1920; paint(deck[at], k.getContext('2d'), 1.3);
    k.toBlob(b => { if (!b) return log('save_failed'); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `instagram-wrap-${stats.period.year}-${String(at + 1).padStart(2, '0')}-${deck[at].id}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); log('card_saved', { card: deck[at].id }); }, 'image/png');
  }
  $('folder').onchange = e => read([...e.target.files]); $('zip').onchange = e => read([...e.target.files]);
  $('demo').onclick = () => { loaded(W.demo()); $('note').textContent = 'Demo with made-up people and numbers.'; }; $('launch').onclick = build;
  $('again').onclick = () => { data = null; $('ready').hidden = true; $('pick').hidden = false; $('note').textContent = $('hrs').value = $('mins').value = ''; $('folder').focus(); };
  $('prev').onclick = () => go(at - 1); $('next').onclick = () => go(at + 1); $('save').onclick = save; const home = () => { show('start'); $('launch').focus(); }; $('home').onclick = home;
  $('full').onclick = () => { W.report($('sheet'), stats); show('report'); $('back').focus(); }; $('back').onclick = () => { show('story'); go(at); $('full').focus(); };
  $('play').onclick = () => play(!playing);
  const release = () => { setTimeout(() => { held = 0; }); }; $('stage').addEventListener('pointerdown', () => { held = performance.now(); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) $('stage').addEventListener(e, release);
  $('stage').onclick = e => { if (held && performance.now() - held > 350) return; const b = e.target.getBoundingClientRect(); go(at + (e.clientX - b.left < b.width * .3 ? -1 : 1)); };
  let x0 = null; $('stage').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); $('stage').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) { e.preventDefault(); go(at + (dx < 0 ? 1 : -1)); } });
  addEventListener('keydown', e => { if ($('story').hidden) return; if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(!playing); } else if (e.key === 'Escape' && !window.WRAP) home(); });
  $('home').hidden = !!window.WRAP;
  if (window.WRAP) { // page built by wrap.js: numbers are already worked out
    const s = window.WRAP, T = s.time, same = w => w && T.weeks.find(x => x.start === w.start); T.most = same(T.most); T.least = same(T.least);
    begin(s, s.period);
  }
  // cover art behind the start screen
  D.boil = 0; const bg = $('bg').getContext('2d'); W.cards.cards.cover(bg, 1.3, { period: { label: ' ' } });
  $('note').textContent = $('note').className = ''; // last line on purpose: the built-in "did not load" warning stays if anything above failed
})();
