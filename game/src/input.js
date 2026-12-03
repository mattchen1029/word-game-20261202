// Wordlap input: keyboard and buttons, wired to callbacks the main loop owns.
// Typing letters, Enter to submit, H for a hint, R to restart.

const $ = (id) => document.getElementById(id);

/**
 * Wire the play screen's controls.
 * handlers: { onSubmit(word), onHint(), onRestart(), onStart(), onAgain() }
 */
export function wireInput(handlers) {
  const input = $('word-input');

  $('btn-start').addEventListener('click', handlers.onStart);
  $('btn-again').addEventListener('click', handlers.onAgain);
  $('btn-restart').addEventListener('click', handlers.onRestart);
  $('btn-submit').addEventListener('click', () => handlers.onSubmit(input.value));
  $('btn-hint').addEventListener('click', handlers.onHint);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handlers.onSubmit(input.value);
    }
  });

  // Global shortcuts: H hints, R restarts (only while playing).
  document.addEventListener('keydown', (event) => {
    if ($('screen-play').classList.contains('hidden')) return;
    if (document.activeElement === input) return; // typing in the box
    const key = event.key.toLowerCase();
    if (key === 'h') handlers.onHint();
    if (key === 'r') handlers.onRestart();
  });

  // Enter on the start screen starts the game.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !$('screen-start').classList.contains('hidden')) {
      handlers.onStart();
    }
  });
}
