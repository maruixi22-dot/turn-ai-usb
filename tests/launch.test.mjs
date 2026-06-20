import { test } from 'node:test';
import assert from 'node:assert';
import { resolveStartScript } from '../launcher/lib/launch.mjs';

test('hermes在mac返回Hermes.command', () => {
  assert.match(resolveStartScript('hermes', 'darwin'), /turn-hermes\/Hermes\.command$/);
});

test('openclaw在win返回Windows-Start.bat', () => {
  assert.match(resolveStartScript('openclaw', 'win32'), /turn-openclaw\/Windows-Start\.bat$/);
});

test('openclaw在linux返回Linux-Start.sh', () => {
  assert.match(resolveStartScript('openclaw', 'linux'), /turn-openclaw\/Linux-Start\.sh$/);
});

test('未知模式抛错', () => {
  assert.throws(() => resolveStartScript('xxx', 'darwin'), /unknown mode/i);
});
