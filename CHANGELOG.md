# Changelog

All notable changes to **Antigravity CoT Translator** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-17

### Added
- **Unlimited Reasoning Step Retention**: Removed the hardcoded 200-step canvas ceiling; added configurable `paths.sidebar.maxRetainedSteps` (`0` = unlimited by default, or `50..10000`). Raised shared translation cache capacity to 40,000 entries (`2500` per bucket x 16 buckets).
- **Non-Destructive Canvas & History Clearing**:
  - Added `POST /api/history/clear` (`scope: "current"` sets a reversible per-conversation watermark without deleting Antigravity transcripts; `scope: "all"` also purges tracked active state, local Markdown archives, and translation cache) and `POST /api/history/restore`.
  - Added **Clear** button in the canvas toolbar, **History & Cache** controls in Settings Section 5, a reversible cleared-history banner, and Command Palette (`Cmd/Ctrl+K`) actions across all 12 UI locales.

## [1.0.0] - 2026-12-06

### Added
- **4 Stackable Output Paths (Negative Liberty defaults)**:
  - **Path 1 (Default ON)**: Asynchronous Aux-Pane sidecar canvas (`sidecars/canvas/`) incrementally reading `transcript_full.jsonl` / `transcript.jsonl` with zero agent blocking.
  - **Path 2 (Opt-in)**: Per-step main-chat inline injection via `PostInvocation` hook (`hooks/hook.mjs`) using `metadata.user_markdown` with empty `systemMessage: ""` for zero context pollution.
  - **Path 3 (Opt-in)**: Turn-end summary inline injection with automatic Path 2 step deduplication.
  - **Path 4 (Opt-in)**: Continuous local bilingual Markdown archive exporter (`lib/exporter.mjs`) with 12-locale localized headings and RTL-friendly output.
- **12-Language Lockstep & Multi-Script Detection (`lib/i18n.mjs`, `lib/chunker.mjs`, `sidecars/canvas/i18n-ui.js`)**:
  - Full 12-language UI & target preset matrix (`zh-Hans`, `zh-Hant`, `en`, `ja`, `ko`, `fr`, `de`, `es`, `ru`, `pt`, `vi`, `ar`) plus custom BCP-47 tag support and `uiLanguage: 'auto'` lockstep.
  - Script-aware `isAlreadyInTargetLanguage` stripping fenced/inline code, URLs, and file paths; distinguishing Simplified vs Traditional Chinese; and preventing false English skips for European and Vietnamese target languages.
  - Provider-specific language code normalization (`normalizeProviderLangCode`) for Bing (`zh-Hans`/`zh-Hant`) and Google (`zh-CN`/`zh-TW`).
  - Full localization of provider labels, footer telemetry, card badges, dual-compare headers, and settings drawer across all 12 locales with inline fallback dictionaries.
- **Multi-Provider Translation Engine & Shared Durable Cache (`lib/translator.mjs`, `lib/cache.mjs`)**:
  - Keyless **Bing (Edge)** and **Google (GTX)** engines plus BYOK **DeepSeek API** and **OpenAI-Compatible** (Ollama / Qwen / OpenRouter / vLLM) endpoints.
  - Three orchestration modes: `fallback_chain` (default), `primary_only`, and `dual_compare`.
  - LLM `translationStyle` (`literal` / `fluent` / `concise`) and `glossaryTerms` term-preservation injection with style/glossary-aware cache hashing.
  - 16-bucket atomic SHA-256 disk cache shared between the sidecar canvas and lifecycle hooks.
- **Editorial Atelier Canvas & Interaction Ergonomics (`sidecars/canvas/`)**:
  - Four curated themes: **Warm Parchment (`sepia`)**, **Light Paper (`light`)**, **Dark Atelier (`dark`)**, and **Auto (`auto`)**, all honoring `prefers-reduced-motion`.
  - Three font scales (`compact` / `comfortable` / `relaxed`), centered golden reading measure (`740px` single-column / `1120px` wide parallel), and Zen Reading Mode (`z`).
  - Single-row `42px` floating topbar, collapsible search/filter drawer (`/`), pinned `26px` bottom telemetry footer, sticky frosted Turn headers, vertical reasoning timeline rail, and zero-CLS `0fr → 1fr` step accordions.
  - Hover-synced 3-column bilingual split (`#N` center gutter), segment-aligned Dual-Engine Compare, and full-width deduplication of identical fenced code blocks.
  - Escape-First XSS-safe Markdown & `<mark>` search highlight renderer with native Arabic RTL (`dir="auto"`) prose and LTR code block isolation.
  - Smart Scroll-Lock with floating `Jump to latest` pill, per-card Star/Collapse/Copy/Retranslate actions, and frosted `Ctrl+K` / `⌘K` Command Palette.
- **Open-Source Release Engineering**:
  - Cross-platform zero-dependency installers (`scripts/install.ps1` and `scripts/install.sh`).
  - Deterministic `--offline` test mode (`npm run test:offline`) alongside live provider integration tests (`npm test`), plus GitHub Actions CI & Release workflows.
