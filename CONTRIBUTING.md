# Contributing to Antigravity CoT Translator

Thank you for your interest in improving **Antigravity CoT Translator**! This project is intentionally engineered as a **zero-npm-dependency**, pure ESM Node.js plugin so it stays fast, auditable, and effortless to install across Windows, macOS, and Linux.

---

## Core Engineering Principles

1. **Zero External Runtime Dependencies**: Keep `lib/`, `hooks/`, and `sidecars/canvas/` free of third-party npm packages. Rely on native Node.js (`>= 20.3`) APIs and standard web platform CSS/DOM features.
2. **Human Sovereignty (Negative Liberty)**: Never force intrusive behaviors on by default. Keep Path 1 (Aux-Pane sidebar) as the only path enabled by default, never hijack user scroll position (Smart Scroll-Lock), and preserve stored API keys on non-destructive settings resets.
3. **Zero Context Pollution**: Any hook injection into the main Antigravity chat must keep `systemMessage: ""` so translated reasoning never enters the model's context window.
4. **Escape-First Security**: Any prose/Markdown/search rendering in `sidecars/canvas/app.js` must escape HTML entities **before** applying formatting transforms and restrict clickable links to `http://` and `https://`.
5. **12-Locale Dictionary Completeness**: Whenever you add or rename a UI string key in `sidecars/canvas/i18n-ui.js`, update **all 12 locales** (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`, `fr`, `de`, `es`, `ru`, `pt`, `vi`, `ar`) AND sync the inline `FALLBACK_DICTS` in `sidecars/canvas/app.js`.

---

## Local Development & Verification

```bash
# 1. Clone the repository
git clone https://github.com/zjj1280637679-ship-it/antigravity-cot-translator.git
cd antigravity-cot-translator

# 2. Check JavaScript / ESM syntax across all files
npm run lint:syntax

# 3. Run the deterministic offline test suite (no external network required)
npm run test:offline

# 4. Optional: Run full integration tests against live Bing & Google endpoints
npm test
```

> **Note**: Runtime execution supports Node.js `>= 20.3`. The test harness in `tests/verify.mjs` uses `module.registerHooks` to mock `sidecar_sdk`, so running `npm run test:offline` or `npm test` requires **Node.js `>= 22.15` (Node 22 or 24 recommended)**.

---

## Submitting a Pull Request

1. Fork the repository and create a focused feature or bug-fix branch from `main`.
2. Make your changes while respecting cross-platform path handling (`node:path`, LF endings for `.sh`/`.mjs`/`.js`/`.css`/`.html`, CRLF for `.ps1`).
3. Ensure `npm run lint:syntax` and `npm run test:offline` pass cleanly with zero warnings or regressions.
4. Never commit personal machine paths, `.data/` directories, or real API keys.
5. Open a Pull Request describing the user-facing impact, linking any related issue, and including screenshots for UI/layout adjustments.
