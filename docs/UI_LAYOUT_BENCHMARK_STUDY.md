# `cot-translator` 高水准同类 UI 布局标杆研究与下一代演进蓝图

> **研究对象**：Antigravity `cot-translator`（思考翻译画布 / CoT Translator）  
> **研究范围**：8 大世界级同类标杆产品布局（Track A：4 个 AI 推理链与双语翻译核心标杆 + Track B：4 个高工艺开发者侧栏 / 阅读 / 同步对照标杆）  
> **机读契约**：[`specs/ui-layout-patterns.json`](../specs/ui-layout-patterns.json)  
> **对齐基线**：[`docs/USABILITY_OPTIMIZATION_PLAN.md`](./USABILITY_OPTIMIZATION_PLAN.md) 与 [`specs/usability-targets.json`](../specs/usability-targets.json)（`O-AES-* / O-OPS-* / O-PREF-* / O-OBS-* / O-A11Y-*`）

---

## 1. 8 大高水准布局横向对比总表（Executive Comparison Matrix）

`cot-translator` 处于四个高频场景的黄金交叉点：**实时 AI 思维链（CoT）流式审阅**、**双语/双引擎精准对照**、**IDE 窄侧栏（`320–480px`）伴随式 Aux-Pane**、以及**长篇技术推理的沉浸式阅读**。单看任何一类软件都只能学到局部，因此本研报精选 8 大标杆形成完整参照系：

| # | 标杆产品 / 体系 | 布局原型（Archetype） | Chrome 占比 | 窄屏适配 `360px` | 宽屏适配 `1200px` | 核心标志性机制 | 对 `cot-translator` 的首要启示 |
|---|---|---|---|---|---|---|---|
| **L-01** | **Claude** Extended Thinking + Artifacts | 编辑室风格思考手风琴 + 可拖拽双栏工作台 | ~5–6% (`40–48px`) | ★★★★☆ (4/5) | ★★★★★ (5/5) | `0fr→1fr` 零抖动手风琴、暖纸面/1px 环框层级、拖拽隔离盾 | 折叠步采用平滑零抖动单行摘要手风琴，强化暖纸面克制层级 |
| **L-02** | **DeepSeek R1 / ChatGPT o-series / AI Studio** | 纵向推理时间轴轨道 + 渐进流式思考流 | ~4–5% (`32–44px`) | ★★★★★ (5/5) | ★★★★☆ (4/5) | 连续 1–2px 纵向时间轨道、弱化辅助字色、时长/步数流式头 | 用 Turn 内纵向推理轨道与状态节点取代孤立盒子堆叠 |
| **L-03** | **Immersive Translate / DeepL Pro** | 句段级行间双语阅读 + 术语表控制 | ~3–5% (`28–40px`) | ★★★★★ (5/5) | ★★★★★ (5/5) | 多样式行间双语（左边框/弱化/虚线）、悬停联动高亮、术语芯片 | 双语段悬停双向联动高亮、精炼 `Auto → 目标语` 胶囊与术语芯片 |
| **L-04** | **LangSmith / Langfuse / Arize Phoenix** | 层级代理 Trace 审查器 + 遥测微胶囊 | ~6–8% (`44–52px`) | ★★★☆☆ (3/5) | ★★★★★ (5/5) | Turn→Step→Tool 层级树、语义遥测胶囊（模型/缓存/状态）、错误快筛 | 遥测压缩为低干扰底部微胶囊；宽屏 (`>=1100px`) 可选左侧大纲轨 |
| **L-05** | **Linear / Raycast** | 极简单行顶栏 + 命令面板优先密度 | ~4–5% (`36–44px`) | ★★★★★ (5/5) | ★★★★★ (5/5) | `40px` 单行顶栏、`Ctrl+K` 毛玻璃命令面板、`1px 6%` 发丝边界 | 将当前 3 层固定顶栏压缩为单行主栏 + 可折合搜索筛选抽屉 + `Ctrl+K` |
| **L-06** | **Zed / Cursor** Agent Side-Pane | 窄侧栏 IDE 伴随式渐进时间线 | ~7% (`32px` 顶 + `26px` 底) | ★★★★★ (5/5) | ★★★★☆ (4/5) | `position: sticky` 回合头、单行 `36px` 折叠步、窄屏溢出菜单 | 粘性 `.turn-divider` 锚定提问上下文；`360px` 下收敛卡片次级动作 |
| **L-07** | **Readwise Reader / Notion** | 无干扰纸感阅读列 + Zen 专注画布 | ~0–4% (`0–36px`) | ★★★★☆ (4/5) | ★★★★★ (5/5) | `68–74ch` 居中阅读行宽、暖护眼纸面、`z` 键 Zen 专注模式 | 单列模式施加 `74ch` 行宽上限（并排自动扩至 `120ch`）+ `z` 专注模式 |
| **L-08** | **VS Code (Monaco) / GitHub** Split Diff | CSS Grid 块级同步分栏 + 中缝标尺 | ~4% (`32–38px`) | ★★★★☆ (4/5) | ★★★★★ (5/5) | 每段共享 Grid 行防漂移、`20px` 序号中缝、跨栏共享代码块锚点 | 双语并排加序号中缝与跨栏共享代码块；双源对照升级为逐段对齐 Grid |

