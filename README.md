# Instagram Wrap

Your Instagram year as a hand-drawn space mission: top chats, streaks, reel types, saved collections, time spent and a personality.

**Open it here: https://kartikgarg74.github.io/instagram-wrap/**

Your export is read on your own device. Nothing to install, no account, no login, no upload.

## Run it
Open the link above, choose your Instagram export folder or ZIP, then Launch. Or press **See a demo** first. A laptop is best for big exports.

To run it offline instead:
1. Download this repo (Code, then Download ZIP) and unzip it.
2. Open `index.html` in Chrome, Brave or Edge.
3. Keep the files together. `index.html` does not work on its own.

Cards move on by themselves. Press **Pause** or hold a card to stop, and use the arrow keys, tap or swipe to move. **Save image** makes a 1080 x 1920 PNG.

## Let an AI tool do it
Open this folder in Claude Code, Codex, Cursor or similar and paste this:

> Read AGENTS.md, then make my Instagram wrap. My export is at: `<path to your export folder or ZIP>`. Do not open or read my messages; only run the command in the guide. Open the wrap when it is ready.

Starting from nothing? Paste this instead:

> Clone https://github.com/Kartikgarg74/instagram-wrap, read its AGENTS.md, then make my Instagram wrap. My export is at: `<path>`. Do not open or read my messages; only run the command in the guide.

Or run it yourself with Node 22: `node wrap.js "<path>"`, then open `my-wrap.html`. That file contains real names, so keep it private.

## Get your export
In Instagram: Accounts Center > Your information and permissions > Export your information. Pick **JSON** (not HTML) and a date range covering the year. Menu names can vary.

If the ZIP will not open, unzip it and choose the folder. That also works for very large exports.

## Privacy
- The page's security policy blocks network requests, so your data has nowhere to go.
- It opens only messages, likes, saves, comments, story likes and the file holding your display name. That last file also holds other profile details; only the name is kept. Login, contact-list, payment and location files are never opened.
- `index.html` stores nothing. Reload the page and it is gone. `wrap.js` does save your results, in `my-wrap.html` and `my-wrap-data.js`; delete them when you are done.
- Saved images show your friends' real names. Ask them before posting.

## How it decides
| | |
|---|---|
| Top chats | One-to-one. Texts, shared reels and shared posts = 1 point each. Each side must send at least 20%. |
| Still in orbit | Everyone else where both of you sent texts or reels. |
| Streak | Days in a row when you both sent something. |
| Period | One wrap per calendar year. A short bit of December before a longer year (31 days or less) is ignored. |
| Time | Estimated from your activity. The export has no screen time, so quiet scrolling is missed. Type your phone's daily average for a better figure. |
| Reel types | Guessed from hashtags, caption words and emojis. Often over half cannot be sorted. In one check of 120 sorted reels, about 3 in 4 were clearly right. Word lists lean towards English and Hinglish. |

## Limits
- JSON exports only. Message notices such as "Liked a message" are recognised in English only.
- Tested in Chromium. ZIP import also works in Safari's engine on a Mac. Firefox and real phones are untested.

## Development
`node --test` runs the tests (Node 22). No dependencies. Tests use made-up data only; never commit a real export.

## Credits
Unofficial fan project inspired by *Project Hail Mary*, and by a reel from [@studiokilimeen](https://www.instagram.com/reel/DhU4sIFxETA/). All artwork here is original and drawn in code. Not affiliated with the film, its makers, or Instagram.

## Licence
[MIT](LICENSE.md): use, change and share the code and the original drawings, as long as you keep the copyright notice. It comes with no warranty.

This does not cover *Project Hail Mary*, its characters and names, or the Instagram name. Those belong to their owners, so check with them before any commercial use.
