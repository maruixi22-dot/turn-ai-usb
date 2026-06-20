import { test } from 'node:test';
import assert from 'node:assert';
import { PROVIDERS, getProvider } from '../launcher/lib/providers.mjs';

test('每个provider都有基本字段', () => {
  for (const p of PROVIDERS) {
    assert.ok(p.id, 'id缺失');
    assert.ok(p.label, 'label缺失');
    assert.ok(p.hermesEnvKey, `${p.id} 缺 hermesEnvKey`);
    assert.ok(p.openclaw, `${p.id} 缺 openclaw 配置`);
  }
});

test('通用provider有providerName+baseUrl+model', () => {
  const p = getProvider('deepseek');
  assert.equal(p.hermesEnvKey, 'DEEPSEEK_API_KEY');
  assert.equal(p.openclaw.providerName, 'deepseek');
  assert.equal(p.openclaw.baseUrl, 'https://api.deepseek.com/v1');
  assert.equal(p.openclaw.model, 'deepseek-chat');
});

test('智谱走builtin zai特殊路径', () => {
  const p = getProvider('zhipu');
  assert.equal(p.openclaw.builtin, 'zai', '智谱openclaw侧应标记builtin=zai');
  assert.equal(p.openclaw.model, 'glm-5');
});

test('包含中转站custom provider', () => {
  const p = getProvider('custom');
  assert.equal(p.hermesEnvKey, 'CUSTOM_API_KEY');
  assert.ok(p.allowCustomBaseUrl, 'custom应允许自定义baseUrl');
});

test('getProvider 未知id返回undefined', () => {
  assert.equal(getProvider('nope'), undefined);
});
