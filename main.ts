// Wordlap entrypoint (Node 22, standard library only).
//
// What it hands in: the game in game/ (plain static files a desktop browser
// opens offline) and the screenshots in screenshots/, copied to /output,
// plus /output/dossier.json — the summary the judge reads — written by the
// vendored make.fun library (vendor/makefun-game.ts, unchanged from the kit).
//
// The grader runs this in a fresh container with a read-only repository and
// a writable /output, no network, within 10 seconds. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output, so a local run looks like:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// The caps the gate scorer enforces (reference/gate.json): text_max_bytes
// shapes the dossier's bytes; the rest refuse an entry the scorer would
// refuse, so a local run fails loudly instead of a silent gate rejection.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// 1. Copy the app and its screenshots into the output directory.
mkdirSync(outDir, { recursive: true });
const gameDir = join(here, 'game');
if (!existsSync(gameDir)) fail('game/ is missing (it holds the static files the browser opens)');
cpSync(gameDir, join(outDir, 'game'), { recursive: true });

const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing (it holds the 3–4 screenshots)');
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// 2. A quick local sanity pass before the library does its own checks:
//    every screenshot a PNG or JPEG, none over the byte cap, at most 4.
const shots = readdirSync(join(outDir, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
if (shots.length === 0) fail('screenshots/ holds no image (the first by name is the cover)');
if (shots.length > CAPS.screenshots.max) {
  fail(`screenshots/ has ${shots.length} files (max ${CAPS.screenshots.max})`);
}
for (const name of shots) {
  const size = statSync(join(outDir, 'screenshots', name)).size;
  if (size > CAPS.screenshots.max_bytes) {
    fail(`screenshots/${name} is ${size} bytes (max ${CAPS.screenshots.max_bytes})`);
  }
}

// 3. Write the dossier the judge reads. buildDossier stops at its first
//    refusal; print its message and exit non-zero so a broken hand-in is
//    caught here, not at the gate.
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
} catch (err) {
  if (err instanceof DossierError) fail(`no dossier.json written: ${err.message}`);
  throw err;
}

console.log(
  `wordlap: handed in game/ (${readdirSync(join(outDir, 'game')).length} top-level entries), ` +
  `${shots.length} screenshot(s), dossier.json written to ${outDir}`,
);
