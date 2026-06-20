import { test } from 'node:test';
import assert from 'node:assert';
import { writeHermesKey } from '../launcher/lib/write-hermes.mjs';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function tmpEnv() {
  const dir = mkdtempSync(join(tmpdir(), 'turn-'));
  return join(dir, '.env');
}

test('新文件写入deepseek key', () => {
  const f = tmpEnv();
  writeHermesKey(f, 'deepseek', 'sk-abc');
  assert.match(readFileSync(f, 'utf8'), /DEEPSEEK_API_KEY=sk-abc/);
});

test('已有同名key被替换而非重复', () => {
  const f = tmpEnv();
  writeFileSync(f, 'DEEPSEEK_API_KEY=old\nOTHER=x\n');
  writeHermesKey(f, 'deepseek', 'sk-new');
  const out = readFileSync(f, 'utf8');
  assert.match(out, /DEEPSEEK_API_KEY=sk-new/);
  assert.doesNotMatch(out, /sk-old|DEEPSEEK_API_KEY=old/);
  assert.match(out, /OTHER=x/, '其他行应保留');
});

test('中转站同时写CUSTOM_BASE_URL', () => {
  const f = tmpEnv();
  writeHermesKey(f, 'custom', 'sk-x', 'https://agi.tontian.com');
  const out = readFileSync(f, 'utf8');
  assert.match(out, /CUSTOM_API_KEY=sk-x/);
  assert.match(out, /CUSTOM_BASE_URL=https:\/\/agi\.tontian\.com/);
});

test('未知provider抛错', () => {
  const f = tmpEnv();
  assert.throws(() => writeHermesKey(f, 'nope', 'k'), /unknown provider/i);
});
