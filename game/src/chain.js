// Wordlap rules: pure game logic, no DOM. A round is a chain of words where
// each new word must start with the tail of the previous word — the "link".
// The link is 2 letters long, and grows to 3 after every 5 links, so the
// chain gets harder the longer it runs.

export const ROUND_SECONDS = 90;
export const TIME_BONUS_SECONDS = 3;
export const HINT_COST_SECONDS = 5;
export const MIN_WORD_LEN = 3;
export const MAX_WORD_LEN = 8;

// Good opening words: common, and their tails are easy to build on.
export const STARTERS = [
  'candle', 'garden', 'planet', 'silver', 'bridge', 'castle', 'forest',
  'rocket', 'window', 'sunset', 'dragon', 'purple', 'orange', 'school',
  'tiger', 'river', 'music', 'happy', 'water', 'table', 'banana', 'golden',
  'letter', 'puzzle', 'travel', 'market', 'winter', 'summer', 'bottle',
  'pocket', 'monkey', 'cactus', 'donkey', 'turkey', 'jacket', 'basket',
];

/** How many letters the next word must share with the previous word's tail. */
export function linkLength(chainSize) {
  // Chain of 1 (the start word) up to 5 links: 2 letters; then 3 letters.
  return chainSize >= 6 ? 3 : 2;
}

/** The letters the next word must start with. */
export function requiredLink(chain) {
  const last = chain[chain.length - 1];
  return last.slice(-linkLength(chain.length));
}

export function createGame(startWord) {
  return {
    chain: [startWord.toLowerCase()],
    used: new Set([startWord.toLowerCase()]),
    score: 0,
    streak: 0,
    bestStreak: 0,
    secondsLeft: ROUND_SECONDS,
    hintsUsed: 0,
    over: false,
    longestWord: '', // only words the player links count, not the start word
  };
}

/**
 * Try to link `raw` onto the chain. Returns { ok, reason?, word?, points? }.
 * `isWord` is a function that says whether a word is in the dictionary.
 */
export function submitWord(game, raw, isWord) {
  const word = (raw || '').trim().toLowerCase();
  const link = requiredLink(game.chain);

  if (word.length < MIN_WORD_LEN) {
    return { ok: false, reason: `Too short — words need at least ${MIN_WORD_LEN} letters.` };
  }
  if (!word.startsWith(link)) {
    return { ok: false, reason: `Must start with “${link.toUpperCase()}” — the tail of ${game.chain[game.chain.length - 1].toUpperCase()}.` };
  }
  if (game.used.has(word)) {
    return { ok: false, reason: `“${word.toUpperCase()}” is already in your chain.` };
  }
  if (!isWord(word)) {
    return { ok: false, reason: `“${word.toUpperCase()}” is not in the dictionary. Try another.` };
  }

  // It links! Score: length pays, the streak multiplies the fun.
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const points = word.length * 10 + (link.length - 2) * 20 + game.streak * 5;
  game.score += points;
  game.chain.push(word);
  game.used.add(word);
  if (word.length > game.longestWord.length) game.longestWord = word;
  game.secondsLeft = Math.min(ROUND_SECONDS + 9, game.secondsLeft + TIME_BONUS_SECONDS);

  const grown = linkLength(game.chain.length) > link.length;
  return {
    ok: true,
    word,
    points,
    grown,
    message: grown
      ? `+${points} — the link grows to 3 letters now!`
      : `+${points} — ${word.toUpperCase()} links on!`,
  };
}

/** Spend 5 seconds to reveal one word that links on, or null if none exists. */
export function takeHint(game, findWord) {
  const link = requiredLink(game.chain);
  const word = findWord(link, game.used);
  if (!word) return null;
  game.secondsLeft = Math.max(0, game.secondsLeft - HINT_COST_SECONDS);
  game.hintsUsed += 1;
  game.streak = 0;
  return word;
}

/** Advance the clock by dt seconds; returns true when the round just ended. */
export function tick(game, dt) {
  if (game.over) return false;
  game.secondsLeft = Math.max(0, game.secondsLeft - dt);
  if (game.secondsLeft <= 0) {
    game.over = true;
    return true;
  }
  return false;
}
