<div align="center">

<img src="assets/logo.svg" width="88" alt="CoT Translator Logo" />

# Antigravity 思考翻译画布 (CoT Translator)

**专为 Google Antigravity 打造的实时多语言思考过程（Chain-of-Thought）翻译画布与零上下文污染内联插件。**

[English](README.md) | 简体中文

[![CI](https://github.com/zjj1280637679-ship-it/antigravity-cot-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/zjj1280637679-ship-it/antigravity-cot-translator/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/zjj1280637679-ship-it/antigravity-cot-translator?display_name=tag&label=Release)](https://github.com/zjj1280637679-ship-it/antigravity-cot-translator/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20npm%20deps-brightgreen.svg)](#开发与离线测试)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.3-339933?logo=node.js&logoColor=white)](#30-秒快速上手)
[![Languages](https://img.shields.io/badge/Languages-12%20语种联锁%20%2B%20BCP--47-c96442.svg)](#12-语种双轨联锁与-editorial-atelier-阅读体验)
[![Google Antigravity Plugin](https://img.shields.io/badge/Google%20Antigravity-Plugin%20%2B%20Sidecar-4285F4.svg)](#四条可自由叠加的输出路径)

<br />

<img src="assets/banner.png" alt="Antigravity CoT Translator — 同一条思维链，每一种母语" width="100%" />

</div>

### 实机界面一览

<div align="center">
  <img src="assets/screenshots/hero-warm-parchment.png" alt="Warm Parchment 暖纸编辑室双语思考翻译画布" width="96%" /><br />
  <sub><strong>Warm Parchment 暖纸编辑室</strong> — 行间双语思考画布、共享代码块与陶土强调框</sub>
</div>

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/dark-atelier-dual.png" alt="Dark Atelier 双引擎对比" width="100%" /><br />
      <sub><strong>Dark Atelier · 双引擎对照</strong>（Bing vs Google 逐段对齐 + 共享代码锚点）</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/narrow-aux-pane.png" alt="380px 窄侧栏 Aux-Pane" width="100%" /><br />
      <sub><strong>380px 窄侧栏 Aux-Pane</strong>（42px 悬浮单行顶栏、纵向推理时间轴、零水平溢出）</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/cmdk-and-settings.png" alt="Ctrl+K 命令面板与设置抽屉" width="100%" /><br />
      <sub><strong>毛玻璃 <code>Ctrl+K</code> 命令面板与设置抽屉</strong>（语言、主题、版式与翻译源一键掌控）</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/multilang-lockstep-ja.png" alt="12 语种原生联锁（日语示例）" width="100%" /><br />
      <sub><strong>12 语种原生 UI 联锁</strong>（顶栏、卡片、底栏翻译源标签与 Hook 标题全量本地化）</sub>
    </td>
  </tr>
</table>

---

## 为什么选择 CoT Translator？

深度推理模型在行动前会产生大量英文或外语思考链（Chain-of-Thought），但在高频工具调用循环中逐行阅读外语推理极具心智摩擦：

- **零阻塞异步伴随阅读**：作为 Antigravity 原生 **Aux-Pane Sidecar** 运行，增量读取 `transcript_full.jsonl` 并在后台异步翻译，绝不拖慢 Agent 循环。
- **零上下文污染（Zero Context Pollution）**：可选的主对话内联 Hook 通过 `metadata.user_markdown` 渲染并将 `systemMessage` 严格置空（`""`）——**用户清晰可见，模型完全不可见，零额外 Token 消耗**。
- **12 语种原生联锁 + 自定义 BCP-47**：全面覆盖 12 种界面与翻译目标语言（内置简繁中文互异检测、原生**阿拉伯语 RTL** 正文与 LTR 代码隔离），并支持任意自定义 BCP-47 标签。
- **开箱即用、零 npm 依赖**：内置免密 **Bing (Edge)** 与 **Google** 翻译源，同时支持 BYOK **DeepSeek** 与 **OpenAI 兼容接口**（Ollama / 千问 / OpenRouter / vLLM），共享本地磁盘缓存，无需 `npm install`。

---

## 30 秒快速上手

> **环境要求**：[Google Antigravity](https://antigravity.google/) 与 **Node.js `>= 20.3`**（运行完整离线测试套件建议 Node `22+`）。

### 方式一 · 一行命令安装（推荐）

**Windows（PowerShell）：**
```powershell
irm https://raw.githubusercontent.com/zjj1280637679-ship-it/antigravity-cot-translator/main/scripts/install.ps1 | iex
```

**macOS / Linux（Bash）：**
```bash
curl -fsSL https://raw.githubusercontent.com/zjj1280637679-ship-it/antigravity-cot-translator/main/scripts/install.sh | bash
```

### 方式二 · 手动 `git clone`

```bash
# macOS / Linux
git clone https://github.com/zjj1280637679-ship-it/antigravity-cot-translator.git ~/.gemini/config/plugins/cot-translator

# Windows (PowerShell)
git clone https://github.com/zjj1280637679-ship-it/antigravity-cot-translator.git "$env:USERPROFILE\.gemini\config\plugins\cot-translator"
```

### 启用与打开

1. 在 Google Antigravity 中打开 **Customizations → Plugins**，启用 **CoT Translator**（`cot-translator`）。
2. 在任意对话中输入 `/cot-translator`（或在侧边栏 `+` 菜单选择 **思考翻译画布**）即可呼出实时翻译画布。
3. 可在顶栏、按 `Ctrl+K` / `⌘K` 打开命令面板、或点击右上角设置图标随时调整目标语言、界面语言、主题与多路径叠加组合。

### 卸载

```powershell
# Windows（PowerShell）—— 无损保留您的 plugin_data 配置与缓存
& "$env:USERPROFILE\.gemini\config\plugins\cot-translator\scripts\install.ps1" -Uninstall
```

```bash
# macOS / Linux —— 无损保留您的 plugin_data 配置与缓存
bash ~/.gemini/config/plugins/cot-translator/scripts/install.sh --uninstall
```

---

## 四条可自由叠加的输出路径

遵循**人类主权（消极自由）**默认契约：安装后默认仅开启非侵入的侧边栏画布，其余三条路径均默认关闭，可按需在设置面板自由叠加组合。

```mermaid
flowchart LR
  T["Antigravity 会话日志<br/>transcript_full.jsonl"] --> C["共享持久化磁盘缓存<br/>16 分桶 SHA-256"]
  C --> E["多引擎调度层<br/>Bing · Google · DeepSeek · OpenAI 兼容"]
  E --> P1["路径 1 · 侧边栏翻译画布<br/>（默认开启 · 异步零阻塞）"]
  E --> P2["路径 2 · 主对话单步内联 Hook<br/>（默认关闭 · systemMessage=''）"]
  E --> P3["路径 3 · 回合结束汇总 Hook<br/>（默认关闭 · 自动去重）"]
  E --> P4["路径 4 · 本地双语 Markdown 归档<br/>（默认关闭 · 12 语种标题）"]
```

| 输出路径 | 实现机制 | 默认状态 | 模型上下文影响 | 核心特性 |
|---|---|---|---|---|
| **路径 1 · 侧边栏翻译画布** | Aux-Pane Sidecar（`sidecars/canvas/`） | **开启** | 零影响 | 实时异步翻译队列、双语并排、双引擎对照、搜索 `<mark>` 高亮、`Ctrl+K`、防抢滚锁 |
| **路径 2 · 主对话单步内联** | `PostInvocation` Hook（`hooks/hook.mjs`） | 关闭 | **零污染**（`systemMessage: ""`） | 在主对话区直接追加引用/双语/精简译文卡片；支持超时保护与跳过工具步 |
| **路径 3 · 回合结束汇总** | `PostInvocation` 终态触发 | 关闭 | **零污染**（`systemMessage: ""`） | 工具调用循环期间零等待，回复结束时汇总本回合思考，与路径 2 自动去重 |
| **路径 4 · 本地双语 MD 归档** | 本地导出器（`lib/exporter.mjs`） | 关闭 | 零影响 | 自动将原文与译文同步归档为 `.md` 文件（默认 `${PLUGIN_DATA}/exports/`，可自定义目录） |

---

## 翻译引擎与多源调度策略

四类翻译引擎共享同一份 16 分桶持久化本地磁盘缓存（`${PLUGIN_DATA}/cache/`，原子写 + 跨进程目录锁），侧边栏与 Hook 绝不重复请求同一段思考。

| 翻译源 | 是否需要 API Key | 适用场景 | 特色能力 |
|---|---|---|---|
| **Bing (Edge 免密)** *（默认）* | **无需 Key** | 零配置开箱即用 | 自动规范映射 `zh-Hans` / `zh-Hant`，响应轻快 |
| **Google (免密)** | **无需 Key** | 稳定免密回退与双源对比 | 自动映射 `zh-CN` / `zh-TW`，语种覆盖面广 |
| **DeepSeek API** | 需要（面板配置或 `DEEPSEEK_API_KEY`） | 深度技术推理与术语保真 | 支持 `literal` / `fluent` / `concise` 翻译风格、`glossaryTerms` 术语表与自定义 Prompt |
| **OpenAI 兼容接口** | 可选（本地 Ollama / vLLM 免 Key） | 本地隐私模型、千问、OpenRouter、Gemini 端点 | 自定义显示名称、Base URL、Model、风格与术语表注入 |

### 三种多源调度模式
- **多源自动故障回退链 *（默认）***：按自定义优先级依次尝试，自动跳过未配置 Key 的 LLM 引擎。
- **严格单引擎模式**：仅调用主引擎，绝不将思考文本外发给其他服务。
- **画布双源同步对照**：在侧边栏以逐段对齐方式并排比较主/副引擎译文，并对主副源完全一致的代码块自动跨栏去重。

---

## 12 语种双轨联锁与 Editorial Atelier 阅读体验

### 12 语种全量矩阵（+ 自定义 BCP-47）
界面文案（`uiLanguage: 'auto'` 自动随目标翻译语言同步联锁，亦可独立锁定）、主对话 Hook 标题与 Markdown 导出归档全面覆盖 **12 种语言**；多脚本同语种检测会先剥离代码块/行内代码/URL/文件路径，精确区分简/繁体中文，并保证英文思考在翻译为法/德/西/葡/越语时绝不被误跳过。

| 语言代码 | 语言名称 | UI 区域代码 | 文字系统与方向 |
|---|---|---|---|
| `zh-Hans` | 简体中文 | `zh-CN` | 简体汉字 · LTR |
| `zh-Hant` | 繁體中文 | `zh-TW` | 繁体汉字 · LTR |
| `en` | English | `en` | 拉丁字母 · LTR |
| `ja` | 日本語 | `ja` | 假名 / 汉字 · LTR |
| `ko` | 한국어 | `ko` | 谚文 · LTR |
| `fr` | Français | `fr` | 拉丁字母 · LTR |
| `de` | Deutsch | `de` | 拉丁字母 · LTR |
| `es` | Español | `es` | 拉丁字母 · LTR |
| `ru` | Русский | `ru` | 西里尔字母 · LTR |
| `pt` | Português | `pt` | 拉丁字母 · LTR |
| `vi` | Tiếng Việt | `vi` | 拉丁变音符 · LTR |
| `ar` | العربية（阿拉伯语） | `ar` | **阿拉伯文 · 原生 RTL（`dir="auto"`）+ 代码块 LTR 隔离** |

*需要其他语种（如 `it`、`nl`、`th`、`id`）？可在设置抽屉自由输入自定义 BCP-47 标签。*

### Editorial Atelier 美学与阅读人体工学
- **四套主题家族**：**Warm Parchment**（`sepia` 暖羊皮纸 `#f5f4ed` + `#c96442` 陶土点缀）、**Light Paper**（`light` 晨雾纸感）、**Dark Atelier**（`dark` 温润深空 `#1b1a18`）与 **跟随系统**（`auto`）。
- **黄金阅读行宽与 Zen 专注模式**：单列正文自动居中约束在 `740px`（并排双语或双源对照自动扩宽至 `1120px`），支持 `compact` / `comfortable` / `relaxed` 三档字号与零抖动 `0fr → 1fr` 步骤折叠手风琴。
- **Smart Scroll-Lock（智能防抢滚锁）**：上滚回看历史步骤时自动暂停滚底，绝不强拽视线；新思考抵达时浮现底部「↓ N 条新思考 · 回到最新」胶囊。

### 键盘快捷键 *（焦点在输入框外生效）*

| 快捷键 | 功能 |
|---|---|
| `Ctrl+K` / `⌘K` | 打开毛玻璃模糊搜索命令面板 |
| `/` | 展开并聚焦搜索/筛选抽屉（支持正文 `<mark>` 高亮） |
| `1` / `2` / `3` | 切换全局视图（译文 / 双语 / 原文） |
| `j` / `k` | 上 / 下一张思考卡片导航 |
| `z` | 切换 Zen 沉浸专注阅读模式 |
| `?` | 显示 / 隐藏快捷键提示浮窗 |
| `Esc` | 关闭命令面板 / 设置抽屉，或清空当前搜索 |

---

## 隐私边界、安全性与零上下文污染

- **零上下文污染**：主聊天流内联注入的 `systemMessage` 严格为空字符串，思考译文永不进入模型上下文。
- **本地密钥安全**：面板保存的 API Key 以 `0600` 权限落盘，返回浏览器前自动脱敏为 `••••` 掩码；点击「恢复默认偏好」（`POST /api/settings/reset`）默认**无损保留已保存的 API Key**。
- **Escape-First XSS 防护**：零依赖 Markdown 与 `<mark>` 搜索高亮渲染器严格先做 HTML 实体转义再解析语法，仅允许 `http://` 与 `https://` 链接协议。
- **透明网络流向**：思考原文仅发往您明确启用的翻译引擎（若指向本地 Ollama / vLLM 则全程零外网流量）。详见 [SECURITY.md](SECURITY.md)。

---

## 开发与离线测试

无需 `npm install`，原生 Node.js ESM 直接运行：

```bash
# 校验全部 .mjs / .js 语法
npm run lint:syntax

# 运行 100% 确定性离线测试套件（本地 Mock Bing/Google + Sidecar HTTP + XSS 安全审计）
npm run test:offline

# 运行包含实时 Bing/Google 连通性与故障回退链的完整集成测试
npm test
```

### 架构与设计文档
- 使用性优化本体（5 大类 × 16 个可验证优化对象）：[docs/USABILITY_OPTIMIZATION_PLAN.md](docs/USABILITY_OPTIMIZATION_PLAN.md) 与 [specs/usability-targets.json](specs/usability-targets.json)
- 8 大同类高水准 UI 布局标杆研究与演进蓝图：[docs/UI_LAYOUT_BENCHMARK_STUDY.md](docs/UI_LAYOUT_BENCHMARK_STUDY.md) 与 [specs/ui-layout-patterns.json](specs/ui-layout-patterns.json)
- 版本变更记录：[CHANGELOG.md](CHANGELOG.md)
- 参与贡献指南：[CONTRIBUTING.md](CONTRIBUTING.md)

---

## 开源协议

基于 [MIT License](LICENSE) 开源 © 2026 [zjj1280637679-ship-it](https://github.com/zjj1280637679-ship-it)。