```mermaid
flowchart TB
  subgraph TrackA["Track A · 领域原生标杆（AI 推理与翻译）"]
    L1["L-01 Claude<br/>零抖动手风琴 & 暖纸面"]
    L2["L-02 DeepSeek / o-series / AI Studio<br/>纵向推理轨道 & 状态节点"]
    L3["L-03 Immersive Translate / DeepL<br/>行间双语样式 & 悬停联动"]
    L4["L-04 LangSmith / Langfuse / Phoenix<br/>层级遥测胶囊 & 宽屏大纲"]
  end

  subgraph TrackB["Track B · 高工艺工程与阅读标杆"]
    L5["L-05 Linear / Raycast<br/>40px 单行顶栏 & Ctrl+K"]
    L6["L-06 Zed / Cursor Aux-Pane<br/>粘性 Turn 头 & 窄屏防换行"]
    L7["L-07 Readwise / Notion<br/>74ch 阅读行宽 & Zen 模式"]
    L8["L-08 VS Code / GitHub Diff<br/>Grid 行同步 & 共享代码锚点"]
  end

  TrackA --> BP["cot-translator v2.2<br/>高工艺布局演进蓝图 (BP-01..BP-08)"]
  TrackB --> BP
```

---

## 2. 八大标杆深度拆解（Deep Teardowns）

---

### Layout 1 · Claude (Anthropic) Extended Thinking + Artifacts Split Canvas

#### 空间解剖与 ASCII 线框
```text
+-----------------------------------+-------------------------------------+
| ← Conversation · 44px quiet bar   | Artifact · Spec / Live Preview  [✕] |
+-----------------------------------+-------------------------------------+
|  ┌─────────────────────────────┐  |                                     |
|  │ ▾ Thought for 11s        [v]│  |  Warm Parchment Canvas (#f5f4ed)    |
|  │   1. Inspecting schema...   │  |  1px hairline ring (0 0 0 1px)      |
|  │   2. Validating edge cases  │  |  Generous 1.68-1.72 reading rhythm  |
|  └─────────────────────────────┘  |                                     |
|                                   |  (Resizable divider w/ drag shield) |
|  Editorial Serif / Sans Answer…   |                                     |
+-----------------------------------+-------------------------------------+
```

#### 视觉与排版工艺
- **纸感表面与克制色阶**：刻意避开刺眼纯白与霓虹渐变，使用暖羊皮纸基底（`#f5f4ed` / `#faf9f5`）搭配微暖橄榄灰中性字阶（`#30302e` → `#5e5d59`）与单一陶土强调色（`#c96442`）。
- **发丝环框深度**：舍弃厚重投影，以 `1px` 发丝边与 `0 0 0 1px` 环框建立杂志式平静层级。
- **语态与工具字体分离**：编辑衬线体承载长篇叙事，无衬线体服务 UI 控件，等宽体承载代码，行高舒展（正文可达 `1.7`）。

#### 交互编排
- **零抖动展开/折叠**：思考手风琴采用 CSS Grid 高度过渡（`grid-template-rows: 0fr → 1fr`）配合更新互斥锁，流式输出与收起切换全程零 CLS 跳动。
- **拖拽隔离盾**：分栏拖拽期间对内嵌视图挂载 `data-pane-dragging="true"` 与 `pointer-events: none`，保证 60fps 顺滑调宽。

#### 可借鉴（What to Adopt）
- 将 `cot-translator` 当前的 `max-height: 118px` 截断式折叠升级为 `grid-template-rows: 0fr → 1fr` 平滑手风琴，折叠态仅展示单行摘要（步号 + 首句摘录 + 状态徽章）。
- 为 `light` / `sepia` 主题引入更柔和的暖中性发丝边，把强调色严格收束在活跃翻译态与焦点环上。

