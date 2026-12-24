// Ten characters. Each rule is value / "this is notable" threshold; the highest ratio wins.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  const CAP = 2.5;
  // ponytail: thresholds are hand-set, tested on one real export. retune when others report odd results.
  function pick(s) {
    const perDay = s.time.acts / s.period.days, textsSent = Math.max(1, s.sentTexts), sent = s.sentTexts + s.reels.sent;
    const scores = s.top.reduce((a, c) => a + c.score, 0), topShare = scores ? s.top[0].score / scores : 0, streak = (s.streaks[0] || { days: 0 }).days;
    const med = s.replies.mineMedian, share = s.top.length ? s.top.reduce((a, c) => a + c.myShare, 0) / s.top.length : 0;
    const enough = sent >= 200, wordsPer = s.wordCount / textsSent;
    const rules = {
      rocky: enough && med ? Math.min(CAP, Math.sqrt(6e4 / med)) * (1 - Math.abs(share - .5)) : 0,
      night: enough ? s.time.night / .22 : 0,
      engineer: streak / 60,
      teacher: enough ? wordsPer / 9 : 0,
      director: enough ? s.replies.startShare / .62 : 0,
      beetle: enough ? s.reels.sent / textsSent : 0,
      collector: s.saves / 500,
      astrophage: perDay / 150,
      lone: sent < 200 ? 1 : topShare / .7,
      taumoeba: s.likes >= 100 ? s.likes / (2 * Math.max(1, sent)) : 0,
    };
    const facts = {
      rocky: ['reply', 'balance', 'streak'], night: ['night', 'reply', 'perDay'], engineer: ['streak', 'topChat', 'perDay'], teacher: ['wordsPer', 'texts', 'reply'],
      director: ['starts', 'texts', 'reply'], beetle: ['reelsSent', 'texts', 'perDay'], collector: ['saves', 'likes', 'reelsSent'], astrophage: ['perDay', 'texts', 'streak'],
      lone: ['topChat', 'streak', 'texts'], taumoeba: ['likes', 'texts', 'saves'],
    };
    const value = { reply: med, balance: share, streak, night: s.time.night, perDay, topChat: topShare, wordsPer, texts: s.sentTexts, starts: s.replies.startShare, reelsSent: s.reels.sent, saves: s.saves, likes: s.likes };
    const order = Object.entries(rules).map(([id, v]) => ({ id, score: Math.min(CAP, v) })).sort((a, b) => b.score - a.score);
    const proof = [...new Set([...facts[order[0].id], 'perDay', 'likes', 'saves', 'streak', 'texts'])].map(k => ({ key: k, value: value[k] })).sort((a, b) => !a.value - !b.value).slice(0, 3); // skip empty numbers when there are better ones
    return { id: order[0].id, runnerUp: order[1].id, scores: order, evidence: proof };
  }
  W.persona = { pick };
})(typeof window === 'undefined' ? globalThis : window);
