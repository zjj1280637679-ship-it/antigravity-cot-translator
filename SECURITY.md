# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `1.x` (`main`) | Yes |

---

## Data Flow & Privacy Model

**Antigravity CoT Translator** is designed around local-first privacy and transparent network boundaries:

1. **Transcript Reading**: The sidecar canvas and lifecycle hooks read your local Antigravity conversation transcripts (`transcript_full.jsonl` / `transcript.jsonl`) strictly from your local machine.
2. **Outbound Translation Requests**: Reasoning text is transmitted **only** to the translation provider(s) you configure:
   - **Bing (Edge)** / **Google (GTX)**: Keyless HTTPS requests containing only the reasoning text fragments to translate (with `credentials: 'omit'` and `redirect: 'error'`).
   - **DeepSeek API / Custom OpenAI-Compatible**: Requests go solely to your configured `baseUrl` using your chosen API key or environment variable.
   - **100% Local Offline Option**: Point **OpenAI-Compatible** to a local Ollama, vLLM, or llama.cpp server (`http://127.0.0.1:11434/v1`) and set multi-source mode to **Strict Primary Only** to keep 100% of reasoning text on your own hardware.
3. **Zero Model Context Pollution**: Optional main-chat inline hooks populate only `metadata.user_markdown` with `systemMessage: ""`, ensuring translated reasoning is never injected into the model's prompt history.

---

## Built-In Security Controls

- **API Key Protection**:
  - Keys saved via the Settings Drawer are written to local `settings.json` with `0600` owner-only permissions via atomic writes.
  - `sanitizeSettingsForUi()` redacts raw keys into masked placeholders (`••••`) before returning settings to the browser UI; echoing masked placeholders never overwrites stored keys.
  - `POST /api/settings/reset` preserves stored API keys by default unless `{ "clearApiKeys": true }` is explicitly passed.
- **XSS Prevention (Escape-First Rendering)**:
  - All reasoning prose, headings, lists, code blocks, and search `<mark>` highlights in `sidecars/canvas/app.js` escape HTML entities (`&`, `<`, `>`, `"`, `'`) **before** Markdown formatting.
  - Hyperlinks are strictly allow-listed to `http://` and `https://` schemes, neutralizing `javascript:` and `data:` payloads.
  - Automated XSS regression checks run on every CI build via `npm run test:offline`.
- **Bounded Responses & Safe I/O**:
  - Upstream translation HTTP responses are size-bounded (`1 MB` max) and protected by `AbortSignal.timeout`.
  - Disk cache and settings files use cross-process directory locks and atomic temp-file renames.

---

## Reporting a Vulnerability

If you discover a security vulnerability (such as an XSS bypass, credential exposure, path traversal, or unsafe file write), **please do not open a public issue with exploit details**.

Instead:
1. Use **GitHub Security Advisories** ("Report a vulnerability" under the repository's **Security** tab), or
2. If advisories are unavailable, open a minimal issue asking to coordinate a private disclosure channel.

Please include reproduction steps, affected file/line numbers, and expected vs actual behavior. We aim to acknowledge reports within 72 hours and release a fix promptly.
