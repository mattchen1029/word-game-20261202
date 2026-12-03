# word-game-20261202

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mattchen1029/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mattchen1029/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordlap** — the overlapping word chain game. Every word overlaps the last: you get a word (CANDLE), and your word must start with its last 2 letters (LE → LEMON), then the next must start with the tail of that one (ON → ONION). The shared letters weld the chain together, the overlap grows to 3 letters every 5 links, and the clock (90 seconds, +3s per good word) keeps it tense. Longer words score more, streaks add bonus points, and a hint costs 5 seconds.

## Run it

```sh
# Serve game/ with any static server, then open index.html in a browser.
# No install, no network, no account — just words.
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Or open `game/index.html` directly from any static file server. Type a word, press Enter to link it. **H** hint · **R** restart. Add `?start=candle` to the URL to play from a chosen start word.

## How it works

- `game/index.html` — the three screens: how-to-play, play, round over.
- `game/style.css` — warm paper, dark ink, one loud accent.
- `game/src/chain.js` — the rules: link length, scoring, streaks, the clock.
- `game/src/words.js` — the dictionary loader (14,441 common English words) and hint finder.
- `game/src/render.js` — turns game state into DOM.
- `game/src/input.js` — keyboard and button wiring.
- `game/src/main.js` — boot and the round loop.
- `game/src/dictionary.txt` — the word list (data file, not code): the 20,000 most common English words, filtered to 3–8 letters.
- `main.ts` — the make.fun hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — three real renders of the game in a browser: mid-game, how-to-play, round over.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
