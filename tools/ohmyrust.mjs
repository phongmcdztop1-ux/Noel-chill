// OpenCode may start before the user's Cargo bin directory is on PATH.
import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';
import { spawn } from 'node:child_process';

const bin = join(process.env.CARGO_HOME || join(homedir(), '.cargo'), 'bin');
process.env.PATH = [bin, process.env.PATH].join(delimiter);
const child = spawn('ohmyrust', process.argv.slice(2), {
  cwd: new URL('../', import.meta.url), stdio: 'inherit', windowsHide: true,
});
child.on('error', error => { console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code ?? 1; });