#### 切忌照搬（What to Avoid）
- **不要默认折叠当前最新/正在翻译的思考步**：在 Claude 主对话中思考是辅助配角，而在 `cot-translator` 侧栏画布中，**思考译文本身就是用户打开画布的主角**。
- **不要用不可逆的抽象摘要替代完整思考译文**：摘要只属于折叠标题行，展开后必须 100% 完整呈现译文。

---

### Layout 2 · DeepSeek R1 / ChatGPT o-series / Google AI Studio Thought Stream

#### 空间解剖与 ASCII 线框
```text
+------------------------------------------------------------+
| 🧠 Thought for 14 seconds · 4 steps · 1.2k tokens      [▾] |
+------------------------------------------------------------+
|  │ ● Step 1 · Parse workspace constraints            0.4s  |
|  │   Wait, let me verify the settings schema first...      |
|  │                                                         |
|  │ ● Step 2 · Run tool: read_file(settings.mjs)      0.9s  |
|  │   Checking backward compatibility of theme enum...      |
|  │                                                         |
|  │ ◌ Step 3 · Validating edge cases… (streaming pulse)     |
+------------------------------------------------------------+
```

#### 视觉与排版工艺
- **纵向推理轨道（Vertical Rail）**：通过左侧连续 `1–2px` 垂直引导线与节点圆点串联同回合的多步思考，一眼分辨“第几步思考调用了什么工具、何时进入最终结论”，信息密度远高于相互割裂的圆角卡片。
- **清晰的主次对比**：以低对比度辅助灰、微缩字号与轻缩进区分推理过程与最终回复；Google AI Studio 更进一步在轨道旁以等宽数字标注推理耗时、Token 预算与工具边界。

#### 交互编排
- **流式态到稳态的无痛收敛**：思考进行时头部呈现柔和呼吸光点/闪烁文案（`Thinking…`），完成后就地收敛为静态时长与步数标签，不引发下方内容剧烈跳动。

#### 可借鉴（What to Adopt）
- 在同一 `Turn` 内引入轻量左侧纵向推理轨道与语义状态节点（`translating` 脉冲蓝点 / `ready` 绿点 / `skipped` 灰点 / `error` 红点），增强连续思考的叙事感。
- 在步骤头部以极简 `tabular-nums` 呈现译源、耗时或分段进度（如 `2/3`）。

#### 切忌照搬（What to Avoid）
- **不要过度调暗思考译文正文对比度**：在 `cot-translator` 画布中，译文是主阅读内容，应保持高可读主墨色（`--text`），只对双语对照中的原文副文本及元数据使用弱化灰阶。
- **不要直接裸吐未格式化的原始文本流**：保持我们已实现的 Escape-First 安全结构化 Markdown 渲染。

---

### Layout 3 · Immersive Translate（沉浸式翻译）/ DeepL Pro Bilingual Reading UI

#### 空间解剖与 ASCII 线框
```text
+------------------------------------------------------------+
| [Auto ▾] ⇄ [简体中文 ▾]   [Style: Left-Bar ▾]   [Glossary] |
+------------------------------------------------------------+
|  Inspecting plugin manifest and sidecar discovery paths.   |
|  ┃ 检查插件清单与 Sidecar 发现路径。  ◀ hover 双向联动高亮   |
|  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  |
|  Next, verify PostInvocation hook deduplication logic.     |
|  ┃ 接下来验证 PostInvocation 钩子的去重逻辑。               |
|                                                            |
|  Protected terms: [SidecarApp ×] [Aux-Pane ×] [+ Add]      |
+------------------------------------------------------------+
```

#### 视觉与排版工艺
- **可切换的行间双语风格**：Immersive Translate 广受好评的秘诀在于不强迫单一双语视觉——用户可在**左边框引用（Left-Border Quote）**、**原文弱化（Weakening）**、**虚线下划线/分隔线（Dashed）**与**双栏 PDF 并排**之间按阅读习惯选择。
- **极低 Chrome 侵入**：语言对切换器高度精炼（`源语言 → 目标语言`），DeepL Pro 则把**专业术语表（Glossary）**提升为一级可读芯片而非深埋文本框。

#### 交互编排
- **句段级悬停联动（Hover-Synced Correspondence）**：由于中英/中日译文长度差异可达 30–40%，鼠标悬停在任意译文段时同步轻亮对应原文段（反之亦然），彻底消除双语核对时的眼球寻址疲劳。
- **渐进式无感重译**：切换目标语言后后台渐进更新，不丢失用户当前滚动阅读位置。

