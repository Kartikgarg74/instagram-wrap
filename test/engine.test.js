const test = require('node:test'), eq = require('node:assert/strict');
const { W, at, garble, entry, A, msg, reel, chat, post, me } = require('./helpers');
const D = 864e5, M = 6e4, H = 36e5;

test('period: short stub before January is dropped', () => {
  const p = W.period.offer(at(2025, 11, 24), at(2026, 11, 24), 'en', at(2026, 11, 24));
  eq.equal(p.length, 1); eq.equal(p[0].start, at(2026, 0, 1)); eq.equal(p[0].label, 'Your 2026 so far');
});
test('period: long first year gives two wraps, latest is default', () => {
  const p = W.period.offer(at(2025, 5, 10), at(2026, 9, 1));
  eq.deepEqual(p.map(x => x.year), [2025, 2026]); eq.equal(p.find(x => x.default).year, 2026);
  eq.equal(p[0].label, 'Your Jun to Dec 2025');
});
test('period: full year, partial year, and a few January days after a full year', () => {
  eq.equal(W.period.offer(at(2026, 0, 2), at(2026, 11, 30))[0].label, 'Your 2026');
  eq.equal(W.period.offer(at(2026, 2, 5), at(2026, 7, 9))[0].label, 'Your Mar to Aug 2026');
  eq.equal(W.period.offer(at(2026, 0, 1), at(2027, 0, 5)).find(x => x.default).year, 2026);
  eq.equal(W.period.offer(at(2026, 11, 5), at(2026, 11, 9)).length, 1);
});
test('encoding: repairs garbled text and leaves good text alone', () => {
  eq.equal(W.ingest.fix(garble('नमस्ते 😂 café')), 'नमस्ते 😂 café');
  eq.equal(W.ingest.fix('plain'), 'plain'); eq.equal(W.ingest.fix('café'), 'café');
});
test('messages: notices are not texts, reels are recognised', () => {
  const k = m => W.ingest.kind(m);
  eq.equal(k({ content: 'hello' }), 'text');
  for (const c of ['Reacted 😂 to your message ', 'Liked a message', 'Asha sent an attachment.', 'Asha started an audio call'])
    eq.equal(k({ content: c }), 'notice', c);
  eq.equal(k({ content: 'Asha sent an attachment.', share: { link: 'https://www.instagram.com/reel/A1/' } }), 'reel');
  eq.equal(k({ content: 'x', call_duration: 3 }), 'notice');
  eq.equal(k({ content: 'I liked a message you wrote' }), 'text');
});
test('reel types: strong tag wins, ties and noise stay unlabelled', () => {
  const c = W.reeltypes.classify;
  eq.equal(c({ caption: '', tags: ['gymmotivation', 'fyp'] }), 'fitness');
  eq.equal(c({ caption: 'best biryani recipe', tags: [] }), 'food');
  eq.equal(c({ caption: 'follow for more', tags: ['fyp', 'viral'] }), null);
  eq.equal(c({ caption: '', tags: ['gym', 'food'] }), null);
});

