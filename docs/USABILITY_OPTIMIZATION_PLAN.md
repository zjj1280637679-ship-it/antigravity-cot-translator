# Antigravity `cot-translator` 使用性优化本体与多语言架构方案

> **插件**：`cot-translator`（思考翻译画布 / CoT Translator）  
> **设计原则**：人类主权（消极自由）、实时可观测性、低打扰认知人体工学、审美工艺、零视觉污染、Escape-First 内容安全与零外部 npm 依赖  
> **机读契约**：[`specs/usability-targets.json`](../specs/usability-targets.json)

---

## 1. 顶层使用性优化本体：为什么先找「实际优化对象集合」

在人机交互（HCI）工程中，“美化界面”“提升操作性”“尊重人类偏好”属于**宏观价值维度**，直接施工容易流于局部微调或过度堆砌。本方案基于 8 条核心人类需求原则（`N-01` 人类绝对主权与消极自由、`N-02` 实时可观测性、`N-03` 低打扰认知人体工学、`N-04` 审美工艺、`N-05` 零视觉污染、`N-06` 隐私与内容安全、`N-07` 无损可逆与偏好安全、`N-08` IDE 原生零摩擦配置），将 `cot-translator` 的使用性优化收敛为 **5 大宏观类 × 16 个具体、可定位、可验收的实际优化对象集合（`O-*`）**。

```mermaid
flowchart LR
  HN["人类需求本体<br/>N-01..N-08"] --> C1["大类 I · 美学工艺<br/>O-AES-01..04"]
  HN --> C2["大类 II · 操作性人体工学<br/>O-OPS-01..04"]
  HN --> C3["大类 III · 人类偏好与消极自由<br/>O-PREF-01..04"]
  HN --> C4["大类 IV · 可观测性与信任<br/>O-OBS-01..02"]
  HN --> C5["大类 V · 跨语种与无障碍<br/>O-A11Y-01..02"]

  C1 --> SPEC["specs/usability-targets.json"]
  C2 --> SPEC
  C3 --> SPEC
  C4 --> SPEC
  C5 --> SPEC
```

### 全景总表（5 大类 × 16 优化对象）

| 大类 | 优化对象 ID | 名称 | 优先级 | 对齐需求 | 涉及配置键 |
|---|---|---|---|---|---|
| **I. 美学工艺** | `O-AES-01` | 多主题色彩与表面语义令牌矩阵 | P0 | N-04, N-05, N-08 | `paths.sidebar.theme` |
| **I. 美学工艺** | `O-AES-02` | 多语种混排字体栈与阅读韵律 | P1 | N-03, N-04 | `paths.sidebar.fontScale` |
| **I. 美学工艺** | `O-AES-03` | 思考流安全富排版渲染器 | P0 | N-03, N-04, N-06 | — |
| **I. 美学工艺** | `O-AES-04` | 状态微动效、骨架呼吸与双源对照对齐 | P1 | N-02, N-03, N-04, N-05 | `provider.mode/primary/secondary` |
| **II. 操作性** | `O-OPS-01` | 顶栏/副栏高频直达快切带 | P0 | N-01, N-08 | `targetLanguage`, `uiLanguage`, `paths.sidebar.theme` |
| **II. 操作性** | `O-OPS-02` | 单卡片精细动作栏 | P1 | N-01, N-03, N-08 | `paths.sidebar.autoCollapseChars` |
| **II. 操作性** | `O-OPS-03` | 智能防抢滚锁与悬浮回底胶囊 | P0 | N-01, N-03 | `paths.sidebar.autoScroll` |
| **II. 操作性** | `O-OPS-04` | 多维状态筛选、搜索高亮与全键盘流 | P1 | N-02, N-03, N-08 | — |
| **III. 人类偏好** | `O-PREF-01` | 双轨多语言主权体系（UI + 12 语种矩阵 + 多脚本检测） | P0 | N-01, N-04, N-08 | `uiLanguage`, `targetLanguage`, `sourceLanguage`, `skipIfTargetLang` |
| **III. 人类偏好** | `O-PREF-02` | 双语对照版式与认知负荷调节 | P1 | N-01, N-03 | `paths.sidebar.bilingualLayout`, `paths.sidebar.autoCollapseChars` |
| **III. 人类偏好** | `O-PREF-03` | 翻译风格与专业术语保护 | P1 | N-01, N-04 | `translationStyle`, `glossaryTerms` |
| **III. 人类偏好** | `O-PREF-04` | 消极自由默认契约与无损恢复默认 | P0 | N-01, N-06, N-07 | `paths.*.enabled` |
| **IV. 可观测性** | `O-OBS-01` | 会话级思考遥测状态带 | P1 | N-02 | `provider.mode/primary/fallbackOrder` |
| **IV. 可观测性** | `O-OBS-02` | 卡片级溯源标签 | P1 | N-02, N-06 | `paths.sidebar.showMeta` |
| **V. 跨语种无障碍** | `O-A11Y-01` | 双向文字流自适应（RTL 正文 + LTR 代码） | P0 | N-04, N-08 | `targetLanguage` |
| **V. 跨语种无障碍** | `O-A11Y-02` | 键盘焦点可见性与语义化 ARIA | P1 | N-01, N-08 | — |