#### 可借鉴（What to Adopt）
- 为 `.bilingual-row` 添加悬停整行联动微高亮，并规划 3 套行间双语视觉样式预设（左边框 / 弱化原文 / 虚线分隔）。
- 将顶栏目标语言快切进一步打磨为紧凑胶囊，并在设置抽屉中为 `glossaryTerms` 增加可视化标签芯片预览与快捷增删。

#### 切忌照搬（What to Avoid）
- **不要在密集代码推理流上叠加频繁弹出的划词/悬停浮窗**：会遮挡相邻代码块并制造视觉污染（违背 `N-05`）。

---

### Layout 4 · LangSmith / Langfuse / Arize Phoenix Trace Inspector

#### 空间解剖与 ASCII 线框
```text
+----------------------------------------------------------------------+
| Trace #a1b2c3  [✓ 12 steps] [Cache 83%] [Bing→Google]  [Filter: Err] |
+-------------------------+--------------------------------------------+
| Turn 1 · Check setup    |  Step 3 · PLANNER_RESPONSE                 |
|  ├─ ● Step 1 [read]     |  [Bing · edge] [Cached] [240ms] [Star ★]   |
|  └─ ● Step 2 [final]    |  ────────────────────────────────────────  |
| Turn 2 · Fix regex      |  Structured translated reasoning trace…    |
|  ├─ ● Step 3 [edit]  ◀  |                                            |
|  └─ ✕ Step 4 [err]      |                                            |
+-------------------------+--------------------------------------------+
```

#### 视觉与排版工艺
- **层级执行树与语义遥测胶囊**：将冗长的代理循环组织为 `Turn → Step → Tool` 树状层级，并用高信噪比语义胶囊（组件类型、模型/译源、缓存命中、耗时、成功/报错状态）取代杂乱文本说明。
- **严格等宽数字（`tabular-nums`）**：步号、耗时、缓存命中率与队列计数纵向对齐，一眼扫出异常瓶颈。

#### 交互编排
- **异常快筛与锚点直达**：点击顶部 `Failed` 或左侧异常红点即可秒级定位报错步骤并展开错误详情与重试动作。

#### 可借鉴（What to Adopt）
- 将当前占用一整条顶部空间的 `.telemetry-bar` 精简为底部细条语义微胶囊，并在单卡片 `showMeta` 开启时补充「缓存命中 / 实时翻译」轻量标识。
- 在超宽视口（`>= 1100px`）提供**可选开启**的 `210px` 左侧 Turn/Step 大纲导览轨，解决 30+ 步长会话的跳转痛点。

#### 切忌照搬（What to Avoid）
- **绝不在 `360–480px` 的 IDE Aux-Pane 内强塞左树右详双栏或横向瀑布图**：会严重挤压正文宽度。
- **单卡片徽章严格限额（<= 3 个核心胶囊）**：避免“仪表盘化”元数据噪音淹没思考文本。

---

### Layout 5 · Linear / Raycast（Track B · Chrome 极简精度与命令流）

#### 空间解剖与 ASCII 线框
```text
+------------------------------------------------------------+
| ● [Scope / View ▾]               [Filter] [Cmd+K] [⚙]      | <- 36–40px 单行顶栏
+------------------------------------------------------------+
|  [ ] Row / Step 1  · subtle hairline divider (1px 6% wht)  |
|  [●] Row / Step 2  · active focus-ring + monochrome meta   |
|      +--------------------------------------------------+  |
|      | > Ctrl+K Command Palette (blur 12px, centered)   |  | <- 浮层替代常驻副栏
|      |   Actions: Switch Target Lang · Theme · Export   |  |
|      +--------------------------------------------------+  |
+------------------------------------------------------------+
```

#### 视觉与排版工艺
- **极致 Chrome 预算**：主顶栏严格压缩在 `36–44px`（占 860px 视口仅 `~4–5%`），次级操作全部收敛至 `Ctrl+K / Cmd+K` 命令面板或按需展开的筛选抽屉。
- **单色阶梯 + 手术刀式强调色**：深色模式采用分层曜石表面（`#08090a → #0f1011 → #18191a`）、4 级无彩色文字梯度，零厚重阴影，仅靠 `1px solid rgba(255,255,255,0.06)` 发丝线划分边界，并把唯一强调色留给当前焦点与活跃状态点。

#### 交互编排
- **命令优先（Command-First）**：`Ctrl+K` 模糊搜索即可执行切语种、切主题、双语版式、全折叠、导出与清缓存，同时配有等宽 `<kbd>` 提示。

