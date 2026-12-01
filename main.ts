// main.ts — NEON TIDE entry program (Node 22, standard library only).
//
// Hands the game in: copies this repository's game/ and screenshots/ into
// the output directory and writes dossier.json there with buildDossier
// from the vendored kit library (vendor/makefun-game.ts, the kit's copy).
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program must write the same bytes on every run: it copies only
// files, writes one deterministic dossier, and never stamps a time.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GAME_DIR = 'game';
const SHOTS_DIR = 'screenshots';

// The scorer's caps for this bounty: text, screenshots, game tree.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  if (!existsSync(join(repoRoot, GAME_DIR, 'index.html'))) {
    console.error(`main.ts: ${GAME_DIR}/index.html is missing — nothing to hand in`);
    process.exitCode = 1;
    return;
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, GAME_DIR), join(outDir, GAME_DIR), { recursive: true });
  mkdirSync(join(outDir, SHOTS_DIR), { recursive: true });
  if (existsSync(join(repoRoot, SHOTS_DIR))) {
    cpSync(join(repoRoot, SHOTS_DIR), join(outDir, SHOTS_DIR), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

copyEntry();
writeDossier();
