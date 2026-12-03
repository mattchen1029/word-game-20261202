// Wordlap — the overlapping word chain game.
// Boot: load the dictionary, then run a 90-second round where every word
// must start with the tail of the previous word. Screens: start → play → end.

import { createGame, submitWord, takeHint, tick, linkLength } from './chain.js';
import { loadDictionary, isWord, pickStarter, findHintWord } from './words.js';
import {
  showScreen, renderChain, renderHud, renderPrompt, renderEnd,
  setFeedback, focusInput, clearInput, shakeInput,
} from './render.js';
import { wireInput } from './input.js';

let game = null;
let timerId = null;
let dictionaryReady = false;

// A shareable start word: ?start=candle opens with that word (used by the
// screenshots, and by anyone who wants to challenge a friend to the same run).
function startWordFromUrl() {
  const param = new URLSearchParams(window.location.search).get('start');
  if (!param) return null;
  const word = param.trim().toLowerCase();
  return /^[a-z]{3,8}$/.test(word) && isWord(word) ? word : null;
}

function startRound() {
  const start = startWordFromUrl() || pickStarter();
  game = createGame(start);
  showScreen('play');
  renderChain(game);
  renderHud(game);
  renderPrompt(game);
  setFeedback(`Your first word must start with “${game.chain[0].slice(-2).toUpperCase()}”.`, 'info');
  clearInput();
  focusInput();
  stopTimer();
  timerId = window.setInterval(() => {
    if (!game || game.over) return;
    if (tick(game, 0.1)) {
      endRound();
    } else {
      renderHud(game);
    }
  }, 100);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function endRound() {
  stopTimer();
  game.over = true;
  renderEnd(game);
  showScreen('end');
}

function onSubmit(raw) {
  if (!game || game.over) return;
  const result = submitWord(game, raw, isWord);
  if (!result.ok) {
    setFeedback(result.reason, 'bad');
    shakeInput();
    return;
  }
  renderChain(game, result.word);
  renderHud(game);
  renderPrompt(game);
  setFeedback(result.message, 'good');
  clearInput();
  focusInput();
}

function onHint() {
  if (!game || game.over) return;
  const word = takeHint(game, (link, used) => findHintWord(link, used));
  if (!word) {
    setFeedback('No word links on from here — try restarting for a new start word.', 'bad');
    return;
  }
  renderHud(game);
  setFeedback(`Hint: try “${word.toUpperCase()}” (−5s, streak reset).`, 'info');
  focusInput();
}

async function boot() {
  await loadDictionary();
  dictionaryReady = true;
  wireInput({
    onStart: startRound,
    onAgain: startRound,
    onRestart: startRound,
    onSubmit,
    onHint,
  });
  showScreen('start');
  // A tiny hook for scripted screenshots and tests: lets a driver end the
  // round or read the state without touching the game itself.
  window.__wordlap = {
    get state() { return game; },
    get ready() { return dictionaryReady; },
    start: startRound,
    end: endRound,
  };
}

boot();