#### 可借鉴（What to Adopt）
- 将 `cot-translator` 当前的 **3 层常驻顶栏**（`.topbar` + `.subbar` + `.telemetry-bar`）收敛为 **40px 单行主栏 + 可折合搜索筛选抽屉**，并引入零依赖 `Ctrl+K / Cmd+K` 命令面板——在 `360px` 窄侧栏中直接释放 **`80–130px`** 纵向阅读高度！
- 深色模式卡片去除多余投影，改用更纯净的 `1px rgba(255,255,255,0.06)` 发丝线，并将顶栏路径胶囊收束为“单色底 + 语义小圆点”。

#### 切忌照搬（What to Avoid）
- **不要把「目标翻译语言」或「译文/双语/原文」视图切换隐藏进 `Ctrl+K`**：这两项高频主权控件必须始终一键直达，照顾非快捷键用户。
- **不要将超低对比度灰（如 `#62666d`）用于译文或双语原文正文**：极暗灰仅限时间戳与辅助元数据。

---

### Layout 6 · Zed / Cursor Agent Side-Pane（Track B · 窄侧栏人体工学与渐进时间线）

#### 空间解剖与 ASCII 线框
```text
+----------------------------------+  <- 320px–420px Aux Sidebar
| ▾ Turn 2 · Fix chunker regex     |  <- position: sticky; top: 0
+----------------------------------+
| │ ● Step 4  [Read] [Edit]  1.2s  |  <- 单行紧凑工具胶囊
| │   Translated reasoning prose…  |     + 纵向时间轨道
| │   ▸ [Collapsed] Step 3 (840ch) |  <- 已完成步自动收起为单行
| │                                |
| │ ○ Step 5  ✨ Translating 2/3…  |  <- 活跃流式节点
+----------------------------------+
| [↓ 2 new steps]   [● Bing · 12]  |  <- 底部细状态条
+----------------------------------+
```

#### 视觉与排版工艺
- **专为 `320–420px` 侧栏打磨**：`32–36px` 超薄顶栏 + `26px` 底部细状态条 + `<=12px` 左右留白，寸土必争地把宽度让给正文。
- **窄屏防撑爆纪律**：所有 flex 子节点强制 `min-width: 0`，长文件路径/标识符应用 `overflow-wrap: anywhere`，`<pre>` 代码块严格内部横向滚动，绝不把卡片边框顶出视口。

#### 交互编排
- **粘性回合头（Sticky Turn Header）**：`position: sticky; top: 0` 让用户滚动浏览一个包含 8 步推理的 Turn 时，始终清楚 AI 正在回答哪一条提问。
- **窄屏动作收敛**：在窄宽侧栏下通过悬停/聚焦显露次级按钮，或收拢进 `⋯` 溢出菜单，同时始终保留「折叠/展开」与「视图切换」一键可达。

#### 可借鉴（What to Adopt）
- 将 `.turn-divider` 升级为带微毛玻璃的 `position: sticky; top: 0` 粘性锚点。
- 修复 `360px` 宽下 `.step-head` 5–7 个按钮换行成 2–3 行的问题：窄屏保留核心动作并把次级动作收敛到 hover/focus 或 `⋯` 弹出菜单。
- 折叠态卡片收敛为干净的 **`32–36px` 单行摘要条**（步号 + 首句摘录 + 状态徽章）。

#### 切忌照搬（What to Avoid）
- **不要只折叠正文却留下冗长多行头部/工具参数**（Zed 窄屏已知痛点）。
- **不要破坏性删减历史推理步**：历史步骤只能折叠，不能丢弃，随时一键还原全文。

---

### Layout 7 · Readwise Reader / Notion-Class Reading Canvas（Track B · 无干扰纸感阅读列）

#### 空间解剖与 ASCII 线框
```text
+------------------------------------------------------------+
| [Quiet translucent topbar — Zen mode collapses sub-bars]   |
+------------------------------------------------------------+
|         |                                        |         |
|  margin |  Centered Reading Column (max 68-74ch) |  margin |
|  ★ pin  |  Generous line-height (1.68–1.78)      |  gutter |
|  rail   |  Warm Sepia / Alabaster surface        |         |
|         |  Soft highlighter <mark> tint          |         |
+------------------------------------------------------------+
```

#### 视觉与排版工艺
- **黄金阅读行宽（`60–74ch`）**：在 `>= 900px` 宽屏窗口中，将单列长文居中并限制最大字符宽度，彻底避免 `1280px` 通栏 `120–140ch` 超长行带来的视线回扫迷失。
- **纸感护眼与边缘书签**：温润纸色 + 柔和荧光笔高亮（`rgba(217,119,6,0.22)`）+ 不引起文字重排的边缘星标线。

