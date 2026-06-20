import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const SCRIPTS = {
  hermes:   { darwin: 'Hermes.command',     linux: 'Hermes.sh',         win32: 'Hermes.bat' },
  openclaw: { darwin: 'Mac-Start.command',  linux: 'Linux-Start.sh',    win32: 'Windows-Start.bat' },
};
const APPDIR = { hermes: 'turn-hermes', openclaw: 'turn-openclaw' };

export function resolveStartScript(mode, platform = process.platform) {
  const m = SCRIPTS[mode];
  if (!m) throw new Error(`unknown mode: ${mode}`);
  const file = m[platform] || m.linux;
  return join(ROOT, 'apps', APPDIR[mode], file);
}

export function launchApp(mode, platform = process.platform, spawnFn = spawn) {
  const script = resolveStartScript(mode, platform);
  const child = spawnFn(
    platform === 'win32' ? 'cmd' : 'bash',
    platform === 'win32' ? ['/c', script] : [script],
    { detached: true, stdio: 'ignore' },
  );
  child.unref();
  return script;
}
