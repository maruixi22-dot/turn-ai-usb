import { test } from 'node:test';
import assert from 'node:assert';
import { writeOpenClawKey } from '../launcher/lib/write-openclaw.mjs';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function tmpJson() {
  const dir = mkdtempSync(join(tmpdir(), 'turn-oc-'));
  return join(dir, 'openclaw.json');
}

test('通用provider写入完整结构（api字段+models数组）', () => {
  const f = tmpJson();
  writeOpenClawKey(f, 'deepseek', 'sk-abc');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  const prov = cfg.models.providers.deepseek;
  assert.equal(prov.apiKey, 'sk-abc');
  assert.equal(prov.baseUrl, 'https://api.deepseek.com/v1');
  assert.equal(prov.api, 'openai-completions', '必须有api字段');
  assert.ok(Array.isArray(prov.models), 'models必须是数组');
  assert.equal(prov.models[0].id, 'deepseek-chat');
  assert.equal(prov.models[0].name, 'deepseek-chat');
});

test('激活靠agents.defaults.model.primary而非models.active', () => {
  const f = tmpJson();
  writeOpenClawKey(f, 'deepseek', 'sk-abc');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(cfg.agents.defaults.model.primary, 'deepseek/deepseek-chat');
  assert.equal(cfg.models.mode, 'merge', 'mode必须merge以与虾盘云共存');
});

test('新文件必须自带gateway.auth（否则启动脚本跳过创建→网关认证崩）', () => {
  const f = tmpJson();
  writeOpenClawKey(f, 'deepseek', 'sk-abc');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  assert.ok(cfg.gateway && cfg.gateway.auth, '必须补全gateway.auth骨架');
  assert.ok(cfg.gateway.auth.token, 'gateway.auth.token必须有值');
  assert.ok(cfg.commands, '必须补全commands骨架');
});

test('智谱走zai特殊路径（env.ZAI_API_KEY）', () => {
  const f = tmpJson();
  writeOpenClawKey(f, 'zhipu', 'sk-glm');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(cfg.env.ZAI_API_KEY, 'sk-glm');
  assert.equal(cfg.agents.defaults.model.primary, 'zai/glm-5');
  assert.ok(!cfg.models || !cfg.models.providers || !cfg.models.providers.zhipu,
    '智谱不应进models.providers');
});

test('不破坏已有gateway.auth（虾盘云凭证）', () => {
  const f = tmpJson();
  writeFileSync(f, JSON.stringify({ gateway: { auth: { token: 'SECRET', mode: 'token' } } }));
  writeOpenClawKey(f, 'deepseek', 'sk-abc');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(cfg.gateway.auth.token, 'SECRET', 'gateway.auth必须原样保留');
});

test('不删除已有uclaw-cloud provider', () => {
  const f = tmpJson();
  writeFileSync(f, JSON.stringify({ models: { mode: 'merge', providers: { 'uclaw-cloud': { apiKey: 'CLOUD' } } } }));
  writeOpenClawKey(f, 'deepseek', 'sk-abc');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(cfg.models.providers['uclaw-cloud'].apiKey, 'CLOUD', 'uclaw-cloud必须保留');
  assert.ok(cfg.models.providers.deepseek, '新provider也应在');
});

test('中转站用传入的baseUrl和model', () => {
  const f = tmpJson();
  writeOpenClawKey(f, 'custom', 'sk-x', 'https://agi.tontian.com', 'claude-opus-4-7');
  const cfg = JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(cfg.models.providers.custom.baseUrl, 'https://agi.tontian.com');
  assert.equal(cfg.models.providers.custom.models[0].id, 'claude-opus-4-7');
  assert.equal(cfg.agents.defaults.model.primary, 'custom/claude-opus-4-7');
});
