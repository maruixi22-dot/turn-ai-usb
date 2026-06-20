import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';
import { PROVIDERS } from './lib/providers.mjs';
import { writeHermesKey } from './lib/write-hermes.mjs';
import { writeOpenClawKey } from './lib/write-openclaw.mjs';
import { launchApp } from './lib/launch.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const PORT = 17600;

const HERMES_ENV = join(ROOT, 'apps', 'turn-hermes', 'data', '.env');
const OPENCLAW_JSON = join(ROOT, 'apps', 'turn-openclaw', 'data', '.openclaw', 'openclaw.json');

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? `open "${url}"`
    : process.platform === 'win32' ? `start "" "${url}"`
    : `xdg-open "${url}"`;
  exec(cmd);
}

const server = createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    const html = readFileSync(join(HERE, 'index.html'), 'utf8')
      .replace('/*__PROVIDERS__*/', JSON.stringify(PROVIDERS));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }
  if (req.method === 'GET' && req.url.startsWith('/assets/')) {
    const f = join(HERE, req.url);
    if (existsSync(f)) { res.writeHead(200); return res.end(readFileSync(f)); }
  }
  if (req.method === 'POST' && req.url === '/launch') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const { provider, apiKey, baseUrl, model, mode } = JSON.parse(body);
        if (mode === 'hermes') writeHermesKey(HERMES_ENV, provider, apiKey, baseUrl);
        else writeOpenClawKey(OPENCLAW_JSON, provider, apiKey, baseUrl, model);
        launchApp(mode);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
        setTimeout(() => process.exit(0), 1500);
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
    return;
  }
  res.writeHead(404); res.end('not found');
});

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${PORT}`;
  console.log(`吞玉AI 向导已启动：${url}`);
  openBrowser(url);
});
