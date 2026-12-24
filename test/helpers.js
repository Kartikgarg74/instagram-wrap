// Synthetic data only. Never paste anything from a real export here.
const fs = require('fs'), path = require('path');
for (const f of ['ingest', 'period', 'reeltypes', 'stats', 'persona']) {
  const p = path.join(__dirname, '..', 'js', f + '.js');
  if (fs.existsSync(p)) require(p);
}
const at = (...a) => new Date(...a).getTime();
const garble = s => Buffer.from(s, 'utf8').toString('latin1');
const entry = (p, obj) => ({ path: 'export/' + p, text: async () => JSON.stringify(obj) });
const A = 'your_instagram_activity/';
const msg = (from, t, content, extra) => ({ sender_name: garble(from), timestamp_ms: t, ...(content ? { content: garble(content) } : {}), ...extra });
const reel = (code, caption = '', owner = 'maker') => ({ share: { link: `https://www.instagram.com/reel/${code}/?x=1`, share_text: garble(caption), original_content_owner: owner } });
const chat = (dir, names, messages, title) => entry(`${A}messages/inbox/${dir}/message_1.json`,
  { participants: names.map(n => ({ name: garble(n) })), messages, title: garble(title || names[0]) });
const post = (code, t, { tags = [], owner = 'maker', kind = 'reel' } = {}) => ({ timestamp: t / 1000, media: [], label_values: [
  { label: 'URL', value: `https://www.instagram.com/${kind}/${code}/`, href: `https://www.instagram.com/${kind}/${code}/` },
  { label: 'Caption', value: '' },
  { title: 'Hashtags', dict: tags.map(v => ({ title: '', dict: [{ label: 'Name', value: v }] })) },
  { title: 'Owner', dict: [{ title: '', dict: [{ label: 'Name', value: 'X' }, { label: 'Username', value: owner }] }] }] });
const me = entry('personal_information/personal_information/personal_information.json',
  { profile_user: [{ string_map_data: { Name: { value: 'Me' }, Username: { value: 'me_1' } } }] });
module.exports = { W: globalThis.Wrapped, at, garble, entry, A, msg, reel, chat, post, me };
