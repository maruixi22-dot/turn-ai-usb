# 吞玉AI / Turn · 便携 U 盘 — 设计文档

> 版本：v1.0
> 日期：2026-06-09
> 作者：马瑞唏（产品） + Claude Code（设计）
> 状态：待评审 → 待实现

---

## 1. 产品定义

### 1.1 一句话

插 U 盘 → 双击 → 选模型填 Key → 选 **Turn-Hermes** 或 **Turn-OpenClaw** → 稳定聊天。
Windows / macOS / Linux 三系统通用，拔盘零痕迹，全程「吞玉AI / Turn」品牌。

### 1.2 品牌命名约定

| 名称 | 含义 |
|------|------|
| **吞玉AI** | 中文主品牌 |
| **Turn** | 英文主品牌（吞玉谐音） |
| **Turn-Hermes** | 模式一：聊天工作台（基于 hermes-portable） |
| **Turn-OpenClaw** | 模式二：AI 助手（基于 u-claw / OpenClaw） |

### 1.3 目标用户

完全不懂技术的普通用户。验收以「我妈也能用」为准——插盘、双击、跟着 4 步走、开始聊天。

### 1.4 产品理念

极致简单，专注「把用户领进门并稳定运行」这一个功能并做到极致。
**不做**中央编排、不做服务治理、不做多余配置项。

---

## 2. 核心架构：「一个薄前台 + 两个换脸 App」

### 2.1 设计灵魂：前台退场（Front-desk, not Boss）

前台向导不是常驻的「老板进程」，而是「前台接待」：引导用户填完信息、把用户送到对应
App 门口、调用该 App 自己的启动脚本，然后**前台自身退出**。真正长期运行的是两个
**各自独立、已被验证稳定**的便携 App。

**没有中央编排者，就没有中央故障点。** 这是本设计同时实现「简单」与「稳定」的根本原因，
也是与旧方案 Lobster-AI-OS（PM2 + 5 个常驻服务，又重又脆）的本质区别。

### 2.2 目录结构

```
吞玉AI U盘/  (U 盘根目录)
├─ 启动吞玉AI.command        (macOS 双击)        ┐
├─ 启动吞玉AI.bat            (Windows 双击)      ├─ 三个「门铃」，各自调用同一前台
├─ 启动吞玉AI.sh             (Linux 终端执行)    ┘
│
├─ launcher/                 ← 唯一的新代码（极薄前台向导）
│   ├─ index.html            · 向导界面：选模型 → 填 Key → 选模式
│   ├─ launcher.mjs          · 写配置 + 调 App 启动脚本 + 自我退出
│   ├─ remember.json         · （可选）记住上次选择，二次启动一键直达
│   └─ assets/               · 吞玉AI logo、各模型图标
│
├─ apps/
│   ├─ turn-hermes/          ← 原 hermes-portable（换脸后）
│   └─ turn-openclaw/        ← 原 u-claw/portable（换脸后）
│
└─ data/                     ← 全部用户数据隔离在此，拔盘零痕迹
    ├─ hermes/
    └─ openclaw/
```

### 2.3 前台向导职责（全部，仅此 4 件）

1. 让用户**选模型 + 填 API Key**
2. 把 Key **写进**用户所选 App 的配置文件
3. 让用户**选 Turn-Hermes 还是 Turn-OpenClaw**
4. **调用**该 App 自己的启动脚本，然后**前台退出**

---

## 3. 用户操作流程

```
①双击「启动吞玉AI」
        ↓ 自动识别系统(Win/Mac/Linux)与芯片，弹出向导
②【选模型】DeepSeek · Claude · GPT · 智谱 · 通义 …（带 logo 图标）
        ↓
③【填 Key】[____________]（本地保存，永不上传）
        ↓
④【选模式】 Turn-Hermes（聊天工作台） | Turn-OpenClaw（AI 助手）
        ↓ 前台把 Key 写进所选 App 配置 → 调其启动脚本 → 前台退出
   稳定运行（浏览器自动打开对应界面）
```

二次启动（可选）：读取 `remember.json`，记住上次模型/模式，一键直达，跳过前 3 步。

---

## 4. 品牌改造策略：「换脸不换骨」

### 4.1 原则

品牌标识分两类，**绝不可一刀切全替换**：