---

## 2. 逐项深度诊断与落地方案

### 大类 I · 美学工艺（Aesthetics & Visual Craft）

#### `O-AES-01` 多主题色彩与表面语义令牌矩阵
- **现网代码症状**：
  - `lib/settings.mjs:10,64` 的 `THEMES` 仅含 `['auto', 'dark', 'light']`，缺少适合长时间精读思维链的暖色护眼 `sepia` 模式。
  - `sidecars/canvas/styles.css:1-46` 语义令牌不完整；线条 143–146、196、311、363–366、425–426、503、608、636、781–782 散落大量面向深色底调教的硬编码 `rgba(...)`，且 809–810 行 `.toast` 写死深灰底 `#111827`，在浅色/护眼主题中观感生硬。
  - `sidecars/canvas/app.js:102-105` 的 `applyTheme()` 仅识别 `light` 与 `dark`。
- **优化方案**：
  - 将 `THEMES` 扩展为 `['auto', 'dark', 'light', 'sepia']`。
  - 在 `styles.css` 定义三套高工艺语义令牌矩阵：
    - `dark`（曜石深空 Obsidian Slate）：克制微边框、冷蓝/青色语义强调、零泥浊光晕叠加；
    - `light`（晨雾纸感 Warm Alabaster）：柔和纸面层次、发丝边框与高可读深岩墨色；
    - `sepia`（暖色护眼阅读 Warm Parchment）：`#f6f1e7` 羊皮纸表面、`#2d261e` 温润深褐字色与琥珀强调色。
- **验收标准**：设置持久化合法支持 `sepia`；1280×860 实拍截图验证三套主题文本对比清晰、无光晕叠糊与刺眼白底。

#### `O-AES-02` 多语种混排字体栈与阅读韵律
- **现网代码症状**：
  - `sidecars/canvas/styles.css:22-23,56-58` 锁定 `13px / 1.55`，缺少面向日语、韩语、阿拉伯语的优质字体回退；`styles.css:388-393` 步骤编号与计数未启用等宽数字 `tabular-nums`。
  - `lib/settings.mjs:57-65` 缺少 `fontScale` 配置项。
- **优化方案**：
  - 新增 `FONT_SCALES = ['compact', 'comfortable', 'relaxed']` 与 `paths.sidebar.fontScale`（默认 `'comfortable'`），映射到 `:root[data-font-scale]` 控制正文/代码字号与行高（`comfortable` 正文行高 `1.68`）。
  - 完善 CJK / 西文 / 日文 / 韩文 / 阿拉伯文混排字体栈，并对步骤编号、遥测计数应用 `font-variant-numeric: tabular-nums`。
- **验收标准**：三档字号实时生效且在窄侧栏无横向溢出；配置可持久化并受 schema 校验保护。

