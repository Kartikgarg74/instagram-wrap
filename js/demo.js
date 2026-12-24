// Made-up data so people can look around before exporting anything.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  W.demo = () => {
    const r = (seed => () => (seed = seed * 16807 % 2147483647) / 2147483647)(42), pick = a => a[r() * a.length | 0], H = 36e5, year = new Date().getFullYear() - 1, t0 = new Date(year, 0, 1).getTime();
    const caps = ['funny office memes #comedy', 'best biryani recipe #foodie', 'leg day gym workout #fitness', 'goa trip travel #wanderlust', 'coding tips #programming', 'new song cover #music', 'marvel trailer #movies', 'cute dog #puppy', 'sunset'];
    const say = ['lol that is so good', 'where are you 😂', 'coffee tomorrow?', 'pizza tonight pizza', 'haha amazing 🔥', 'sending you the notes', 'good morning ☀️', 'train late again', 'watch this please 😭', 'weekend plans sorted'];
    const reel = i => ({ code: 'demo' + i % 900, caption: caps[i % caps.length], tags: (caps[i % caps.length].match(/#\w+/g) || []).map(x => x.slice(1)), owner: 'creator_' + i % 23 });
    const chats = ['Asha', 'Kabir', 'Mei', 'Tomás', 'Priya', 'Noah', 'Zoya', 'Leo', 'Farah', 'Dev', 'Ines', 'Omar', 'Lila', 'Sam', 'Weekend Crew', 'Flat 402'].map((name, k) => {
      const group = k > 13, msgs = [];
      for (let d = k % 5; d < 365; d += k < 2 ? 1 : 1 + (r() * (k + 2) | 0)) {
        let t = t0 + d * 24 * H + (9 + r() * 14) * H; const n = 2 + r() * (26 / (k + 1) + 4) * (1 + Math.sin(d / 58)) | 0;
        for (let i = 0; i < n; i++) { t += (20 + r() * 400) * 1e3; const x = r() < .22 ? { kind: 'reel', text: '', ...reel(r() * 5000 | 0) } : { kind: 'text', text: pick(say), code: null, caption: '', tags: [], owner: '' }; msgs.push({ t, mine: i ? r() < .48 : r() < .5, reactions: r() < .12 ? [{ emoji: pick(['❤️', '😂', '🔥', '😮']), mine: r() < .5 }] : [], ...x }); }
      }
      return { id: 'd' + k, name, people: group ? ['Asha', 'Kabir', 'Mei'] : [name], group, msgs: msgs.sort((a, b) => a.t - b.t) };
    });
    const posts = n => Array.from({ length: n }, (_, i) => ({ t: t0 + r() * 364 * 24 * H, reel: r() < .8, ...reel(r() * 5000 | 0), code: 'p' + n + i }));
    const likes = posts(640), saves = posts(180), end = new Date(year, 11, 31, 22).getTime();
    return { me: 'You', chats, likes, saves, collections: [['Trips', 0, 34], ['Recipes', 34, 60], ['Gym', 60, 74], ['Watch later', 74, 96]].map(([name, a, b]) => ({ name, items: saves.slice(a, b) })), comments: [], storyLikes: likes.map(x => x.t + 5e4).filter(t => t < end), problems: [], range: [t0 + H, end] };
  };
})(typeof window === 'undefined' ? globalThis : window);