async function world() {
  const t0 = at(2026, 2, 2, 10);
  const asha = [], bo = [], oneSided = [], tiny = [];
  for (let d = 0; d < 5; d++) { asha.push(msg('Asha', t0 + d * D, 'pizza pizza'), msg('Me', t0 + d * D + 4 * M, 'pizza time 😂')); }
  asha.push(msg('Asha', t0 + 7 * D, 'hi'), msg('Me', t0 + 9 * D, 'late'));
  for (let i = 0; i < 20; i++) bo.push(msg(i % 2 ? 'Bo' : 'Me', t0 + i * M, null, reel('R' + i, i % 2 ? 'biryani recipe' : 'gym workout')));
  for (let i = 0; i < 50; i++) oneSided.push(msg('Cy', t0 + i * M, 'spam'));
  oneSided.push(msg('Me', t0 + 60 * M, 'ok'));
  tiny.push(msg('Dee', t0, 'Reacted ❤️ to your message '));
  return W.ingest.parse([me,
    chat('asha_1', ['Asha', 'Me'], asha), chat('bo_2', ['Bo', 'Me'], bo), chat('cy_3', ['Cy', 'Me'], oneSided), chat('dee_4', ['Dee', 'Me'], tiny),
    chat('grp_5', ['Asha', 'Bo', 'Me'], [msg('Bo', t0, 'yo'), msg('Me', t0 + M, 'yo')], 'Trip'),
    entry(A + 'likes/liked_posts.json', [post('R1', t0), post('L2', t0, { tags: ['cricket'] }), post('P3', t0, { kind: 'p' })]),
    entry(A + 'saved/saved_posts.json', [post('R1', t0), post('S2', t0, { tags: ['travel'] })]),
    entry(A + 'saved/saved_collections.json', [{ timestamp: 1, label_values: [{ label: 'Name', value: 'Food ideas' },
      { title: 'Media', dict: [{ title: '', dict: post('R1', t0).label_values }, { title: '', dict: post('GONE', t0).label_values }] }] }]),
  ]);
}
test('integration: ingest to stats', async () => {
  const data = await world();
  eq.equal(data.me, 'Me'); eq.equal(data.chats.length, 5);
  const p = W.period.offer(...data.range).find(x => x.default), s = W.stats.compute(data, p);
  // Bo: 20 reels = 20. Asha: 12 texts = 12. Cy is one-sided, Dee only reacted.
  eq.deepEqual(s.top.map(c => [c.name, c.score]), [['Bo', 20], ['Asha', 12]]);
  eq.deepEqual(s.orbit.map(c => c.name), ['Cy']);
  eq.deepEqual(s.groups.map(c => c.name), ['Trip']);
  eq.equal(s.streaks[0].name, 'Asha'); eq.equal(s.streaks[0].days, 5);
  eq.equal(s.top[1].myMedian, 4 * M); eq.equal(s.top[1].myReplies.length, 5, 'the 2-day gap is not a reply');
  eq.equal(s.replies.mineMedian, M, 'overall median pools every one-to-one chat');
  eq.deepEqual([s.reels.sent, s.reels.received], [10, 10]);
  eq.equal(s.types.sent.counts[0].id, 'fitness');
  eq.equal(s.types.liked.total, 2); eq.equal(s.types.liked.labelled, 2, 'caption borrowed from the DM copy');
  const f = s.saved.collections[0];
  eq.deepEqual([f.name, f.inPeriod, f.undated], ['Food ideas', 1, 1]); eq.equal(s.saved.loose, 1);
  eq.equal(s.words[0].word, 'pizza'); eq.equal(s.emojis[0].emoji, '😂');
  eq.ok(W.persona.pick(s).evidence.length >= 3);
});
test('top chats: a text, reel and shared post score 1 each, and a post counts towards each side', async () => {
  const t0 = at(2026, 2, 1, 9), post = c => ({ share: { link: `https://www.instagram.com/p/${c}/` } });
  const data = await W.ingest.parse([me, chat('asha_1', ['Asha', 'Me'], [
    msg('Asha', t0, 'hi'), msg('Asha', t0 + M, 'you there'), msg('Asha', t0 + 2 * M, null, reel('R1')), msg('Asha', t0 + 3 * M, null, post('P1')),
    msg('Me', t0 + 4 * M, null, post('P2'))])]);
  const s = W.stats.compute(data, W.period.offer(...data.range)[0]);
  eq.deepEqual(s.top.map(c => [c.name, c.score, c.posts]), [['Asha', 5, [1, 1]]], 'my only item is a post, so it must make the chat balanced');
  eq.equal(s.top[0].myShare, .2); eq.equal(s.reels.sent, 0, 'posts are not reels');
});
test('time: sessions, typed average rescales, partial weeks are not the quietest', async () => {
  const t = at(2026, 0, 5, 12);
  eq.equal(W.stats.sessions([t, t + 2 * M, t + 30 * M]).reduce((a, x) => a + x.minutes, 0), 4);
  const data = await world(), p = W.period.offer(...data.range)[0];
  const s = W.stats.compute(data, p, { dailyMinutes: 60 });
  eq.equal(Math.round(s.time.total), 60 * p.days); eq.equal(s.time.source, 'typed');
  eq.equal(Math.round(s.time.weeks.reduce((a, w) => a + w.minutes, 0)), Math.round(s.time.total));
  if (s.time.least) eq.equal(s.time.least.partial, false);
});
test('empty and broken input fails clearly', async () => {
  await eq.rejects(W.ingest.parse([]), /NO_EXPORT/);
  const data = await W.ingest.parse([me, { path: `x/${A}likes/liked_posts.json`, text: async () => '{oops' }, chat('a_1', ['Asha', 'Me'], [msg('Me', at(2026, 3, 1), 'hey')])]);
  eq.equal(data.problems.length, 1);
  const s = W.stats.compute(data, W.period.offer(...data.range)[0]);
  eq.equal(s.top.length, 0); eq.ok(W.persona.pick(s).id);
});
test('only allowlisted files are read', () => {
  const ok = W.ingest.wanted;
  eq.ok(ok('a/your_instagram_activity/messages/inbox/x_1/message_1.json'));
  for (const p of ['a/security_and_login_information/login_and_profile_creation/login_activity.json', 'a/your_instagram_activity/shopping/checkout_payment_information.json', 'a/personal_information/personal_information/confirmed_emails.json']) eq.equal(ok(p), false, p);
});
test('zip: reads stored and deflated entries, rejects rubbish', async () => {
  const zlib = require('zlib'), files = { 'a/x.json': '{"a":1}', 'a/y.json': 'z'.repeat(5000) };
  const parts = [], cd = []; let off = 0;
  Object.entries(files).forEach(([n, txt], i) => {
    const raw = Buffer.from(txt), d = i ? zlib.deflateRawSync(raw) : raw, nm = Buffer.from(n);
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50); l.writeUInt16LE(i ? 8 : 0, 8); l.writeUInt32LE(d.length, 18); l.writeUInt32LE(raw.length, 22); l.writeUInt16LE(nm.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50); c.writeUInt16LE(i ? 8 : 0, 10); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(off, 42);
    parts.push(l, nm, d); cd.push(c, nm); off += 30 + nm.length + d.length;
  });
  const dir = Buffer.concat(cd), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(2, 8); e.writeUInt16LE(2, 10); e.writeUInt32LE(dir.length, 12); e.writeUInt32LE(off, 16);
  const got = await W.ingest.unzip(new Blob([...parts, dir, e]));
  eq.deepEqual(got.map(x => x.path), Object.keys(files));
  eq.equal(await got[0].text(), files['a/x.json']); eq.equal(await got[1].text(), files['a/y.json']);
  await eq.rejects(W.ingest.unzip(new Blob(['not a zip'])), /BAD_ZIP/);
  const real = globalThis.DecompressionStream; // older browsers lack it, or lack deflate-raw
  try {
    for (const old of [undefined, class { constructor() { throw new TypeError('Unsupported'); } }]) {
      globalThis.DecompressionStream = old;
      await eq.rejects(W.ingest.unzip(new Blob([...parts, dir, e])), /OLD_BROWSER/);
    }
  } finally { globalThis.DecompressionStream = real; }
});