#### `O-AES-03` 思考流安全富排版渲染器
- **现网代码症状**：
  - `sidecars/canvas/app.js:108-137` 的 `renderMarkdown()` 仅支持代码块、行内代码与粗斜体，模型推理中高频出现的标题（`#`–`####`）、无序/有序列表与引用块（`>`）均以原始符号纯文本直出，阅读层次扁平。
  - 搜索筛选仅隐藏卡片，缺少正文 `<mark>` 命中高亮。
- **优化方案**：
  - 构建零依赖、严格 **Escape-First**（先对原文执行 HTML 实体转义再做块级/行内语法渲染）的安全 Markdown 渲染器：支持 `h1`–`h4` 标题、无序/有序列表、引用块、粗/斜体、行内代码、围栏代码块（`<pre class="cot-code" dir="ltr"><code>...</code></pre>`），并在搜索激活时安全包裹 `<mark class="search-hit">`。
- **验收标准**：自动化安全审计验证 `<img src=x onerror=alert(1)>` 与 `[x](javascript:alert(1))` 仅渲染为转义惰性文本，零脚本执行；富结构与 `<mark>` 高亮在真实浏览器中正确呈现。

#### `O-AES-04` 状态微动效、骨架呼吸与双源对照对齐
- **现网代码症状**：
  - `sidecars/canvas/app.js:227-234` 排队/翻译中状态仅为纯文本 emoji 提示；`styles.css:97-110` 持续脉冲动画无 `prefers-reduced-motion` 保护；`styles.css:287-307,477-499` 空状态偏简陋且双引擎对照卡片缺少高度与头部视觉对齐。
- **优化方案**：
  - 为翻译中状态添加克制脉冲/骨架呼吸微动效与分片进度条；统一双引擎主/副对照卡片的头部与内容对齐；重构精致多语言空状态；全局增加 `@media (prefers-reduced-motion: reduce)` 禁用连续动画。
- **验收标准**：CSS 包含 `prefers-reduced-motion` 保护；双源对照模式在宽屏并排对齐、窄屏自动堆叠。

---

### 大类 II · 操作性人体工学（Operability & Interaction Ergonomics）

#### `O-OPS-01` 顶栏/副栏高频直达快切带
- **现网代码症状**：
  - `sidecars/canvas/index.html:13-45` 仅提供视图切换与“设置”按钮；目标翻译语言深埋 `app.js:724-733`、主题深埋 `app.js:493-497`，每次切换需经过「开抽屉 → 滚动 → 改下拉 → 点保存」4–5 次操作。
- **优化方案**：
  - 顶栏/副栏内置三大直达快切控件：
    1. **目标翻译语言快切（`#quickTargetLangSelect`）**：12 语种预设，切换即调用 `POST /api/settings` 并刷新当前会话译文；
    2. **UI 界面语言快切（`#quickUiLangSelect`）**：`auto` + 5 语种实时重绘界面文案；
    3. **主题快切按钮（`#quickThemeBtn`）**：一键循环 `auto → dark → light → sepia` 并持久化。
- **验收标准**：三项高频切换均可 1 步完成并持久化，刷新后与后端一致。

#### `O-OPS-02` 单卡片精细动作栏
- **现网代码症状**：
  - `sidecars/canvas/app.js:341-351,910-920` 复制动作始终复制 `primary.text || original`，无视用户当前停留在双语或原文模式，也无按钮内 `✓` 瞬时反馈；缺失单步折叠/展开与重点推理星标收藏。
- **优化方案**：
  - 每张思考卡片配备紧凑动作栏：
    - **上下文感知复制**：按当前卡片视图（译文 / 双语 / 原文）复制到剪贴板并展示按钮 `✓` 瞬时成功态；
    - **单步折叠/展开**：支持手动收起长步骤，并配合 `autoCollapseChars` 自动折叠超长推理；
    - **重点推理星标书签（`Star/Pin`）**：按 `conversationId` 持久化于 `localStorage`，与 `Starred` 筛选联动；
    - **单步视图切换与强制重译**（`bypassCache: true`）。
- **验收标准**：四类动作在单卡片上独立可用、无串扰，星标在轮询重绘后稳定保留。