#### 交互编排
- **Zen 专注模式（`z` 键）**：一键收起副栏与遥测条，让纯阅读画布占比跃升至 `> 94%`，同时完整保留防抢滚锁（`#jumpLatestPill`）。

#### 可借鉴（What to Adopt）
- 在 `styles.css` 为单列阅读模式（`translated` / `original` / `stacked`）施加自适应行宽上限：`.steps-list { max-width: 74ch; margin-inline: auto; width: 100%; }`；而在 `side_by_side` 双语并排或 `dual_compare` 双源对照时自动放宽至 `max-width: 120ch`。
- 新增 `z` 快捷键切换 Zen 阅读专注态。

#### 切忌照搬（What to Avoid）
- **不要采用翻页/分页式电子书布局**：与实时流式抵达的 AI 思维链模型根本冲突。
- **不要对中英混排且高密度含代码的思维链强制默认重衬线字体**：保持清晰无衬线/CJK + 锐利等宽代码栈。

---

### Layout 8 · VS Code (Monaco) / GitHub Synchronized Split Diff（Track B · 块级同步分栏与中缝对齐）

#### 空间解剖与 ASCII 线框
```text
+------------------------------------------------------------------+
| Step 3 · Bilingual Parallel / Dual-Compare                       |
+------------------------------+---+-------------------------------+
| [Translated / Primary]       | # | [Original / Secondary]        |
+------------------------------+---+-------------------------------+
| ¶1 我们需要先检查设置校验…    | 1 | ¶1 We need to inspect the     | <- CSS Grid 同行
|    （hover 同步高亮左右两格） |   |    settings validation first… |    零漂移等高对齐
+------------------------------+---+-------------------------------+
| ```js                        | 2 | ```js                         | <- 共享跨栏代码锚点
| const x = normalize(raw);    |   | const x = normalize(raw);     |    (grid-column:1/-1)
| ```                          |   | ```                           |    省去 50% 重复占位
+------------------------------+---+-------------------------------+
| ¶2 接下来验证回退链行为。     | 3 | ¶2 Next, verify fallback…     |
+------------------------------+---+-------------------------------+
```

#### 视觉与排版工艺
- **CSS Grid 逐段行同步（零 JS 滚动互搏）**：中文译文通常比英文原文短 ~35%，独立双滚动条必然垂直漂移；用每个对齐段落共享一行 `grid-template-columns: minmax(0, 1fr) 20px minmax(0, 1fr)`，由浏览器布局引擎自动补齐高度，原生兼容 `Ctrl+F` 与 Smart Scroll-Lock。
- **序号中缝 + 共享代码块锚点**：中央 `20px` 细缝显示等宽段号（`1`, `2`, `3`）；当原文与译文为同一未变围栏代码块时，跨两栏合并渲染（`grid-column: 1 / -1`），瞬间消除双倍重复代码噪音。

#### 交互编排
- **悬停联动与响应式退化**：鼠标滑过任意段落行同时柔亮左右两格与中缝序号；视口 `< 520px` 时确定性退化为上下堆叠。

#### 可借鉴（What to Adopt）
- 增强 `.bilingual-layout-side_by_side .bilingual-row`：引入 `20px` 居中序号中缝与 `.bilingual-row:hover` 联动微底色。
- 在 `renderBilingual()` 中识别 `original.trim() === translated.trim()` 的纯代码块分片，应用 `grid-column: 1 / -1` 作为跨栏共享代码锚点。
- 将双源对照（`.dual-grid`）从两个整块独立列升级为按 `primary.segments[i]` / `secondary.segments[i]` 逐段对齐的 Grid 行（段数不一致时优雅回退整列对照），并预留可选拖拽比例变量 `--split-ratio`。

#### 切忌照搬（What to Avoid）
- **绝不创建两个独立滚动容器并用 JS 监听 `scrollTop` 互相驱动**：极易引发滚动回声抖动、破坏浏览器原生搜索与防抢滚锁。
- **绝不套用红/绿 Git Diff 背景色**：双语译文与双源对照表达的是“等价对照”而非“增删变更”，应使用中性发丝边与柔和悬停强调。

---

## 3. 现状横向诊断：当前 `cot-translator` (v2.1) vs 8 大顶级标杆

