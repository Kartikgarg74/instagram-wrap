// Reads an Instagram JSON export (folder or ZIP) into plain records. Read-only, allowlisted files only.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  const WANTED = [
    /your_instagram_activity\/messages\/inbox\/[^/]+\/message_\d+\.json$/,
    /your_instagram_activity\/likes\/liked_posts\.json$/,
    /your_instagram_activity\/saved\/saved_(posts|collections)\.json$/,
    /your_instagram_activity\/comments\/post_comments(_\d+)?\.json$/,
    /your_instagram_activity\/story_interactions\/story_likes\.json$/,
    /personal_information\/personal_information\/personal_information\.json$/, // display name only
  ];
  const wanted = p => WANTED.some(r => r.test(p));

  // Instagram writes UTF-8 bytes as if they were Latin-1 characters.
  const utf8 = new TextDecoder('utf-8', { fatal: true });
  function fix(s) {
    if (typeof s !== 'string') return '';
    let high = false;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c > 255) return s; if (c > 127) high = true; }
    if (!high) return s;
    try { return utf8.decode(Uint8Array.from(s, c => c.charCodeAt(0))); } catch { return s; }
  }

  const NOTICE = [/^Reacted .+ to your message\s*$/, /^Liked a message\s*$/, /^\S.{0,80} sent an attachment\.\s*$/,
    /^(.{1,60} )?(started|missed) (an? |your )?(audio|video|voice) (call|chat)\.?\s*$/i, /^(Audio|Video) call ended\s*$/i];
  const linkKind = l => /\/reels?\//.test(l) ? 'reel' : /\/(p|tv)\//.test(l) ? 'post' : 'other';
  const code = l => (/\/(?:reels?|p|tv)\/([\w-]+)/.exec(l || '') || [])[1] || null;
  function kind(m) {
    if (m.share && m.share.link) return linkKind(m.share.link);
    if (m.call_duration !== undefined) return 'notice';
    if (m.photos || m.videos || m.audio_files || m.share) return 'other';
    if (!m.content) return 'other';
    return NOTICE.some(r => r.test(fix(m.content))) ? 'notice' : 'text';
  }
  const hashtags = s => (s.match(/#[\p{L}\p{N}\p{M}_]+/gu) || []).map(t => t.slice(1).toLowerCase());

  // One liked/saved item. Handles the label_values format and the older string_*_data formats.
  function item(x) {
    const lv = x.label_values || [], label = n => (lv.find(e => e.label === n) || {}).value || '';
    const group = n => ((lv.find(e => e.title === n) || {}).dict || []).flatMap(g => g.dict || []);
    const old = (x.string_list_data || [])[0] || Object.values(x.string_map_data || {}).find(v => v.href) || {};
    const url = label('URL') || old.href || '';
    const caption = fix(label('Caption'));
    return { t: (x.timestamp || old.timestamp || 0) * 1000, code: code(url), reel: linkKind(url) === 'reel', caption,
      tags: [...new Set([...group('Hashtags').filter(e => e.label === 'Name').map(e => fix(e.value).toLowerCase()), ...hashtags(caption)])],
      owner: (group('Owner').find(e => e.label === 'Username') || {}).value || fix(x.title) || '' };
  }
  const list = j => Array.isArray(j) ? j : Object.values(j).find(Array.isArray) || [];

  const add = (to, from) => { for (const x of from) to.push(x); }; // push(...huge) overflows the stack
  const unique = (a, key) => { const seen = new Set(); return a.filter(x => { const k = key(x); return !seen.has(k) && seen.add(k); }); };

  async function parse(entries, onProgress = () => {}) {
    const files = entries.filter(e => wanted(e.path));
    if (!files.length) throw new Error(entries.some(e => /your_instagram_activity.*\.html$/.test(e.path)) ? 'HTML_EXPORT' : 'NO_EXPORT');
    const threads = new Map(), out = { me: '', chats: [], likes: [], saves: [], collections: [], comments: [], storyLikes: [], problems: [] };
    let profile = '', done = 0;
    for (const f of files) {
      try {
        const j = JSON.parse(await f.text());
        if (/\/messages\//.test(f.path)) {
          const id = f.path.split('/').at(-2);
          const th = threads.get(id) || threads.set(id, { title: '', people: new Set(), raw: [] }).get(id);
          th.title = fix(j.title) || th.title;
          for (const p of j.participants || []) th.people.add(fix(p.name));
          add(th.raw, (j.messages || []).filter(m => m && typeof m === 'object'));
        } else if (/liked_posts/.test(f.path)) add(out.likes, list(j).map(item));
        else if (/saved_posts/.test(f.path)) add(out.saves, list(j).map(item));
        else if (/saved_collections/.test(f.path)) {
          for (const c of list(j)) if (c.label_values) out.collections.push({
            name: fix((c.label_values.find(e => e.label === 'Name') || {}).value) || '?',
            items: ((c.label_values.find(e => e.title === 'Media') || {}).dict || []).map(d => item({ label_values: d.dict })) });
        } else if (/post_comments/.test(f.path)) add(out.comments, list(j).map(c => ((c.string_map_data || {}).Time || {}).timestamp * 1000).filter(Boolean));
        else if (/story_likes/.test(f.path)) add(out.storyLikes, list(j).map(c => (c.timestamp || ((c.string_list_data || [])[0] || {}).timestamp) * 1000).filter(Boolean));
        else profile = fix((((list(j)[0] || {}).string_map_data || {}).Name || {}).value);
      } catch { out.problems.push(f.path.split('/').at(-1)); } // file name only: folder names contain people's names
      if (++done % 20 === 0 || done === files.length) { onProgress(done / files.length); await new Promise(r => setTimeout(r)); }
    }
    // The same export may be picked twice (two copies, or overlapping ZIP parts).
    for (const k of ['likes', 'saves']) out[k] = unique(out[k], x => x.t + '|' + (x.code || x.owner));
    out.collections = unique(out.collections, c => c.name + '|' + c.items.map(x => x.code).join());
    // The owner is in every chat, and Instagram lists them last, so later names win a tie. The profile name is only trusted if it agrees with the chats.
    const seen = new Map();
    for (const th of threads.values()) for (const p of th.people) seen.set(p, (seen.get(p) || 0) + 1);
    const common = [...seen].reverse().sort((a, b) => b[1] - a[1])[0];
    out.me = seen.has(profile) && seen.get(profile) >= common[1] / 2 ? profile : common ? common[0] : profile;

    for (const [id, th] of threads) {
      const others = [...th.people].filter(p => p !== out.me);
      const msgs = unique(th.raw, m => [m.timestamp_ms, m.sender_name, m.content, (m.share || {}).link].join('|')).map(m => {
        const k = kind(m), link = (m.share || {}).link, caption = fix((m.share || {}).share_text);
        return { t: m.timestamp_ms, mine: fix(m.sender_name) === out.me, kind: k, text: k === 'text' ? fix(m.content) : '',
          code: code(link), caption, tags: hashtags(caption), owner: (m.share || {}).original_content_owner || '',
          reactions: (m.reactions || []).map(r => ({ emoji: fix(r.reaction), mine: fix(r.actor) === out.me })) };
      }).sort((a, b) => a.t - b.t);
      out.chats.push({ id, name: th.title || others[0] || '?', people: others, group: others.length > 1, msgs });
    }
    let lo = Infinity, hi = -Infinity;
    const see = t => { if (t > 0) { if (t < lo) lo = t; if (t > hi) hi = t; } };
    for (const c of out.chats) for (const m of c.msgs) see(m.t);
    for (const x of out.likes) see(x.t); for (const x of out.saves) see(x.t); out.comments.forEach(see); out.storyLikes.forEach(see);
    if (lo === Infinity) throw new Error(out.problems.length ? 'UNREADABLE' : 'NO_ACTIVITY');
    out.range = [lo, hi];
    return out;
  }

  // Minimal ZIP reader: central directory, stored + deflate, no ZIP64 or encryption (choose the folder instead).
  const MAX_JSON = 400e6; // ponytail: per-file cap against zip bombs. raise it if a real chat file ever exceeds 400 MB.
  const canInflate = () => { try { return !!new DecompressionStream('deflate-raw'); } catch { return false; } };
  async function unzip(blob) {
    const bad = c => { throw new Error(c); }, inflates = canInflate();
    const tailAt = Math.max(0, blob.size - 65557), tail = new DataView(await blob.slice(tailAt).arrayBuffer());
    let e = tail.byteLength - 22;
    while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) bad('BAD_ZIP');
    const count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), off = tail.getUint32(e + 16, true);
    if (count === 0xffff || off === 0xffffffff || size === 0xffffffff) bad('ZIP64');
    const dir = new DataView(await blob.slice(off, off + size).arrayBuffer()), out = [];
    for (let i = 0, p = 0; i < count; i++) {
      if (p + 46 > dir.byteLength || dir.getUint32(p, true) !== 0x02014b50) bad('BAD_ZIP');
      const flags = dir.getUint16(p + 8, true), method = dir.getUint16(p + 10, true), csize = dir.getUint32(p + 20, true), usize = dir.getUint32(p + 24, true);
      const n = dir.getUint16(p + 28, true), skip = dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true), at = dir.getUint32(p + 42, true);
      if (p + 46 + n > dir.byteLength) bad('BAD_ZIP');
      if (method === 8 && !inflates) bad('OLD_BROWSER');
      const path = new TextDecoder().decode(new Uint8Array(dir.buffer, p + 46, n));
      out.push({ path, text: async () => {
        if (flags & 1 || (method !== 0 && method !== 8) || usize > MAX_JSON) bad('BAD_ZIP');
        const h = new DataView(await blob.slice(at, at + 30).arrayBuffer());
        const start = at + 30 + h.getUint16(26, true) + h.getUint16(28, true), body = blob.slice(start, start + csize);
        if (method === 0) return body.text();
        const reader = body.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), dec = new TextDecoder();
        let text = '', got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) return text + dec.decode();
          if ((got += value.length) > MAX_JSON) { reader.cancel(); bad('BAD_ZIP'); }
          text += dec.decode(value, { stream: true });
        }
      } });
      p += 46 + n + skip;
    }
    return out;
  }
  async function fromFiles(files) {
    const out = [];
    for (const f of files) {
      if (/\.zip$/i.test(f.name)) { if (!f.webkitRelativePath) add(out, await unzip(f)); } // a ZIP lying inside a chosen folder is not the export
      else out.push({ path: f.webkitRelativePath || f.name, text: () => f.text() });
    }
    return out;
  }
  W.ingest = { wanted, fix, kind, parse, unzip, fromFiles };
})(typeof window === 'undefined' ? globalThis : window);