#### `O-OPS-03` 智能防抢滚锁与悬浮回底胶囊（Smart Scroll-Lock）
- **现网代码症状**：
  - `sidecars/canvas/app.js:296-297,394-396` 判定 `if (s.paths.sidebar.autoScroll && (wasNearBottom || hasNewSteps))`。由于存在 `|| hasNewSteps`，只要代理吐出新思考，即使用户已上滚回看历史步骤也会被强行拽回最底，直接违背 `N-01`（人类主权）与 `N-03`（低打扰阅读）。
- **优化方案**：
  - 当用户上滚离开底部超过 `60px`（`scrollTop + clientHeight < scrollHeight - 60`）时，自动进入防抢滚锁定态：停止改写 `scrollTop`，累计新增未读步数并在底部浮现胶囊 `#jumpLatestPill`（如「↓ 3 条新思考 · 回到最新」）；点击胶囊或手动滚回底部时平滑回底并解除锁定。
- **验收标准**：用户上滚期间新增步骤绝不强拽滚动条；胶囊计数准确，点击可平滑回底并隐藏。

#### `O-OPS-04` 多维状态筛选胶囊、搜索关键词高亮与全键盘流
- **现网代码症状**：
  - `sidecars/canvas/app.js:263-273,834-890` 缺少状态筛选、批量折叠与快捷键，排查失败或已收藏步骤效率低。
- **优化方案**：
  - 增加状态筛选胶囊（`All` / `★ Starred` / `Untranslated` / `Failed`）与 `Fold All / Expand All` 一键切换；
  - 搜索框输入实时在正文以 `<mark class="search-hit">` 高亮命中词；
  - 在焦点位于表单控件之外时提供低侵入键盘流：`/` 聚焦搜索、`1/2/3` 切换译文/双语/原文、`j/k` 上下导航步骤卡片（带焦点环）、`Esc` 关闭抽屉或清空筛选，并提供 `?` 快捷键提示。
- **验收标准**：筛选胶囊准确过滤；搜索输出 `<mark>`；快捷键在表单外生效、在表单内绝不劫持键入。

---

### 大类 III · 人类偏好与消极自由（Human Preferences, Sovereignty & Multi-Language）

#### `O-PREF-01` 双轨多语言主权体系（新架构核心）

为彻底打破旧版「中文界面 + 5 语种目标 + 简繁混判 + 拉丁误跳过」的局限，本架构将语言偏好解耦为**互不绑架的双轨体系**：

```mermaid
flowchart TB
  subgraph TrackA["轨道 A · UI 界面多语言 (uiLanguage)"]
    U1["auto / zh-CN / zh-TW / en / ja / ko"]
    U2["后端 lib/i18n.mjs<br/>resolveEffectiveUiLocale + tBackend"]
    U3["前端 sidecars/canvas/i18n-ui.js<br/>window.COT_I18N"]
    U1 --> U2
    U1 --> U3
    U2 --> H1["hooks/hook.mjs<br/>主聊天流内联标题"]
    U2 --> E1["lib/exporter.mjs<br/>Markdown 归档标题"]
    U3 --> UI["顶栏 / 副栏 / 卡片 / 抽屉 / Toast"]
  end

  subgraph TrackB["轨道 B · 翻译目标与源语言 (targetLanguage / sourceLanguage)"]
    T1["12 语种预设矩阵 + 自定义 BCP-47"]
    T2["normalizeProviderLangCode()<br/>Bing (zh-Hans/zh-Hant) vs Google (zh-CN/zh-TW)"]
    T3["lib/chunker.mjs<br/>多脚本 isAlreadyInTargetLanguage()"]
    T4["lib/translator.mjs<br/>LLM 语种描述名 + 风格 + 术语表"]
    T1 --> T2
    T1 --> T3
    T1 --> T4
  end
```