刚刚完成升级的 `cot-translator`（v2.1）已经在多语言双轨主权（5 套 UI 语种 + 12 语种预设 + 多脚本跳过）、4 套语义主题（含护眼 `sepia`）、XSS 安全富排版、RTL 阿拉伯语适配、Smart Scroll-Lock 与键盘快捷键上打下了极高水准的基础。但对照上述 8 大世界级标杆，仍存在 **6 个高杠杆结构性差距**：

| 差距 ID | 现状瓶颈（精确文件/行号） | 实测表现 | 对标标杆 |
|---|---|---|---|
| **GAP-01** | **3 层常驻顶栏占高过大**<br/>`index.html:13-97`；`styles.css:164-174, 344-353, 451-461` | `.topbar` (~46px) + `.subbar` (~38px) + `.telemetry-bar` (~34px) 在桌面占 **~118px**；在 `360px` 窄 Aux-Pane 触发 `flex-wrap` 后膨胀至 **160–210px（吃掉 20–25% 视口！）**。 | L-05 Linear、L-06 Zed、L-07 Readwise |
| **GAP-02** | **宽屏单列正文无行宽上限**<br/>`styles.css:563-567` | `.steps-list` 在 `1280px` 宽屏纯译文/堆叠双语模式下通栏铺满（单行 `115–140ch`），长篇思考阅读视线回扫疲劳。 | L-07 Readwise、L-01 Claude |
| **GAP-03** | **回合分割线不粘性 & 缺少纵向推理轨道**<br/>`styles.css:569-594`；`app.js:750` | `.turn-divider` 一滚动即消失，长回合中丢失当前提问上下文；各步骤为孤立圆角盒，缺少同回合纵向推理连接线。 | L-02 DeepSeek、L-04 LangSmith、L-06 Zed |
| **GAP-04** | **窄屏卡片头拥挤换行 & 折叠态仍然过高**<br/>`styles.css:640-685, 713-726`；`app.js:835` | `.step-head` 在每张卡片平铺 5–7 个按钮 + 多徽章，`360px` 下换行成 2–3 行；折叠态以 `max-height: 118px` + 展开条呈现（总高 ~180px），未能收敛为 `36px` 单行摘要。 | L-01 Claude、L-06 Zed |
| **GAP-05** | **双语并排缺悬停中缝与共享代码锚点 & 双源对照垂直漂移**<br/>`app.js:402, 808`；`styles.css:835-894` | 并排双语缺少悬停整行高亮与段号中缝，且未变代码块在左右两栏重复占 2× 空间；`.dual-grid` 仅是两块整栏 `.dual-pane`，长段落对照时会严重上下错位。 | L-03 Immersive Translate、L-08 VS Code Diff |
| **GAP-06** | **缺少 `Ctrl+K` 命令面板与 `z` 键 Zen 专注模式**<br/>`index.html:62-72`；`app.js` | 高频进阶操作（切换双语版式、全折叠、清缓存、切语种、切主题）仍高度依赖常驻工具条占位或进入设置抽屉。 | L-05 Linear、L-07 Readwise |

---

## 4. 下一代布局演进蓝图（`v2.2` Roadmap）

下表将 8 大标杆的精华沉淀为 **8 项按优先级排序、零外部依赖、100% 兼容现有配置与 API 的 `v2.2` 布局升级任务**，并全部回溯映射到既有使用性优化对象集合（`O-*`）：

