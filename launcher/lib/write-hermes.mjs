import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { getProvider } from './providers.mjs';

function upsertLine(content, key, value) {
  const lines = content ? content.split('\n') : [];
  const re = new RegExp('^' + key + '=');
  const idx = lines.findIndex((l) => re.test(l.trim()));
  const newLine = `${key}=${value}`;
  if (idx >= 0) lines[idx] = newLine;
  else lines.push(newLine);
  return lines.filter((l) => l !== '').join('\n') + '\n';
}

export function writeHermesKey(envPath, providerId, apiKey, baseUrl) {
  const p = getProvider(providerId);
  if (!p) throw new Error(`unknown provider: ${providerId}`);
  mkdirSync(dirname(envPath), { recursive: true });
  let content = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
  content = upsertLine(content, p.hermesEnvKey, apiKey);
  if (p.allowCustomBaseUrl && baseUrl) {
    content = upsertLine(content, 'CUSTOM_BASE_URL', baseUrl);
  }
  writeFileSync(envPath, content, 'utf8');
}
