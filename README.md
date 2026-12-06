<div align="center">

<img src="assets/logo.svg" width="88" alt="CoT Translator Logo" />

# Antigravity CoT Translator

**Real-time, multi-language Chain-of-Thought translation canvas & zero-context-pollution inline hooks for Google Antigravity.**

English | [简体中文](README.zh-CN.md)

[![CI](https://github.com/zjj1280637679-ship-it/antigravity-cot-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/zjj1280637679-ship-it/antigravity-cot-translator/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/zjj1280637679-ship-it/antigravity-cot-translator?display_name=tag&label=Release)](https://github.com/zjj1280637679-ship-it/antigravity-cot-translator/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20npm%20deps-brightgreen.svg)](#development--offline-testing)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.3-339933?logo=node.js&logoColor=white)](#30-second-quick-start)
[![Languages](https://img.shields.io/badge/Languages-12%20Lockstep%20%2B%20BCP--47-c96442.svg)](#12-language-lockstep--editorial-atelier-ergonomics)
[![Google Antigravity Plugin](https://img.shields.io/badge/Google%20Antigravity-Plugin%20%2B%20Sidecar-4285F4.svg)](#4-stackable-output-paths)

<br />

<img src="assets/banner.png" alt="Antigravity CoT Translator — One chain of thought, every native language" width="100%" />

</div>

### Live Interface Showcase

<div align="center">
  <img src="assets/screenshots/hero-warm-parchment.png" alt="Warm Parchment Editorial Atelier bilingual CoT translation canvas" width="96%" /><br />
  <sub><strong>Warm Parchment Editorial Atelier</strong> — interlinear bilingual CoT canvas with shared code blocks and terracotta callouts</sub>
</div>

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/dark-atelier-dual.png" alt="Dark Atelier dual-engine compare" width="100%" /><br />
      <sub><strong>Dark Atelier · Dual-Engine Compare</strong> (Bing vs Google segment-aligned diff + shared code anchor)</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/narrow-aux-pane.png" alt="380px Narrow Aux-Pane" width="100%" /><br />
      <sub><strong>380px Narrow Aux-Pane</strong> (42px floating topbar, vertical reasoning rail, zero overflow)</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/cmdk-and-settings.png" alt="Command Palette and Settings" width="100%" /><br />
      <sub><strong>Frosted <code>Ctrl+K</code> Command Palette &amp; Settings</strong> (instant language, theme, layout &amp; engine control)</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/multilang-lockstep-ja.png" alt="12-Language UI Lockstep (Japanese)" width="100%" /><br />
      <sub><strong>12-Language UI Lockstep</strong> (full native localization across header, cards, footer &amp; hooks)</sub>
    </td>
  </tr>
</table>

---

## Why CoT Translator?

Modern reasoning models think deeply before acting, yet reading long multi-step English or foreign-language Chain-of-Thought traces inside a fast-moving agent loop creates friction:

- **Zero-Blocking, Non-Intrusive Reading**: Runs as a native Antigravity **Aux-Pane Sidecar** reading `transcript_full.jsonl` incrementally in the background. Never slows down tool loops or interrupts streaming responses.
- **Zero Context Pollution**: Optional main-chat inline hooks inject `metadata.user_markdown` with an empty `systemMessage: ""` — **100% visible to you, 100% invisible to the model**.
- **12-Language Lockstep + Custom BCP-47**: Full UI localization and translation presets across 12 languages (including Simplified vs Traditional Chinese distinction and native **Arabic RTL** prose + LTR code isolation), plus custom BCP-47 language tags.
- **Works Out of the Box, Zero npm Dependencies**: Ships with keyless **Bing (Edge)** and **Google** providers plus BYOK **DeepSeek** and **OpenAI-compatible** (Ollama / Qwen / OpenRouter / vLLM) endpoints, backed by a shared local disk cache and zero external npm packages.

---

## 30-Second Quick Start

> **Prerequisites**: [Google Antigravity](https://antigravity.google/) and **Node.js `>= 20.3`** (Node `22+` recommended for running the test suite).

### Option 1 · One-Command Install (Recommended)

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/zjj1280637679-ship-it/antigravity-cot-translator/main/scripts/install.ps1 | iex
```

**macOS / Linux (Bash):**
```bash
curl -fsSL https://raw.githubusercontent.com/zjj1280637679-ship-it/antigravity-cot-translator/main/scripts/install.sh | bash
```

### Option 2 · Manual Git Clone

```bash
# macOS / Linux
git clone https://github.com/zjj1280637679-ship-it/antigravity-cot-translator.git ~/.gemini/config/plugins/cot-translator

# Windows (PowerShell)
git clone https://github.com/zjj1280637679-ship-it/antigravity-cot-translator.git "$env:USERPROFILE\.gemini\config\plugins\cot-translator"
```

### Activate & Launch

1. Open Google Antigravity → **Customizations → Plugins** and enable **CoT Translator** (`cot-translator`).
2. Type `/cot-translator` in any chat (or select **CoT Translator** from the sidebar `+` menu) to open the live Aux-Pane canvas.
3. Switch target language, UI language, theme, or stackable output paths directly from the topbar, `Ctrl+K` / `⌘K` Command Palette, or Settings drawer.

### Uninstall

```powershell
# Windows (PowerShell) — preserves your plugin_data settings & cache
& "$env:USERPROFILE\.gemini\config\plugins\cot-translator\scripts\install.ps1" -Uninstall
```

```bash
# macOS / Linux — preserves your plugin_data settings & cache
bash ~/.gemini/config/plugins/cot-translator/scripts/install.sh --uninstall
```

---

## 4 Stackable Output Paths

Following a **Human Sovereignty (Negative Liberty)** default contract, only the non-intrusive Aux-Pane canvas is enabled out of the box. Every other path can be independently stacked or toggled in Settings at any time.

```mermaid
flowchart LR
  T["Antigravity Transcript<br/>transcript_full.jsonl"] --> C["Shared Disk Cache<br/>16-bucket SHA-256"]
  C --> E["Multi-Provider Engine<br/>Bing · Google · DeepSeek · OpenAI-Compat"]
  E --> P1["Path 1 · Aux-Pane Canvas<br/>(Default ON · Async)"]
  E --> P2["Path 2 · Per-Step Inline Hook<br/>(Default OFF · systemMessage='')"]
  E --> P3["Path 3 · Turn-End Summary Hook<br/>(Default OFF · Auto-Dedupe)"]
  E --> P4["Path 4 · Local Markdown Archive<br/>(Default OFF · 12-Locale Headers)"]
```

| Path | Mechanism | Default | Model Context Impact | Highlights |
|---|---|---|---|---|
| **Path 1 · Sidebar Canvas** | Aux-Pane Sidecar (`sidecars/canvas/`) | **Enabled** | Zero | Live async queue, bilingual split, dual-engine compare, search `<mark>`, `Ctrl+K`, Smart Scroll-Lock |
| **Path 2 · Per-Step Inline** | `PostInvocation` Hook (`hooks/hook.mjs`) | Disabled | **Zero** (`systemMessage: ""`) | Renders quote / bilingual / compact cards directly in chat; configurable timeout & skip-tool-steps |
| **Path 3 · Turn-End Summary** | `PostInvocation` Final Step Hook | Disabled | **Zero** (`systemMessage: ""`) | Zero blocking during tool loops; rolls up full turn reasoning once at completion with Path 2 deduplication |
| **Path 4 · Markdown Archive** | Local Exporter (`lib/exporter.mjs`) | Disabled | Zero | Continuously writes clean bilingual `.md` logs (default `${PLUGIN_DATA}/exports/`, custom dir supported) |

---

## Translation Engines & Multi-Source Strategy

All 4 providers share a durable 16-bucket local disk cache (`${PLUGIN_DATA}/cache/`) with cross-process locking so the sidecar canvas and lifecycle hooks never pay twice for the same reasoning block.

| Provider | API Key Required? | Best For | Special Capabilities |
|---|---|---|---|
| **Bing (Edge)** *(Default)* | **No (Keyless)** | Instant zero-setup daily translation | Automatic `zh-Hans` / `zh-Hant` code mapping, fast low-latency responses |
| **Google (GTX)** | **No (Keyless)** | Reliable keyless fallback & comparison | Automatic `zh-CN` / `zh-TW` mapping, wide language coverage |
| **DeepSeek API** | Yes (Settings or `DEEPSEEK_API_KEY`) | Nuanced technical & algorithmic reasoning | Supports `translationStyle` (`literal` / `fluent` / `concise`), `glossaryTerms`, custom prompt |
| **OpenAI-Compatible** | Optional (Local Ollama/vLLM needs none) | Local private LLMs, Qwen, OpenRouter, Gemini endpoints | Custom label, base URL, model, style & glossary injection |

### 3 Multi-Source Orchestration Modes
- **Fallback Chain *(Default)***: Tries providers in your custom priority order, automatically skipping unconfigured LLM providers.
- **Strict Primary Only**: Sends text strictly to your chosen primary engine — never falls back to any third-party endpoint.
- **Dual-Engine Compare**: Renders Primary vs Secondary translations side-by-side in segment-aligned rows with automatic full-width deduplication of identical fenced code blocks.

---

## 12-Language Lockstep & Editorial Atelier Ergonomics

### Full 12-Language Matrix (+ Custom BCP-47)
UI chrome (`uiLanguage: 'auto'` follows your chosen `targetLanguage`, or can be pinned independently), hook headers, and Markdown exports are localized across all **12 languages**, paired with script-aware `isAlreadyInTargetLanguage` skipping that strips code blocks/URLs/paths first and distinguishes Simplified vs Traditional Chinese without mis-skipping English reasoning for European or Vietnamese targets.

| Code | Language | UI Locale | Script / Direction |
|---|---|---|---|
| `zh-Hans` | 简体中文 (Simplified Chinese) | `zh-CN` | CJK Simplified · LTR |
| `zh-Hant` | 繁體中文 (Traditional Chinese) | `zh-TW` | CJK Traditional · LTR |
| `en` | English | `en` | Latin · LTR |
| `ja` | 日本語 (Japanese) | `ja` | Kana / Kanji · LTR |
| `ko` | 한국어 (Korean) | `ko` | Hangul · LTR |
| `fr` | Français (French) | `fr` | Latin · LTR |
| `de` | Deutsch (German) | `de` | Latin · LTR |
| `es` | Español (Spanish) | `es` | Latin · LTR |
| `ru` | Русский (Russian) | `ru` | Cyrillic · LTR |
| `pt` | Português (Portuguese) | `pt` | Latin · LTR |
| `vi` | Tiếng Việt (Vietnamese) | `vi` | Latin Diacritics · LTR |
| `ar` | العربية (Arabic) | `ar` | **Arabic · Native RTL (`dir="auto"`) + LTR Code Isolation** |

*Need another language (e.g. `it`, `nl`, `th`, `id`)? Choose **Custom BCP-47** in Settings.*

### Editorial Atelier Craft & Reading Ergonomics
- **4 Curated Themes**: **Warm Parchment** (`sepia` — `#f5f4ed` paper & `#c96442` terracotta), **Light Paper** (`light`), **Dark Atelier** (`dark` — `#1b1a18` warm charcoal), and **Auto** (`auto`).
- **Golden Reading Measure & Zen Mode**: Centered `740px` single-column prose (auto-widening to `1120px` for parallel bilingual / dual-engine compare), `3` font scales (`compact` / `comfortable` / `relaxed`), and zero-CLS `0fr → 1fr` step accordions.
- **Smart Scroll-Lock**: Scrolling up to read earlier steps automatically pauses auto-scroll and surfaces a floating `↓ N new steps · Jump to latest` pill — never yanking your viewport.

### Keyboard Shortcuts *(active outside form inputs)*

| Key | Action |
|---|---|
| `Ctrl+K` / `⌘K` | Open frosted-glass Fuzzy Command Palette |
| `/` | Open & focus Search / Filter drawer (with `<mark>` hit highlighting) |
| `1` / `2` / `3` | Switch global view (`Translated` / `Bilingual` / `Original`) |
| `j` / `k` | Navigate next / previous reasoning step card |
| `z` | Toggle distraction-free Zen Reading Mode |
| `?` | Show / hide keyboard shortcuts popover |
| `Esc` | Close Command Palette / Settings Drawer or clear active search |

---

## Privacy, Security & Zero Context Pollution

- **Zero Context Pollution**: Main-chat inline injections keep `systemMessage` strictly empty (`""`), so translated CoT never enters the LLM's context window or inflates token costs.
- **Local Key Hygiene**: Stored API keys are written with `0600` file permissions, redacted to `••••` before reaching the browser UI, and **preserved by default** when resetting preferences (`POST /api/settings/reset`).
- **Escape-First XSS Protection**: The zero-dependency Markdown and search `<mark>` renderer escapes HTML entities before formatting and restricts links to `http://` / `https://`.
- **Transparent Data Flow**: Reasoning text is sent only to the translation provider(s) you explicitly select (or kept 100% local when pointing OpenAI-Compatible to Ollama / vLLM). See [SECURITY.md](SECURITY.md) for details.

---

## Development & Offline Testing

Zero `npm install` needed — everything runs on native Node.js ESM:

```bash
# Check syntax across all .mjs and .js files
npm run lint:syntax

# Run 100% deterministic offline test suite (local mock Bing/Google + sidecar HTTP + XSS audit)
npm run test:offline

# Run full integration suite including live Bing/Google connectivity & fallback chain
npm test
```

### Architecture & Design Docs
- Usability Optimization Ontology (`5` macro categories × `16` verifiable targets): [docs/USABILITY_OPTIMIZATION_PLAN.md](docs/USABILITY_OPTIMIZATION_PLAN.md) & [specs/usability-targets.json](specs/usability-targets.json)
- 8-Benchmark UI Layout Study & `v2.2` Blueprint: [docs/UI_LAYOUT_BENCHMARK_STUDY.md](docs/UI_LAYOUT_BENCHMARK_STUDY.md) & [specs/ui-layout-patterns.json](specs/ui-layout-patterns.json)
- Version History: [CHANGELOG.md](CHANGELOG.md)
- Contributing Guide: [CONTRIBUTING.md](CONTRIBUTING.md)

---

## License

Released under the [MIT License](LICENSE) © 2026 [zjj1280637679-ship-it](https://github.com/zjj1280637679-ship-it).