| 蓝图 ID | 优先级 | 演进项 | 回溯映射 `O-*` | 标杆来源 | 具体 CSS / DOM 规格 | 预期收益 |
|---|---|---|---|---|---|---|
| **BP-01** | **P0** | **40px 单行主栏 + 可折合搜索筛选抽屉 + 26px 底部遥测细条** | `O-OPS-01`, `O-OBS-01`, `O-AES-01` | L-05, L-06 | 主 `.topbar` 仅保留状态点、视图分段、紧凑 `→ 目标语 ▾` 胶囊、搜索筛选开关与设置图标；`/` 或筛选按钮滑出 `.subbar + #filterBar`；被动引擎/缓存遥测迁至底部 `26px` `.status-footer`。 | 默认顶部 Chrome 从 `118–210px` 降至 **`40px`**，窄侧栏净增 **`80–170px`** 正文可视区。 |
| **BP-02** | **P0** | **自适应阅读行宽上限（74ch / 120ch）+ Zen 专注模式（`z`）** | `O-AES-02`, `O-OPS-04`, `O-OPS-03` | L-07, L-01 | 单列模式设置 `.steps-list { max-width: 74ch; margin-inline: auto; width: 100%; }`；双语并排或双源对照自动放宽至 `120ch`；按 `z` 切换 `data-zen="1"` 隐去非核心工具栏。 | 消除宽屏通栏眼动疲劳；Zen 模式释放 `> 94%` 纯净阅读画布。 |
| **BP-03** | **P0** | **悬停联动中缝双语 + 跨栏共享代码锚点 + 逐段对齐双源对照** | `O-PREF-02`, `O-AES-03`, `O-AES-04` | L-03, L-08 | 并排 `.bilingual-row` 升级为 `grid-template-columns: minmax(0,1fr) 20px minmax(0,1fr)`（中缝显示 `#1, #2` 标号）并增加 `:hover` 联动底色；纯代码块同文分片以 `grid-column: 1 / -1` 跨栏共享；`.dual-grid` 逐段 zip 对齐 `primary.segments[i]` 与 `secondary.segments[i]`。 | 双语与双源对照彻底零垂直漂移；共享代码区纵向节省 50% 空间。 |
| **BP-04** | **P1** | **粘性 Turn 分割头 + 回合内纵向推理时间轴轨道** | `O-OBS-01`, `O-OBS-02`, `O-AES-04` | L-02, L-04, L-06 | `.turn-divider` 设为 `position: sticky; top: 0; z-index: 10; backdrop-filter: blur(8px)`；同回合卡片左侧增加 `1px` 连续纵向时间轨道与语义状态节点圆点。 | 长回合滚动全程不丢提问上下文，推理链条一目了然。 |
| **BP-05** | **P1** | **零抖动 `36px` 单行摘要折叠 + 窄屏卡片动作溢出收敛** | `O-OPS-02`, `O-PREF-02`, `O-AES-04` | L-01, L-06 | 用 `grid-template-rows: 0fr → 1fr` 替代 `max-height: 118px` 截断，折叠后仅占单行 `36px`（步号 + 首句摘录 + 状态徽章）；`<=460px` 视口下仅常显折叠与视图切换，Copy/Star/Retranslate 在 hover/focus 或 `⋯` 菜单中呈现。 | 折叠卡片高度缩减 ~75%，彻底根治 `360px` 侧栏卡片头多行换行。 |
| **BP-06** | **P1** | **零依赖模糊命令面板（`Ctrl+K` / `Cmd+K`）** | `O-OPS-01`, `O-OPS-04`, `O-A11Y-02` | L-05 | 居中毛玻璃 `role="dialog"` 浮层，支持键盘上下/回车/Esc 快速切换 12 语种、4 主题、双语版式、Zen 模式、全折叠、导出 MD 与清缓存。 | 高阶用户亚秒级操作闭环，同时保持界面零冗余按钮。 |
| **BP-07** | **P2** | **行间双语视觉样式预设 & 可视化术语表标签芯片** | `O-PREF-02`, `O-PREF-03`, `O-AES-01` | L-03 | 为堆叠双语提供 3 套风格预设（左边框引用 / 弱化原文 / 虚线分隔）；在设置抽屉中将 `glossaryTerms` 渲染为可增删芯片标签。 | 满足个性化阅读审美，降低专业术语保护的维护成本。 |
| **BP-08** | **P2** | **宽屏可选左侧 Turn/Step 大纲导览轨（`>=1100px`）** | `O-OBS-01`, `O-OPS-04` | L-04 | 在宽屏模式提供默认关闭、按需展开的 `210px` 左侧大纲轨，列出各 Turn 标题及 Step 状态圆点（已译/星标/报错），支持点击锚点直达。 | 30+ 步马拉松式代理会话秒级跳转定位，且不增加窄侧栏任何负担。 |

---

### 落地建议与验证基线
- **分期策略**：第一批优先落地 **P0 三件套（`BP-01` 顶栏压缩 + `BP-02` 黄金行宽与 Zen + `BP-03` 双语/双源同步对齐）**，单轮即可将 `360px` 窄侧栏可读面积提升 15% 以上，并将 `1280px` 宽屏阅读与对照质感拉齐至 Linear / Readwise / VS Code 级别；随后第二批推进 **P1（`BP-04`–`BP-06`）**。
- **验收标准**：在 `360×800`（模拟 Antigravity 窄 Aux-Pane）与 `1280×860`（宽屏双栏）双视口下通过无头浏览器实拍验收，确认零水平溢出、零控制台报错、顶栏默认高度 `<= 44px`、RTL 阿拉伯语与 LTR 跨栏共享代码块渲染无错位、以及全部 `tests/verify.mjs` 回归 100% 通过。