| 类别 | 处理 | 内容 | 原因 |
|------|------|------|------|
| 给人看的「脸」 | **改** | 启动脚本 banner、HTML 界面标题/欢迎语、logo 与 favicon、README、窗口标题、配置面板标题 | 让用户每一处都看到吞玉AI/Turn |
| 给机器用的「骨」 | **不改** | 命令名 `hermes`、配置路径 `.hermes`/`.openclaw`、环境变量 `HERMES_HOME`/`OPENCLAW_HOME`、设备指纹与「虾盘云」apiKey 绑定逻辑、venv/python/node 运行时目录 | 动了 App 直接启动崩溃 |

**效果：视觉 100% 吞玉AI/Turn，技术管线 0 改动，稳定性 100% 保留。**

### 4.2 改造规模（已扫描确认）

- **Turn-Hermes 侧**：28 个文件含 "Hermes" 字样 + 6 个 logo SVG。
- **Turn-OpenClaw 侧**：portable/ 下 32 个文件含 "U-Claw/虾盘/OpenClaw" 字样。

### 4.3 换脸清单（实现时逐文件处理）

**Turn-Hermes：**
- `Hermes.command` / `Hermes.bat` / `Hermes.sh` / `Hermes-WSL.bat` 的标题 banner
- `favicon.svg`、`docs/favicon.svg`、`tools/logo/final_logo_*.svg` → 吞玉AI logo
- `HermesPortable使用说明.html`、`README.txt`、`README.md`
- 配置面板（:17520）页面标题
- ⚠️ `lib/config_server.py`、`lib/fix_shims.py` 等仅改**界面字符串**，不动逻辑/路径/变量名

**Turn-OpenClaw：**
- `Mac-Start.command`、`Mac-Menu.command`、`Mac-Install.command`、`Mac-Diagnose.command`
  及对应 `Windows-*.bat` 的 `🦞 U-Claw` banner
- `Welcome.html`、`Config.html`、`U-Claw.html`、`SkillHub.html` 标题与 logo
- 「虾盘」文案、`README.md`
- ⚠️ `lib/bootstrap-xiapan.mjs`、`lib/fingerprint.mjs`、`lib/xiapan-client.mjs`、
  `config-server/server.js` 仅改**界面字符串**，不动指纹绑定与云端逻辑

---

## 5. Key 写入机制（技术核心）

两个 App 共享黄金模式：**配置是文件、启动是脚本、数据在 `data/`**，故前台极简。

### 5.1 Turn-OpenClaw（机制已验证 ✅）

- 写入目标：`data/openclaw/.openclaw/openclaw.json`
- 已确认格式：`{ "gateway": { "mode": "local", "auth": { "token": "..." } }, ... }`
  （providers / apiKey 字段在实现阶段读 `config-server/server.js` 补全确切结构）
- 启动：调用 `Mac-Start.command` / `Windows-Start.bat`，经
  `OPENCLAW_CONFIG_PATH` 环境变量指向该文件。

### 5.2 Turn-Hermes（机制已验证 ✅）

> 已读 `lib/config_server.py` 源码确认，原标注的「格式未知」风险已消除。

- **Key 实际存储位置**：Hermes 的 **`.env` 文件**（非 JSON、非 YAML）。
  `config_server.py:parse_env()` 逐行读取 `KEY="value"` 格式，自动去除引号。
- **配置文件分工**：
  - `.env` → 存各 provider 的 API Key（每行一个 `*_API_KEY`）
  - `config.yaml`（`DATA_DIR/config.yaml`）→ 存模型/界面等非密配置
- **前台写 Key 的确切动作**：向 Hermes 的 `.env` 追加一行
  `<PROVIDER>_API_KEY=用户的key`。例如 DeepSeek → `DEEPSEEK_API_KEY=sk-xxx`。
  这比写 JSON/YAML 更简单，无需解析、直接追加。
- **provider → env key 映射**（源码确认）：
  | 用户选的模型 | 写入的 env 行 |
  |---|---|
  | DeepSeek | `DEEPSEEK_API_KEY=...` |
  | Claude | `ANTHROPIC_API_KEY=...` |
  | OpenAI GPT | `OPENAI_API_KEY=...` |
  | 智谱 GLM | `ZHIPU_API_KEY=...` |
  | 通义/DashScope | `DASHSCOPE_API_KEY=...` |
  | Kimi | `KIMI_API_KEY=...` |
  | 豆包 | `DOUBAO_API_KEY=...` |
  | **自定义/中转站** | `CUSTOM_API_KEY=...` + `CUSTOM_BASE_URL=...` |
### 5.3 两类 Key 必须严格区分（实现警示）