// Regressions from the pre-release review
const solo = (msgs, extra = []) => W.ingest.parse([me, chat('asha_1', ['Asha', 'Me'], msgs), ...extra]);
const statsOf = d => W.stats.compute(d, W.period.offer(...d.range).find(p => p.default));
test('very large like files are kept', async () => {
  const t = at(2026, 1, 1), d = await solo([msg('Me', t, 'x')], [entry(A + 'likes/liked_posts.json', Array.from({ length: 150000 }, (_, i) => ({ timestamp: t / 1000 + i })))]);
  eq.equal(d.likes.length, 150000); eq.equal(d.problems.length, 0);
});
test('duplicate copies do not double counts, and ZIPs inside a folder are ignored', async () => {
  const t = at(2026, 1, 1), c = chat('asha_1', ['Asha', 'Me'], [msg('Me', t, 'a'), msg('Asha', t + M, 'b')]), l = entry(A + 'likes/liked_posts.json', [post('L1', t)]);
  const d = await W.ingest.parse([me, c, l, c, l]); eq.equal(d.chats[0].msgs.length, 2); eq.equal(d.likes.length, 1);
  eq.deepEqual(await W.ingest.fromFiles([{ name: 'old.zip', webkitRelativePath: 'x/old.zip' }]), []);
});
test('reactions between other people are not mine', async () => {
  const t = at(2026, 1, 1), r = [{ reaction: garble('❤️'), actor: 'Bo' }];
  const s = statsOf(await W.ingest.parse([me, chat('g_1', ['Asha', 'Bo', 'Me'], [msg('Asha', t, 'a', { reactions: r }), msg('Me', t + M, 'b')])]));
  eq.equal(s.reactions.got.length, 0); eq.equal(s.chats, 1, 'groups count as chats');
});
test('curly apostrophes do not split words', async () => {
  const s = statsOf(await solo(Array.from({ length: 3 }, (_, i) => msg('Me', at(2026, 1, 1 + i), 'I don’t know, didn’t and wouldn’t pizza'))));
  eq.deepEqual(s.words.map(w => w.word).sort(), ['know', 'pizza']);
});
test('odd files: null messages survive, unreadable exports say so, owner tie goes to the last listed', async () => {
  eq.equal((await solo([null, msg('Me', at(2026, 1, 1), 'x')])).chats[0].msgs.length, 1);
  await eq.rejects(W.ingest.parse([{ path: 'x/' + A + 'likes/liked_posts.json', text: async () => '{' }]), /UNREADABLE/);
  eq.equal((await W.ingest.parse([chat('asha_1', ['Asha', 'Me'], [msg('Asha', at(2026, 1, 1), 'x')])])).me, 'Me');
  eq.equal(W.ingest.kind({ content: 'ok I sent an attachment' }), 'text');
});
test('activity outside the message dates still reaches the weekly chart', async () => {
  const d = await solo([msg('Me', at(2026, 2, 2), 'a'), msg('Me', at(2026, 2, 20), 'b')], [entry(A + 'comments/post_comments_1.json', [at(2026, 0, 20), at(2026, 5, 15)].map(t => ({ string_map_data: { Time: { timestamp: t / 1000 } } })))]);
  const s = statsOf(d); eq.equal(Math.round(s.time.weeks.reduce((a, w) => a + w.minutes, 0)), Math.round(s.time.total));
});
test('period: a stub longer than the new year is kept, and old partial years are not "so far"', () => {
  eq.deepEqual(W.period.offer(at(2025, 11, 10), at(2026, 0, 10)).map(p => p.year), [2025, 2026]);
  eq.equal(W.period.offer(at(2024, 0, 3), at(2024, 5, 20), 'en', at(2026, 5, 1))[0].label, 'Your Jan to Jun 2024');
});
test('clocks that change at midnight keep every day in a week', () => {
  const code = `require('./test/helpers');const W=globalThis.Wrapped,t=Array.from({length:365},(_,i)=>new Date(2026,0,1+i,12).getTime());
    const d={chats:[{id:'a',name:'A',people:['A'],group:false,msgs:t.map(t=>({t,mine:true,kind:'text',text:'x',code:null,caption:'',tags:[],owner:'',reactions:[]}))}],likes:[],saves:[],collections:[],comments:[],storyLikes:[]};
    console.log(Math.round(W.stats.compute(d,W.period.offer(t[0],t[364])[0]).time.weeks.reduce((a,w)=>a+w.minutes,0)))`;
  for (const TZ of ['America/Santiago', 'Africa/Cairo', 'Asia/Kolkata', 'America/New_York']) eq.equal(require('child_process').spawnSync(process.execPath, ['-e', code], { cwd: __dirname + '/..', env: { ...process.env, TZ }, encoding: 'utf8' }).stdout.trim(), '365', TZ);
});
