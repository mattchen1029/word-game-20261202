// Wordlap rendering: turns game state into DOM. No game rules live here —
// chain.js owns the rules, this file only shows them.

import { ROUND_SECONDS, requiredLink } from './chain.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const screen of ['start', 'play', 'end']) {
    $(`screen-${screen}`).classList.toggle('hidden', screen !== name);
  }
}

/** One word of the chain, with its shared (link) letters highlighted. */
function chainWordHtml(word, link, isLatest, isNew) {
  const head = word.slice(0, link.length);
  const tail = word.slice(link.length);
  const cls = `chain-word${isLatest ? ' latest' : ''}${isNew ? ' new' : ''}`;
  return `<div class="${cls}"><span class="link">${head.toUpperCase()}</span>${tail.toUpperCase()}</div>`;
}

/** Render the whole chain; the first word has no link, so it shows plain. */
export function renderChain(game, newWord = null) {
  const box = $('chain');
  const rows = game.chain.map((word, i) => {
    if (i === 0) {
      return `<div class="chain-word${game.chain.length === 1 ? ' latest' : ''}">${word.toUpperCase()}<span class="tail"> — start word</span></div>`;
    }
    const prev = game.chain[i - 1];
    const linkLen = word.length >= 0 ? sharedPrefix(prev, word) : 0;
    return chainWordHtml(word, prev.slice(-linkLen), i === game.chain.length - 1, word === newWord);
  });
  box.innerHTML = rows.join('');
  box.scrollTop = box.scrollHeight;
}

/** How many letters the end of `prev` shares with the start of `word`. */
function sharedPrefix(prev, word) {
  // The link is the tail of prev that word starts with: 2 or 3 letters.
  for (let n = 3; n >= 2; n--) {
    if (word.startsWith(prev.slice(-n))) return n;
  }
  return 2;
}

/** HUD: time, score, streak, word count. */
export function renderHud(game) {
  const seconds = Math.ceil(game.secondsLeft);
  $('hud-time').textContent = String(seconds);
  $('hud-score').textContent = String(game.score);
  $('hud-streak').textContent = `×${game.streak}`;
  $('hud-words').textContent = String(game.chain.length);
  const fill = $('time-fill');
  fill.style.width = `${(game.secondsLeft / (ROUND_SECONDS + 9)) * 100}%`;
  fill.classList.toggle('low', game.secondsLeft <= 10);
}

/** The "next word must start with …" prompt. */
export function renderPrompt(game) {
  const link = requiredLink(game.chain);
  $('prompt-link').textContent = link.toUpperCase();
  $('prompt-len').textContent = `(${link.length} letters)`;
}

export function setFeedback(text, kind) {
  const el = $('feedback');
  el.textContent = text;
  el.className = `feedback ${kind || 'info'}`;
}

/** Final screen: score, stats and the full chain with its links. */
export function renderEnd(game) {
  $('end-score').textContent = String(game.score);
  $('end-words').textContent = String(game.chain.length - 1);
  $('end-longest').textContent = game.longestWord ? game.longestWord.toUpperCase() : '—';
  $('end-streak').textContent = String(game.bestStreak);
  const parts = game.chain.map((word, i) => {
    if (i === 0) return `<span>${word.toUpperCase()}</span>`;
    const prev = game.chain[i - 1];
    const linkLen = sharedPrefix(prev, word);
    return `<span class="arrow">→</span><span><span class="link">${word.slice(0, linkLen).toUpperCase()}</span>${word.slice(linkLen).toUpperCase()}</span>`;
  });
  $('end-chain').innerHTML = parts.join('');
}

export function focusInput() {
  $('word-input').focus();
}

export function clearInput() {
  $('word-input').value = '';
}

export function shakeInput() {
  const input = $('word-input');
  input.classList.remove('shake');
  void input.offsetWidth; // restart the animation
  input.classList.add('shake');
}
