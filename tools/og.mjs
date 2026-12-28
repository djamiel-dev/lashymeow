// Makes public/og/<language>-<page>.jpg from tools/og.html with a local Chrome. Usage: node tools/og.mjs "<path to chrome>"
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const run = promisify(execFile), chrome = process.argv[2];
const shots = ['nl', 'en'].flatMap(lang => ['home', 'prices', 'refill', 'info', 'contact'].map(p => [lang, p]));
await Promise.all(shots.map(async ([lang, p]) => {
  const dir = await mkdtemp(join(tmpdir(), 'og-')), png = join(dir, 'shot.png');
  await run(chrome, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,800', '--virtual-time-budget=3000', `--user-data-dir=${join(dir, 'profile')}`, `--screenshot=${png}`, `${pathToFileURL('tools/og.html')}?lang=${lang}&p=${p}`], { timeout: 40000 });
  await sharp(png).extract({ left: 0, top: 0, width: 1200, height: 630 }).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/og/${lang}-${p}.jpg`);
  await rm(dir, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
}));
