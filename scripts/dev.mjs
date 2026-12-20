import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { startEditor } from './editor/server.mjs';

const editor = startEditor();
editor.once('listening', () => console.log('Local editor http://127.0.0.1:3001/'));
editor.once('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.warn('Port 3001 is already in use. Check your running article editor before editing.');
});

const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
const site = spawn(
  process.execPath,
  [next, 'dev', '--hostname', '127.0.0.1', ...process.argv.slice(2)],
  { stdio: 'inherit' },
);
site.on('exit', (code) => {
  if (editor.listening) editor.close();
  process.exitCode = code ?? 0;
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => site.kill(signal));
}