系统中并存两个完全不同的「Key」概念，实现时绝不可混淆：

| Key 类型 | 归属 | 处理方式 |
|---------|------|---------|
| **用户的模型 API Key** | 用户自己的（DeepSeek/Claude…） | 前台第 3 步收集，写入对应 App 配置 |
| **App 自带的云端绑定凭证** | OpenClaw「虾盘云」设备指纹 apiKey | 属「不改的骨」，前台**绝不触碰** |

OpenClaw 的 `bootstrap-xiapan.mjs` 会做设备指纹绑定并注入虾盘云 apiKey——
这是 App 内部机制，与用户填的模型 Key 是两回事。前台只管写用户的模型 Key。

---

## 6. 跨平台与零痕迹（已验证可行）

### 6.1 三平台

两个 App 启动脚本已内置平台识别：
- `uname -s` → Darwin / Linux；`uname -m` → arm64 / x86_64
- 覆盖 macOS-arm64、macOS-x64、Linux-x64、Linux-arm64、Windows-x64
- **自带 venv/python/node 运行时，不依赖用户电脑安装任何环境**
- 前台向导用 HTML，天然三平台

### 6.2 零痕迹

- 两个 App 均已用「HOME 劫持沙箱」把数据锁进便携目录 `data/`
- 主机的 `~/.hermes`、`~/.openclaw` 绝不读写
- 拔 U 盘 = 干净离开，无残留

### 6.3 防呆

- CPU 架构不匹配 → 明确报错 + 可操作修复指引（Hermes 脚本已内置）
- macOS quarantine 安全锁 → 启动时自动去除（OpenClaw 脚本已内置）

---

## 7. 实现阶段与工作量

| 阶段 | 任务 | 预估 |
|------|------|------|
| 0 | 补全 OpenClaw 的 providers/apiKey 完整字段（读 `config-server/server.js`）；Hermes 侧已验证完毕 | 0.5 天 |
| 1 | 前台向导（HTML 界面 + launcher.mjs：写配置/调脚本/退场） | 1.5 天 |
| 2 | Turn-Hermes 换脸（banner / HTML / logo / README） | 1 天 |
| 3 | Turn-OpenClaw 换脸 | 1 天 |
| 4 | 三平台门铃脚本 + 整盘组装 | 0.5 天 |
| 5 | 真 U 盘 × 三系统实测 + 零痕迹验证 | 1 天 |
| | **合计** | **约 5.5 天** |

> 二次启动的 Key 记忆策略：`remember.json` 仅记「模型 + 模式」选择，**不存 Key**
> （Key 已写进各 App 自己的配置，App 自身会记住）。二次启动直接复用 App 内已存的 Key。

---

## 8. 验收标准

1. 三个系统各插一次 U 盘，双击 → 4 步 → 聊天，全程顺畅
2. 用户视野内 0 处「Hermes / 虾盘 / OpenClaw」原品牌，100% 吞玉AI/Turn
3. 两个模式都能稳定对话
4. 拔 U 盘后，主机不留任何吞玉AI痕迹
5. 换电脑（不同芯片）能用，或给出可操作提示

---

## 9. 已识别风险

| 风险 | 应对 |
|------|------|
| Hermes 配置写入格式未知 | 阶段 0 先验证；兜底为保留 :17520 面板 |
| U 盘体积偏大（两套运行时并存） | 建议 16GB+ U 盘；文档注明 |
| 品牌改漏露馅 | 扫描清单逐一核对 + 阶段 5 全流程肉眼验收兜底 |
| 不同芯片间复制运行时 | 依赖 App 已内置的架构检测报错机制 |

---

## 10. 复用资产清单（不从零造）

| 资产 | 来源 | 用途 |
|------|------|------|
| hermes-portable v0.15.0 | `~/Desktop/hermes-portable` | → Turn-Hermes |
| u-claw / OpenClaw 2026.4.29 | `~/Desktop/u-claw/portable` | → Turn-OpenClaw |
| hermes-workspace | `~/Desktop/hermes-workspace` | Hermes 源码参考（验证配置格式时备查） |
| 旧 Lobster 引导界面思路 | `~/Desktop/Lobster-AI-OS/launcher` | 前台向导 UI 参考（仅参考，不照搬其重架构） |

---

> 本文档为「设计」，描述「做什么、为什么」。
> 「具体怎么做、分几步、每步改哪个文件」由后续实现计划（implementation plan）展开。