1. **轨道 A · UI 界面多语言（`uiLanguage`）**：
   - 合法枚举：`['auto', 'zh-CN', 'zh-TW', 'en', 'ja', 'ko']`，默认 `'auto'`。
   - 前端 `sidecars/canvas/i18n-ui.js`（暴露 `window.COT_I18N`）在 `'auto'` 时按 `navigator.language` 解析（`zh-TW`/`zh-HK` → `zh-TW`、`zh*` → `zh-CN`、`ja*` → `ja`、`ko*` → `ko`、其余 → `en`），覆盖全部 `data-i18n` 节点、占位符、Tooltip、状态徽章、空状态、设置抽屉与 Toast；并保留防断网/防加载失败的轻量内联回退。
   - 后端 `lib/i18n.mjs` 通过 `resolveEffectiveUiLocale(uiLanguage, targetLanguage, acceptLanguage)` 与 `tBackend(locale, key, vars)` 为 `hooks/hook.mjs`（单步内联 / 回合汇总标题、`原文` 标签）与 `lib/exporter.mjs`（归档标题、更新时间、译文/原文小节头）提供一致的 5 语种本地化输出。
2. **轨道 B · 翻译目标与源语言预设矩阵 + 多脚本同语种检测**：
   - 12 种高频预设：`zh-Hans`（简体中文）、`zh-Hant`（繁體中文）、`en`（English）、`ja`（日本語）、`ko`（한국어）、`fr`（Français）、`de`（Deutsch）、`es`（Español）、`ru`（Русский）、`pt`（Português）、`vi`（Tiếng Việt）、`ar`（العربية，`rtl: true`），叠加设置抽屉内**自定义 BCP-47 语言标签**自由输入（如 `it`、`th`、`id`、`nl`）与 `sourceLanguage`（`auto` + 12 语种）。
   - `normalizeProviderLangCode(langTag, providerId, isSource)` 自动映射引擎差异（Bing 使用 `zh-Hans`/`zh-Hant` 且 `auto` 时省略 `from`；Google 使用 `zh-CN`/`zh-TW`/`auto`），自定义 BCP-47 安全透传。
   - 升级 `lib/chunker.mjs` 的 `isAlreadyInTargetLanguage(text, targetLang)`：
     - **先清洗非自然语言噪声**：剥离围栏代码块、行内代码、URL 与本地文件路径，防止技术英文标识符干扰脚本占比计算；
     - **简繁中文互异检测**：区分简体特征字（如 `体国语学开关点线设译`）与繁体特征字（如 `體國語學開關點線設譯`），确保繁体文本在目标 `zh-Hans` 下不会被误跳过、简体文本在目标 `zh-Hant` 下同样正常转换；
     - **非拉丁脚本阈值**：`ja`（假名比例 `>= 0.08`）、`ko`（谚文 `>= 0.15`）、`ru`（西里尔 `>= 0.25`）、`ar`（阿拉伯 `>= 0.25`）；
     - **拉丁语系保守校验**：`en` 需低非拉丁脚本（`< 0.03`）、极低变音符（`< 0.01`）且命中高频英文虚词；`fr`/`de`/`es`/`pt`/`vi` 采用保守停用词与变音符判定，确保**英文思维链在翻译为法/德/西/葡/越语时绝不被误跳过**。

#### `O-PREF-02` 双语对照版式与认知负荷调节
- **现网代码症状**：`app.js:139-152` 仅支持上下堆叠双语；`app.js:376-390` 无超长思考自动折叠能力。
- **优化方案**：
  - 新增 `paths.sidebar.bilingualLayout`：`stacked`（经典逐段上下）与 `side_by_side`（宽屏 `1fr 1fr` 左右并行对照，窄屏 `< 520px` 优雅自动堆叠）。
  - 新增 `paths.sidebar.autoCollapseChars`：`0` 表示不自动折叠，输入 `200..8000` 字符阈值时超长卡片默认折叠并给出「展开完整思考 (N 字符)」入口。
- **验收标准**：配置边界校验（`<200 → 0`，`>8000 → 8000`）通过；宽窄屏双语切换无错位。

