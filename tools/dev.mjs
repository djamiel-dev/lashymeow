// npm run dev: the site and the booking server together. The site passes /api/ on to the server (astro.config.mjs).
// Options go to Astro, for example: npm run dev -- --port 4330. Another port for the server: API_PORT=8790.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });      // the server wants this folder, even before the first build
const port = process.env.API_PORT ?? '8787';
const start = (...args) => spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'inherit'] });
const running = [
  start('node_modules/wrangler/bin/wrangler.js', 'dev', '--port', port, '--show-interactive-dev-session=false'),
  start('node_modules/astro/bin/astro.mjs', 'dev', ...process.argv.slice(2)),
];
const stop = () => { for (const p of running) p.kill(); };
for (const p of running) p.on('exit', code => { stop(); process.exitCode ||= code ?? 0; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, stop);
