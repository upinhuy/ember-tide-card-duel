// Ember Tide — the hand-in: copy game/ and screenshots/ to /output and
// write /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library. Node 22, standard library only.
//
// Run it locally before you submit:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty (competition.yaml / kit.json):
// at most 4 screenshots of 256 KiB, game/ at most 993 files and 48 MiB,
// paths under game/ at most 1000 bytes, dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  // A short self-check of what was handed in: the game files, the
  // screenshots and the dossier's own size, so a bad run says so here
  // instead of at the grader.
  const gameFiles = readdirSync(join(out, 'game'), { recursive: true });
  const shots = readdirSync(join(out, 'screenshots'));
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(
    `main.ts: dossier.json written for Ember Tide (${gameFiles.length} game entries, ` +
      `${shots.length} screenshots, dossier ${dossierBytes} bytes).`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