#### `O-PREF-03` 翻译风格与专业术语保护
- **现网代码症状**：`lib/translator.mjs:92-106,202-205` 仅有单一固定直译 Prompt，且缓存配方未感知风格与术语表变更。
- **优化方案**：
  - 新增 `translationStyle`（`'literal'` 严谨直译 / `'fluent'` 自然流畅 / `'concise'` 提炼精简）与 `glossaryTerms`（去空白最长 1000 字符）。
  - LLM 引擎（DeepSeek / OpenAI 兼容）在 `translationStyle` 为 `fluent`/`concise` 时附加对应风格约束，在 `glossaryTerms` 非空时追加保留术语指令；同时将非默认风格与非空术语表纳入 `recipeForProvider()` 缓存哈希（默认 `literal` + 空术语保持既有缓存签名兼容）。
- **验收标准**：切换风格或填写术语生成独立缓存键；默认配置保持零缓存失效回归。

#### `O-PREF-04` 消极自由默认契约与无损恢复默认
- **现网代码症状**：`sidecars/canvas/main.mjs:381-390` 重置逻辑未显式声明密钥保留策略与 `clearApiKeys` 选项。
- **优化方案**：
  - 维持消极自由默认契约：仅默认启用非侵入侧边栏画布（Path 1），主聊天流内联（Path 2/3）与本地归档（Path 4）默认关闭，绝不未经许可修改主聊天区或写入用户目录。
  - 规范 `POST /api/settings/reset`：将偏好恢复为 `createDefaultSettings()` 并默认**无损保留已存储的 API Key**（仅当显式传入 `{ clearApiKeys: true }` 时清除），同步递增 `settingsRev` 并返回脱敏后的设置对象。
- **验收标准**：自动化测试验证无参数调用 `POST /api/settings/reset` 后偏好恢复默认且 `hasStoredKey` 仍为 `true`。

---

### 大类 IV · 可观测性与信任透明度（Observability & Trust）

#### `O-OBS-01` 会话级思考遥测状态带
- **现网代码症状**：`app.js:183-199` 仅展示总步数与缓存条数，无法感知已译/跳过/失败比例。
- **优化方案**：遥测状态带实时聚合当前会话总步数、已译数、跳过数、失败数、活跃/排队翻译任务数、当前引擎就绪链路与共享缓存计数，全部本地化并采用 `tabular-nums`。
- **验收标准**：各状态统计值与当前会话步骤集合严格一致。

#### `O-OBS-02` 卡片级溯源标签
- **现网代码症状**：`app.js:235-258` 徽章文案写死中文，跳过原因不透明，LLM 徽章未显式附带模型名。
- **优化方案**：单卡片头部展示本地化翻译源徽章（LLM 附模型名）、跳过原因清晰标识与一键强译、以及错误详情盒与醒目重试按钮。
- **验收标准**：5 套 UI 语言下 `ready / skipped / error` 徽章均完整本地化且操作可达。

---

### 大类 V · 跨语种脚本适应性与无障碍（Cross-Script & A11y）

#### `O-A11Y-01` 双向文字流自适应
- **现网代码症状**：`app.js` 推理文本容器缺少 `dir="auto"`、代码块缺少 `dir="ltr"`；`styles.css:469-475` 使用物理方向 `padding-left` / `border-left`。
- **优化方案**：对 `.step-text`、`.bilingual-row`、`.compare-col` 等自然语言推理容器设置 `dir="auto"`；对 `<pre>` / `<code>` 强制 `dir="ltr"` 与 `unicode-bidi: isolate`；将侧边框与缩进迁移至 CSS 逻辑属性（`padding-inline-start` / `border-inline-start`）；Hook 与导出 Markdown 保持 RTL 友好结构。
- **验收标准**：阿拉伯语（`ar`）译文与英文代码块混排时正文自然从右到左、代码严格从左到右，无标点反转。

#### `O-A11Y-02` 键盘焦点可见性与语义化 ARIA
- **现网代码症状**：`styles.css` 缺失 `:focus-visible`；`index.html:65,88` Toast 缺 `aria-live="polite"`，抽屉 `aria-label` 写死中文，交互开关缺少 `aria-pressed` / `aria-expanded`。
- **优化方案**：全局补齐主题自适应 `:focus-visible` 焦点环；为 Toast 与遥测更新添加 `aria-live="polite"`；抽屉维持 `role="dialog" aria-modal="true"`、本地化 `aria-label` 与 `Esc` 退出；视图按钮、筛选胶囊、收藏与折叠开关同步维护 `aria-pressed` / `aria-expanded`。
- **验收标准**：静态代码与实时 DOM 核验全部 ARIA 属性及 `:focus-visible` 规则就位。

