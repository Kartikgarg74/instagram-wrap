// All the numbers. Pure functions over the records from ingest.js.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  const MIN = 6e4, HOUR = 36e5, DAY = 864e5;
  const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const tally = () => { const m = new Map(); m.add = (k, n = 1) => m.set(k, (m.get(k) || 0) + n); return m; };
  const ranked = (m, n = 10) => [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n);
  const dayNo = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  const monday = t => { const d = new Date(t); d.setDate(d.getDate() - (d.getDay() + 6) % 7); d.setHours(0, 0, 0, 0); return d.getTime(); };

  function sessions(times, gap = 5 * MIN) {
    const out = []; let start = null, prev = null;
    for (const t of [...times].sort((a, b) => a - b)) {
      if (start === null) start = t;
      else if (t - prev > gap) { out.push({ start, minutes: (prev - start) / MIN + 1 }); start = t; }
      prev = t;
    }
    if (start !== null) out.push({ start, minutes: (prev - start) / MIN + 1 });
    return out;
  }
  function longestRun(days) {
    let best = { days: 0 }, run = 0, prev = null;
    for (const d of [...days].sort((a, b) => a - b)) {
      run = prev !== null && d === prev + 1 ? run + 1 : 1; prev = d;
      if (run > best.days) best = { days: run, endDay: d };
    }
    return best.days ? { days: best.days, from: (best.endDay - best.days + 1) * DAY, to: best.endDay * DAY } : { days: 0 }; // UTC midnights
  }
  function chatStats(c, msgs) {
    const s = { id: c.id, name: c.name, people: c.people.length, texts: [0, 0], reels: [0, 0], posts: [0, 0], total: 0, myReplies: [], theirReplies: [], starts: [0, 0] };
    const mine = new Set(), theirs = new Set(); let prev = null;
    for (const m of msgs) {
      if (m.kind === 'notice') continue;
      const i = m.mine ? 0 : 1; s.total++;
      if (m.kind === 'text') s.texts[i]++; else if (m.kind === 'reel') s.reels[i]++; else if (m.kind === 'post') s.posts[i]++;
      (m.mine ? mine : theirs).add(dayNo(m.t));
      const gap = prev ? m.t - prev.t : Infinity;
      if (gap > 6 * HOUR) s.starts[i]++;
      if (prev && prev.mine !== m.mine && gap <= DAY) (m.mine ? s.myReplies : s.theirReplies).push(gap);
      prev = m;
    }
    const me = s.texts[0] + s.reels[0] + s.posts[0], all = me + s.texts[1] + s.reels[1] + s.posts[1];
    s.score = all; // texts, reels and posts count 1 each
    s.myShare = all ? me / all : 0; s.twoWay = me > 0 && all > me; s.balanced = s.myShare >= .2 && s.myShare <= .8;
    s.streak = longestRun([...mine].filter(d => theirs.has(d)));
    s.myMedian = median(s.myReplies); s.theirMedian = median(s.theirReplies);
    return s;
  }
  const STOP = new Set(('the and you for that this with have are was not but what your just its will can all from they she her him his our out how who why when where then than there here been has had did does dont im ive ill youre thats cant didnt isnt doesnt wouldnt couldnt shouldnt wasnt arent havent hasnt hadnt werent wont lets hes shes theyre theres whats about would could should also like get got one some any too very more now yes yeah okay' +
    ' hai hain nahi nhi nai kya kyu kyun toh bhi mai main mein hum tum aap yeh woh vo wo koi kuch raha rahi rahe tha thi the gaya gayi kar karo karna karke hoga hogi hua hui iska uska mera meri mere tera teri tere apna apne apni aur par pe pei liye liya fir phir abhi jab tab agar lekin wala wali wale isme usme mujhe tujhe tumhe usko isko unko humko hota hoti hote kaise kaisa kaisi matlab bas haan han hmm https http www com instagram').split(' '));
  function words(texts) {
    const w = tally(), e = tally(); let count = 0;
    for (const t of texts) {
      const clean = t.replace(/https?:\S+/g, ' ').replace(/[\u2018\u2019]/g, "'");
      for (const x of clean.toLowerCase().match(/[\p{L}\p{M}']+/gu) || []) { count++; const k = x.replace(/'/g, ''); if (k.length > 2 && !STOP.has(k)) w.add(k); }
      for (const x of clean.match(/\p{Extended_Pictographic}(\p{Emoji_Modifier}|\uFE0F|\u200D\p{Extended_Pictographic})*|\p{Regional_Indicator}{2}/gu) || []) e.add(x);
    }
    return { words: ranked(w, 30).map(([word, n]) => ({ word, n })), emojis: ranked(e, 10).map(([emoji, n]) => ({ emoji, n })), count };
  }
  function types(items, captions) {
    const c = tally(); let labelled = 0;
    for (const x of items) {
      const dm = captions.get(x.code), id = W.reeltypes.classify({ caption: x.caption || (dm ? dm.caption : ''), tags: x.tags.length ? x.tags : dm ? dm.tags : [] });
      if (id) { labelled++; c.add(id); }
    }
    return { total: items.length, labelled, counts: ranked(c, 18).map(([id, n]) => ({ id, n })) };
  }

  function compute(data, period, opts = {}) {
    const inP = t => t >= period.start && t < period.end;
    const captions = new Map();
    for (const c of data.chats) for (const m of c.msgs) if (m.code && m.caption && !captions.has(m.code)) captions.set(m.code, m);
    const single = [], groups = [], my = [], sent = [], received = [], myTexts = [], myTimes = [], given = tally(), got = tally();
    let messages = 0;
    for (const c of data.chats) {
      const msgs = c.msgs.filter(m => inP(m.t));
      if (!msgs.length) continue;
      const s = chatStats(c, msgs);
      if (c.people.length) (c.group ? groups : single).push(s);
      for (const m of msgs) {
        if (m.kind !== 'notice') messages++;
        if (m.mine) { myTimes.push(m.t); if (m.kind === 'text') myTexts.push(m.text); }
        if (m.kind === 'reel') (m.mine ? sent : received).push(m);
        for (const r of m.reactions) if (r.mine) given.add(r.emoji); else if (m.mine) got.add(r.emoji);
      }
    }
    const byScore = (a, b) => b.score - a.score || b.texts[0] + b.texts[1] - a.texts[0] - a.texts[1];
    const top = single.filter(s => s.balanced).sort(byScore).slice(0, 10), inTop = new Set(top.map(s => s.id));
    const orbit = single.filter(s => s.twoWay && !inTop.has(s.id)).sort(byScore);
    const likes = data.likes.filter(x => inP(x.t)), saves = data.saves.filter(x => inP(x.t));

    // Saved collections carry no dates, so dates come from the matching saved post.
    const savedAt = new Map(data.saves.map(x => [x.code, x.t])), filed = new Set();
    const collections = data.collections.map(c => {
      const dated = c.items.filter(x => savedAt.has(x.code)), now = dated.filter(x => inP(savedAt.get(x.code)));
      now.forEach(x => filed.add(x.code));
      return { name: c.name, all: c.items.length, inPeriod: now.length, undated: c.items.length - dated.length, types: types(c.items, captions) };
    }).sort((a, b) => b.all - a.all);

    const acts = [...myTimes, ...likes.map(x => x.t), ...saves.map(x => x.t), ...data.comments.filter(inP), ...data.storyLikes.filter(inP)];
    const ses = sessions(acts), raw = ses.reduce((a, s) => a + s.minutes, 0);
    const total = opts.dailyMinutes > 0 ? opts.dailyMinutes * period.days : raw, scale = raw ? total / raw : 0;
    const weeks = [], months = Array.from({ length: 12 }, (_, m) => ({ month: m, minutes: 0 })), hours = Array(24).fill(0), weekdays = Array(7).fill(0), dates = tally();
    for (let d = monday(period.from); d <= period.to; d = monday(d + 7.5 * DAY)) {
      const end = monday(d + 7.5 * DAY);
      weeks.push({ start: d, minutes: 0, partial: d < period.from || end - 1 > period.to });
    }
    const wk = new Map(weeks.map(w => [w.start, w]));
    for (const s of ses) { const w = wk.get(monday(s.start)); if (w) w.minutes += s.minutes * scale; months[new Date(s.start).getMonth()].minutes += s.minutes * scale; }
    for (const t of acts) { const d = new Date(t); hours[d.getHours()]++; weekdays[d.getDay()]++; dates.add(dayNo(t)); }
    const whole = weeks.filter(w => !w.partial), by = f => whole.length ? whole.reduce((a, b) => f(b.minutes, a.minutes) ? b : a) : null;
    const busiest = ranked(dates, 1)[0];

    const text = words(myTexts), creators = tally(), tags = tally();
    for (const x of [...sent, ...likes, ...saves]) { if (x.owner) creators.add(x.owner); for (const t of new Set(x.tags)) if (!W.reeltypes.noise(t)) tags.add(t); }
    const mineR = single.flatMap(s => s.myReplies), theirR = single.flatMap(s => s.theirReplies);
    const starts = single.reduce((a, s) => [a[0] + s.starts[0], a[1] + s.starts[1]], [0, 0]);
    const reelRow = i => single.filter(s => s.reels[i]).sort((a, b) => b.reels[i] - a.reels[i]).slice(0, 5).map(s => ({ name: s.name, n: s.reels[i] }));
    return {
      period, messages, chats: [...single, ...groups].filter(s => s.total).length, sentTexts: myTexts.length, wordCount: text.count, likes: likes.length, saves: saves.length, storyLikes: data.storyLikes.filter(inP).length,
      top, orbit, groups: groups.sort((a, b) => b.total - a.total),
      streaks: single.filter(s => s.streak.days > 1).sort((a, b) => b.streak.days - a.streak.days).slice(0, 5).map(s => ({ name: s.name, ...s.streak })),
      replies: { mineMedian: median(mineR), theirMedian: median(theirR), starts, startShare: starts[0] + starts[1] ? starts[0] / (starts[0] + starts[1]) : 0,
        fastest: single.filter(s => s.theirReplies.length >= 20).sort((a, b) => a.theirMedian - b.theirMedian).slice(0, 3).map(s => ({ name: s.name, ms: s.theirMedian })) },
      reels: { sent: sent.length, received: received.length, to: reelRow(0), from: reelRow(1) },
      types: { sent: types(sent, captions), received: types(received, captions), liked: types(likes.filter(x => x.reel), captions), saved: types(saves.filter(x => x.reel), captions) },
      saved: { collections, loose: saves.filter(x => !filed.has(x.code)).length },
      creators: ranked(creators).map(([name, n]) => ({ name, n })), tags: ranked(tags).map(([tag, n]) => ({ tag, n })),
      words: text.words, emojis: text.emojis, reactions: { given: ranked(given, 5).map(([emoji, n]) => ({ emoji, n })), got: ranked(got, 5).map(([emoji, n]) => ({ emoji, n })) },
      time: { total, perDay: total / period.days, source: opts.dailyMinutes > 0 ? 'typed' : 'estimate', sessions: ses.length, weeks, months, most: by((a, b) => a > b), least: by((a, b) => a < b),
        hours, weekdays, busiest: busiest ? { day: busiest[0] * DAY, n: busiest[1] } : null, acts: acts.length,
        night: acts.length ? hours.slice(0, 5).reduce((a, b) => a + b, 0) / acts.length : 0 },
    };
  }
  W.stats = { compute, sessions, longestRun };
})(typeof window === 'undefined' ? globalThis : window);
