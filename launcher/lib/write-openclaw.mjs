// 结构源：u-claw/portable/Config.html:527 buildOpenClawConfig（已核实）
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { getProvider } from './providers.mjs';

function buildModelEntry(modelId) {
  return {
    id: modelId, name: modelId, reasoning: false, input: ['text'],
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: 128000, maxTokens: 8192,
  };
}

// baseConfig 核心字段（源：buildOpenClawConfig 的 baseConfig）。
// ⚠️ 关键：启动脚本 Mac-Start.command 用 `if [ ! -f CONFIG_FILE ]` 判断，
// 前台已先写文件 → 启动脚本会跳过默认配置创建 → gateway.auth 会缺失导致网关认证失败。
// 故 writer 必须自己补全 baseConfig。仅在缺失时补，已有的（虾盘云已绑定的 gateway.auth）保留。
const DEFAULT_BASE = {
  gateway: { mode: 'local', auth: { mode: 'token', token: 'uclaw', scopes: ['operator.admin'] } },
  commands: { native: 'auto', nativeSkills: 'auto', restart: true, ownerDisplay: 'raw' },
};

export function writeOpenClawKey(jsonPath, providerId, apiKey, baseUrl, model) {
  const p = getProvider(providerId);
  if (!p) throw new Error(`unknown provider: ${providerId}`);
  mkdirSync(dirname(jsonPath), { recursive: true });

  // 读已有配置（保留 gateway.auth / uclaw-cloud / 其它一切）
  let cfg = {};
  if (existsSync(jsonPath)) {
    try { cfg = JSON.parse(readFileSync(jsonPath, 'utf8')) || {}; } catch { cfg = {}; }
  }

  // 补全 baseConfig 骨架（仅缺失时补；已有则保留虾盘云已绑定的认证）
  if (!cfg.gateway) cfg.gateway = DEFAULT_BASE.gateway;
  if (!cfg.commands) cfg.commands = DEFAULT_BASE.commands;

  const oc = p.openclaw;

  // 智谱：内置 zai provider，走 env 路径
  if (oc.builtin === 'zai') {
    const mdl = model || oc.model;
    cfg.env = { ...(cfg.env || {}), ZAI_API_KEY: apiKey };
    cfg.agents = cfg.agents || {};
    cfg.agents.defaults = { ...(cfg.agents.defaults || {}), model: { ...(cfg.agents.defaults?.model || {}), primary: `zai/${mdl}` } };
    writeFileSync(jsonPath, JSON.stringify(cfg, null, 2), 'utf8');
    return;
  }

  // 通用 OpenAI-兼容 provider
  const name = oc.providerName;
  const mdl = model || oc.model;
  const url = baseUrl || oc.baseUrl;

  if (!cfg.models) cfg.models = {};
  cfg.models.mode = 'merge';                       // 与虾盘云共存
  if (!cfg.models.providers) cfg.models.providers = {};
  cfg.models.providers[name] = {                   // 只写这一个，不动其它
    baseUrl: url,
    apiKey,
    api: 'openai-completions',
    models: [buildModelEntry(mdl)],
  };
  cfg.agents = cfg.agents || {};
  cfg.agents.defaults = { ...(cfg.agents.defaults || {}), model: { ...(cfg.agents.defaults?.model || {}), primary: `${name}/${mdl}` } };

  writeFileSync(jsonPath, JSON.stringify(cfg, null, 2), 'utf8');
}