---

## 3. 配置与接口共享契约（v1 向后兼容）

### 3.1 新增配置键一览（`lib/settings.mjs`）

| 路径 | 类型 / 枚举 | 默认值 | 校验规则 |
|---|---|---|---|
| `uiLanguage` | `'auto' \| 'zh-CN' \| 'zh-TW' \| 'en' \| 'ja' \| 'ko'` | `'auto'` | 枚举回退 |
| `translationStyle` | `'literal' \| 'fluent' \| 'concise'` | `'literal'` | 枚举回退 |
| `glossaryTerms` | `string` | `''` | 去首尾空白，截断 `<= 1000` 字符 |
| `paths.sidebar.theme` | `'auto' \| 'dark' \| 'light' \| 'sepia'` | `'auto'` | 在原 3 项基础上扩展 `'sepia'` |
| `paths.sidebar.bilingualLayout` | `'stacked' \| 'side_by_side'` | `'stacked'` | 枚举回退 |
| `paths.sidebar.fontScale` | `'compact' \| 'comfortable' \| 'relaxed'` | `'comfortable'` | 枚举回退 |
| `paths.sidebar.autoCollapseChars` | `integer` | `0` | `< 200` 归一为 `0`（禁用），否则钳位 `200..8000` |

### 3.2 Sidecar HTTP API 与静态资源契约（`sidecars/canvas/main.mjs`）

- 静态资源路由新增：`GET /i18n-ui.js`（`application/javascript; charset=utf-8`，`Cache-Control: no-store`）。
- `GET /api/state` 与 `GET /api/settings` 非破坏性附加 `catalog` 对象：
  - `uiLanguages`, `targetLanguages`, `sourceLanguages`, `themes`, `bilingualLayouts`, `fontScales`, `translationStyles`。
- `POST /api/settings/reset`：恢复默认偏好并保留已保存的 API Key（除非请求体携带 `{ "clearApiKeys": true }`），递增 `settingsRev`，返回 `{ ok: true, settings, providerReadiness }`。

---

## 4. 端到端验收矩阵

| 验收维度 | 覆盖优化对象 | 验证方式 |
|---|---|---|
| 多脚本同语种检测 & 引擎语种映射 | `O-PREF-01` | `tests/verify.mjs` 单元测试（覆盖 `zh-Hans`/`zh-Hant` 互异、`en`/`ja`/`ko`/`ru`/`ar` 及 `fr`/`de`/`es`/`pt`/`vi` 英文防误跳过） |
| 配置持久化、边界钳位与无损重置 | `O-AES-01/02`, `O-PREF-02/03/04` | `tests/verify.mjs` + Mock `sidecar_sdk` 本地 HTTP 测试（含 `POST /api/settings/reset` 保留掩码 Key） |
| Hook 与 Markdown 归档多语言输出 | `O-PREF-01`, `O-A11Y-01` | `tests/verify.mjs` 分别在 `en`、`ja`、`zh-CN` 下验证内联与归档标题 |
| Markdown + 搜索高亮 XSS 安全审计 | `O-AES-03` | 注入 `<img src=x onerror=alert(1)>`、`[x](javascript:alert(1))` 断言惰性转义与零脚本执行 |
| 真实浏览器视觉与交互 QA | `O-AES-01..04`, `O-OPS-01..04`, `O-OBS-01/02`, `O-A11Y-01/02` | Headless Chrome/Edge 1280×860 实拍（`dark`/`light`/`sepia`、并排双语、阿语 RTL + 代码 LTR、设置抽屉多语言切换、零控制台报错） |
| 机读规范一致性 | 全部 `O-*` | 校验 `specs/usability-targets.json` 为合法 JSON 且与本方案及实装代码 100% 对齐 |
