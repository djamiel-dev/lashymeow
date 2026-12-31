// npm run dev: the site and the booking server together. The site passes /api/ on to the server (astro.config.mjs).
// npm run dev:setmore: the same, but with Emily's REAL calendar. A booking there really ends up in it. It has its own memory, so nothing
// from testing with the made-up calendar can end up in the real one.
// Options go to Astro, for example: npm run dev -- --port 4330. Another port for the server: API_PORT=8790.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });      // the server wants this folder, even before the first build
const real = process.argv.includes('--setmore'), options = process.argv.slice(2).filter(a => a !== '--setmore');
process.env.CALENDAR = real ? 'setmore' : '';
if (real) console.log('\n  CAREFUL: bookings go into the real Setmore calendar\n');
const port = process.env.API_PORT ?? '8787';
const start = (...args) => spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'inherit'] });
const running = [
  start('node_modules/wrangler/bin/wrangler.js', 'dev', '--port', port, '--show-interactive-dev-session=false', '--var', `CALENDAR:${process.env.CALENDAR}`, ...(real ? ['--persist-to', '.wrangler/setmore'] : [])),
  start('node_modules/astro/bin/astro.mjs', 'dev', ...options),
];
const stop = () => { for (const p of running) p.kill(); };
for (const p of running) p.on('exit', code => { stop(); process.exitCode ||= code ?? 0; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, stop);
