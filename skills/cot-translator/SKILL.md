---
name: cot-translator
description: Open or toggle the CoT Translator (思考翻译画布) multi-path side pane via a one-click sidecar pill button. Use when the user invokes /cot-translator or asks to open the thinking translation canvas or adjust its multi-path settings.
---

# 思考翻译画布 (CoT Translator) Launcher

Keep this fast:

1. Check that `~/.gemini/antigravity/sidecar_data/cot-translator/canvas/logs/sidecar.log` (on Windows: `%USERPROFILE%\.gemini\antigravity\sidecar_data\cot-translator\canvas\logs\sidecar.log`) shows `[sidecar] listening on 127.0.0.1:` (reading the last 20 lines is enough).
2. If running, immediately reply concisely with the native sidecar toggle pill:
   `[思考翻译画布](sidecar://cot-translator/canvas/)`
3. Only if the log is missing or indicates the sidecar is not running, guide the user to `[cot-translator](customization://cot-translator)` so they can enable or restart it in Customizations.
