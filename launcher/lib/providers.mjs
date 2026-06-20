// 统一provider表。hermesEnvKey来自hermes-portable/lib/config_server.py，
// openclaw字段来自u-claw/portable/Config.html各model-card的data属性 +
// buildOpenClawConfig(Config.html:527)的真实结构。
// ⚠️ 智谱在OpenClaw侧是特殊的内置 zai provider（走env.ZAI_API_KEY，非通用路径）。
export const PROVIDERS = [
  { id: 'deepseek', label: 'DeepSeek', hermesEnvKey: 'DEEPSEEK_API_KEY',
    openclaw: { providerName: 'deepseek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' } },
  { id: 'anthropic', label: 'Claude', hermesEnvKey: 'ANTHROPIC_API_KEY',
    openclaw: { providerName: 'anthropic', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-20250514' } },
  { id: 'openai', label: 'OpenAI GPT', hermesEnvKey: 'OPENAI_API_KEY',
    openclaw: { providerName: 'openai', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' } },
  { id: 'zhipu', label: '智谱 GLM', hermesEnvKey: 'ZHIPU_API_KEY',
    openclaw: { builtin: 'zai', model: 'glm-5' } },
  { id: 'qwen', label: '通义千问', hermesEnvKey: 'DASHSCOPE_API_KEY',
    openclaw: { providerName: 'qwen', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-turbo' } },
  { id: 'kimi', label: 'Kimi', hermesEnvKey: 'KIMI_API_KEY',
    openclaw: { providerName: 'kimi', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-auto' } },
  { id: 'doubao', label: '豆包', hermesEnvKey: 'DOUBAO_API_KEY',
    openclaw: { providerName: 'doubao', baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-1.5-pro-32k' } },
  { id: 'custom', label: '自定义 / 中转站', hermesEnvKey: 'CUSTOM_API_KEY',
    allowCustomBaseUrl: true,
    openclaw: { providerName: 'custom', baseUrl: '', model: '' } },
];

export function getProvider(id) {
  return PROVIDERS.find((p) => p.id === id);
}
