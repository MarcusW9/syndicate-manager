// Make the game's sound files (2026-12-24): the fight sounds into src/ui/sounds/, the music into src/ui/music/. Needs ffmpeg.
//
//   node scripts/audio/render.mjs                 everything
//   node scripts/audio/render.mjs pistol crit     only these sounds
//   node scripts/audio/render.mjs music           only the music (or one track: music:hub1)
//   --wav <dir>                                   also write WAVs there, to look at or listen to
//
// The files are kept in the repo, so the game and its build never run this. Change a sound in sfx.mjs or music.mjs, run it, commit both.
import { mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { SFX, used } from './sfx.mjs';
import { mp3, peak, SR } from './dsp.mjs';

const args = process.argv.slice(2); const w = args.indexOf('--wav'); const wav = w >= 0 ? args.splice(w, 2)[1] : null;
const repo = new URL('../../', import.meta.url).pathname;
const out = (d) => { mkdirSync(repo + d, { recursive: true }); return repo + d; };
const toWav = (file, name) => { if (wav) { mkdirSync(wav, { recursive: true }); spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, `${wav}/${name}.wav`]); } };
const music = args.filter((a) => a.startsWith('music')); const names = args.filter((a) => !a.startsWith('music'));

if (names.length || !args.length) for (const [name, takes] of Object.entries(SFX)) {
  if (names.length && !names.includes(name)) continue;
  takes.forEach((make, i) => { const p = make(), f = `${out('src/ui/sounds/')}${name}-${i + 1}.mp3`; if (!Number.isFinite(peak(p))) throw new Error(`${name} blew up`); mp3(p, f, 5); toWav(f, `${name}-${i + 1}`); console.log(`${name}-${i + 1}`, `${(p[0].length / SR).toFixed(2)}s`); });
}
if (used.size) console.log('recordings used:', [...used].sort().join(' '));
if (music.length || !args.length) {
  const { TRACKS } = await import('./music.mjs');
  for (const [name, make] of Object.entries(TRACKS)) {
    if (music.length && !music.includes('music') && !music.includes(`music:${name}`)) continue;
    const { pair, loop, rate } = make(); const f = `${out('src/ui/music/')}${name}.mp3`; mp3(pair, f, rate ?? '64k'); /* soft and dark, so a low rate costs little; the fight's hats need more */ toWav(f, name); console.log(name, `loop ${loop.toFixed(4)}s`);
  }
}
