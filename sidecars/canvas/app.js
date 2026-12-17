(() => {
  const POLL_FAST_MS = 650;
  const POLL_IDLE_MS = 1400;
  const POLL_HIDDEN_MS = 4000;
  const THEME_CYCLE = ['auto', 'dark', 'light', 'sepia'];
  const THEME_ICONS = { auto: '◐', dark: '☾', light: '☀', sepia: '📜' };
  const VIEW_CYCLE = ['translated', 'bilingual', 'original'];

  // Zero-restart hot-reload fallback: full zh-CN & en dictionaries if /i18n-ui.js is 404
  const FALLBACK_DICTS = {"zh-CN":{"app.title":"思考翻译画布","status.working":"正在翻译（{active} 进行中 / {queued} 排队）","status.running":"会话运行中","status.idle":"待机中","paths.sidebar":"侧边栏画布","paths.step":"单步内联","paths.turn":"回合汇总","paths.md":"MD归档","paths.off":"全部路径已暂停","paths.clickHint":"点击配置多路径输出叠加","view.aria":"视图模式","view.translated":"译文","view.bilingual":"双语","view.original":"原文","quick.targetLangTitle":"快速切换目标翻译语言","quick.uiLangTitle":"切换界面显示语言","quick.themeTitle":"切换主题（当前：{theme}）","theme.auto":"跟随系统","theme.dark":"深炭编辑室","theme.light":"晨白纸感","theme.sepia":"暖纸编辑室","btn.settings":"设置","btn.settingsTitle":"打开语言、外观、多路径与翻译引擎设置","conv.selectTitle":"选择监听的会话","conv.autoFollow":"自动跟随当前对话","search.placeholder":"筛选思考内容… (/)","btn.translateAll":"全译","btn.translateAllTitle":"翻译本会话全部未翻译步骤","btn.exportNow":"导出","btn.exportNowTitle":"立即导出双语 Markdown","btn.foldAll":"全折叠","btn.expandAll":"全展开","btn.foldAllTitle":"折叠或展开所有思考步骤","btn.shortcutsTitle":"键盘快捷键 (?)","shortcuts.title":"键盘快捷键","shortcuts.search":"聚焦搜索框","shortcuts.view":"切换 译文 / 双语 / 原文","shortcuts.nav":"上 / 下一张思考卡片","shortcuts.esc":"关闭抽屉或清空搜索","shortcuts.help":"显示 / 隐藏快捷键说明","filter.all":"全部","filter.starred":"★ 星标","filter.untranslated":"未译","filter.failed":"失败","engine.dual":"双源对照","engine.fallback":"回退链","engine.single":"单引擎","telemetry.steps":"{total} 步","telemetry.translated":"已译 {done}","telemetry.failed":"失败 {failed}","telemetry.cache":"缓存 {count}","empty.icon":"译","empty.title":"等待捕获思考过程…","empty.desc":"当模型生成思考步骤时，这里会自动按步骤实时翻译并展示。点击右上角「设置」可自由配置语言、阅读外观、多路径输出与翻译源策略。","empty.filteredTitle":"没有匹配的思考步骤","empty.filteredDesc":"尝试调整筛选条件或清空搜索关键词。","paused.text":"侧边栏画布自动翻译已暂停（其他已开启的内联 / 导出路径仍正常工作）。","paused.enable":"立即启用","jump.newSteps":"↓ {count} 条新思考 · 回到最新","jump.latest":"↓ 回到最新","card.turn":"回合 {n}","card.step":"步骤 {n}","card.toolPrefix":"工具: {tools}","card.primarySource":"主源","card.secondarySource":"副源","card.badge.translating":"翻译中…","card.badge.pending":"排队中","card.badge.error":"失败","card.badge.skipped":"已是目标语言","card.badge.idle":"未翻译","card.msg.pending":"排队等待翻译中…","card.msg.translating":"正在通过 {provider} 翻译{progress}…","card.msg.progress":"（第 {done}/{total} 段）","card.msg.error":"翻译失败：{error}","card.msg.unknownError":"未知错误","card.act.translate":"翻译","card.act.retry":"重试","card.act.retranslate":"重译","card.act.retranslateTitle":"忽略缓存重新翻译","card.act.copy":"复制","card.act.copied":"已复制","card.act.copyTitle":"复制当前视图内容","card.act.starTitle":"星标收藏此步骤","card.act.unstarTitle":"取消星标","card.act.collapseTitle":"折叠此步骤","card.act.expandTitle":"展开此步骤","card.act.viewTranslated":"译文","card.act.viewBilingual":"双语","card.act.viewOriginal":"原文","card.act.cycleViewTitle":"切换本卡片视图（译文 / 双语 / 原文）","card.showFull":"展开完整思考（{chars} 字）","card.collapseBack":"收起长文","drawer.title":"偏好与翻译引擎设置","drawer.sub":"侧边栏画布与 Hook 共享配置，保存后立即生效","drawer.closeAria":"关闭设置","drawer.dirty":"有未保存修改","drawer.discard":"放弃","drawer.save":"保存并生效","sec.langStyle":"1. 语言与翻译风格","sec.appearance":"2. 阅读体验与外观","sec.paths":"3. 多路径输出叠加（可任意组合开启）","sec.engines":"4. 翻译引擎与故障回退","sec.cacheReset":"5. 历史清理、共享缓存与恢复默认","set.uiLang":"界面显示语言","set.uiLangAuto":"跟随目标语言（自动）","set.targetLang":"目标翻译语言","set.sourceLang":"源思考语言","set.sourceAuto":"自动检测 (auto)","set.customLangOpt":"自定义 BCP-47 标签…","set.customLangPlaceholder":"例如 it、th、id、nl","set.skipIfTarget":"思考已是目标语言时自动跳过翻译","set.translationStyle":"翻译风格（LLM 引擎生效）","set.style.literal":"严谨直译（忠实推理细节）","set.style.fluent":"自然流畅（符合目标语习惯）","set.style.concise":"提炼精简（压缩冗余叙述）","set.glossary":"专业术语保留表（逗号或换行分隔，原样不译）","set.glossaryPlaceholder":"例如 Antigravity, Sidecar, PostInvocation, CoT","set.theme":"主题配色","set.theme.auto":"跟随系统 (Auto)","set.theme.dark":"深炭编辑室 (Dark Atelier)","set.theme.light":"晨白纸感 (Light Paper)","set.theme.sepia":"暖纸编辑室 (Warm Parchment)","set.fontScale":"阅读字号与韵律","set.font.compact":"紧凑（高信息密度）","set.font.comfortable":"舒适（推荐）","set.font.relaxed":"宽松（长文护眼）","set.bilingualLayout":"双语对照版式","set.layout.stacked":"上下逐段对照","set.layout.sideBySide":"左右双栏并排（宽屏）","set.defaultView":"默认展示视图","set.view.translated":"纯译文","set.view.bilingual":"双语对照","set.view.original":"默认原文（按需切译文）","set.autoCollapse":"超长思考自动折叠阈值（字符，0 为关闭）","set.followScroll":"自动跟随活跃会话 / 滚到底部","set.follow":"跟随会话","set.autoScroll":"自动滚底","set.showMeta":"显示模型与工具标签","path1.title":"路径 1 · 侧边栏翻译画布（Aux Pane）","path1.desc":"异步后台翻译，零阻塞 Agent，支持双语对照、双引擎对比与历史回溯。","path1.autoTranslate":"自动翻译新思考步骤","path2.title":"路径 2 · 主聊天流内联（每步推理后）","path2.desc":"通过 PostInvocation Hook 在主对话区追加仅用户可见的译文卡片，模型不可见、零上下文污染。","path2.format":"内联卡片格式","path2.skipTools":"仅在最终回复步注入（跳过工具调用中间步）","path2.timeoutMin":"超时上限 (ms) / 最短字数","path3.title":"路径 3 · 主聊天流内联（回合结束汇总）","path3.desc":"工具循环期间零阻塞，仅在回复结束时将本回合思考汇总内联到对话流。","path3.scope":"汇总范围","path3.scopeAll":"本回合所有思考步骤","path3.scopeLatest":"仅最后一步思考","path3.format":"内联格式","path3.dedupe":"与路径 2 叠加时自动去重","path3.timeout":"汇总超时预算 (ms)","path4.title":"路径 4 · 本地双语 Markdown 归档","path4.desc":"自动将每步译文同步写入本地 .md 文件，方便沉淀复盘。","path4.outDir":"导出目录（留空则保存到插件数据目录 exports/）","path4.outDirPlaceholder":"例如 ~/notes/cot-logs","path4.includeOriginal":"归档同时保留原文","fmt.quote":"Markdown 引用卡片","fmt.bilingual":"双语对照","fmt.compact":"精简摘要（≤420字）","eng.mode":"多源调度策略","eng.mode.fallback":"多源自动故障回退链","eng.mode.primary":"仅使用主引擎（严格单源）","eng.mode.dual":"画布双源同步对照","eng.primary":"主翻译引擎","eng.secondary":"副翻译引擎（并排对照）","eng.priority":"引擎优先级与连通测试（回退链按此顺序尝试已就绪引擎）","eng.test":"测试","eng.testRunning":"正在测试 {provider} 连通性…","eng.testOk":"{provider} 连通正常（{ms}ms）","eng.testSample":"样例译文：{sample}","eng.testErr":"{provider} 测试失败（{ms}ms）：{error}","eng.ready":"✓ 已就绪","eng.noKey":"（未配 Key）","eng.dsTitle":"DeepSeek API 配置","eng.oaTitle":"自定义 OpenAI 兼容接口（Ollama / 千问 / Gemini / OpenRouter）","eng.advTitle":"高级：免密端点、切块上限与 LLM 提示词","eng.displayName":"显示名称","eng.apiKeyHintDs":"API Key（本地 0600 权限存储；留空则读取环境变量 {env}）","eng.apiKeyHintOa":"API Key（本地 Ollama/vLLM 可留空）","eng.keySaved":"已保存 ({masked})，输入新 Key 覆盖","eng.keyEnv":"已检测到环境变量 Key","eng.keyClear":"清除","eng.envMaxTokens":"环境变量名 / Max Tokens","eng.maxChars":"单段切块上限（字符）","eng.timeouts":"免密超时 / LLM 超时 (ms)","eng.customPrompt":"LLM 系统提示词（支持 {{targetLanguage}}）","eng.resetPrompt":"恢复默认","cache.stats":"持久翻译缓存：{entries} 条（{kb} KB）","cache.hint":"侧边栏画布与主对话流 Hook 共用同一缓存，避免重复调用。","cache.clearBtn":"清空翻译缓存","cache.resetBtn":"恢复默认偏好","cache.resetHint":"恢复默认设置时会保留已存储的 API Key。","toast.saved":"设置已保存并立即生效","toast.saveFailed":"保存失败：{error}","toast.queued":"已入队 {count} 个步骤","toast.allDone":"当前步骤均已翻译或正在队列中","toast.triggerFailed":"触发失败：{error}","toast.exported":"已导出 {count} 步 → {path}","toast.exportFailed":"导出失败：{error}","toast.sidebarEnabled":"已重新启用侧边栏画布","toast.copied":"已复制步骤 {step} 内容","toast.copyFailed":"复制失败（剪贴板受限）","toast.retranslating":"正在重新翻译步骤 {step}…","toast.translating":"已开始翻译步骤 {step}…","toast.reqFailed":"请求失败：{error}","toast.testing":"正在测试 {provider}…","toast.testStartFailed":"测试启动失败：{error}","toast.keyMarkedClear":"已标记清除 Key，点击「保存并生效」确认","toast.cacheCleared":"已清空翻译缓存（移除 {count} 个分片）","toast.resetDone":"已恢复默认偏好设置","toast.targetChanged":"目标翻译语言已切换为 {lang}","toast.uiLangChanged":"界面语言已切换","toast.themeChanged":"主题已切换为：{theme}","toast.zenOn":"已进入专注阅读模式（按 z 退出）","toast.zenOff":"已退出专注阅读模式","toast.layoutChanged":"双语版式已切换为：{layout}","btn.toolsToggleTitle":"展开 / 收起会话、搜索与筛选工具栏 (/)","btn.cmdPaletteTitle":"打开命令面板 (Ctrl+K / ⌘K)","btn.zenExit":"退出专注 · z","shortcuts.zen":"切换专注阅读模式 (Zen)","shortcuts.cmdk":"打开全局命令面板","card.act.moreTitle":"更多卡片操作","card.sharedCode":"共享代码块","cmd.placeholder":"输入命令、语言、主题或操作…","cmd.empty":"没有匹配的命令","cmd.group.actions":"快捷操作","cmd.group.view":"视图与版式","cmd.group.theme":"主题配色","cmd.group.targetLang":"切换目标翻译语言","cmd.group.uiLang":"切换界面语言","cmd.act.zen":"切换专注阅读模式 (Zen)","cmd.act.toolsDrawer":"展开 / 收起搜索与筛选栏","cmd.act.bilingualLayout":"切换双语版式（上下 ↔ 左右并排）","cmd.act.foldAll":"全部折叠 / 全部展开步骤","cmd.act.translateAll":"翻译本会话全部未翻译步骤","cmd.act.exportNow":"立即导出双语 Markdown","cmd.act.settings":"打开完整设置抽屉","cmd.act.clearCache":"清空共享翻译缓存","provider.bing":"Bing (Edge 免密)","provider.google":"Google (免密)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"自定义 OpenAI 兼容接口","btn.clearHistory":"清空","btn.clearHistoryTitle":"清空当前画布历史（仅显示此后新思考，可一键恢复）","history.clearedBanner":"已清空 {count} 条历史思考（不删除原始会话日志）","history.restoreBtn":"恢复显示","history.limitNotice":"已按上限隐藏较早的 {trimmed} 条思考（当前上限：{limit} 条，设为 0 则不限）","set.maxRetainedSteps":"画布保留条数上限（0 = 不限）","set.maxRetainedStepsHint":"默认 0 为不限制条数；填入 50~10000 可仅保留最近 N 条思考步骤","history.stats":"当前画布：{visible} 步（已隐藏 {hidden} 步 · 本地归档 {archives} 份）","history.sectionHint":"清空画布仅记录断点、不删除 Antigravity 原始对话日志，随时可一键恢复；清理全部会同时移除已追踪记录、翻译缓存与本地导出归档。","history.clearCurrentBtn":"清空当前画布","history.restoreHistoryBtn":"恢复 {count} 条已隐藏历史","history.clearAllBtn":"清理全部历史与缓存","cmd.act.clearCurrentHistory":"清空当前画布历史（仅看新思考）","cmd.act.restoreHistory":"恢复当前画布已隐藏的历史思考","cmd.act.clearAllHistory":"清理全部历史记录、导出与缓存","toast.historyClearedCurrent":"已清空当前画布（隐藏 {count} 条历史，可随时恢复）","toast.historyClearedAll":"已清理全部历史（会话 {convs} · 归档 {exports} · 缓存分片 {cache}）","toast.historyRestored":"已恢复显示全部历史思考步骤","toast.historyClearFailed":"清理失败：{error}"},"zh-TW":{"app.title":"思考翻譯畫布","status.working":"正在翻譯（{active} 進行中 / {queued} 排隊）","status.running":"對話執行中","status.idle":"待命中","paths.sidebar":"側邊欄畫布","paths.step":"單步內聯","paths.turn":"回合彙總","paths.md":"MD歸檔","paths.off":"全部路徑已暫停","paths.clickHint":"點擊設定多路徑輸出疊加","view.aria":"檢視模式","view.translated":"譯文","view.bilingual":"雙語","view.original":"原文","quick.targetLangTitle":"快速切換目標翻譯語言","quick.uiLangTitle":"切換介面顯示語言","quick.themeTitle":"切換主題（目前：{theme}）","theme.auto":"跟隨系統","theme.dark":"深炭編輯室","theme.light":"晨白紙感","theme.sepia":"暖紙編輯室","btn.settings":"設定","btn.settingsTitle":"開啟語言、外觀、多路徑與翻譯引擎設定","conv.selectTitle":"選擇監聽的對話","conv.autoFollow":"自動跟隨目前對話","search.placeholder":"篩選思考內容… (/)","btn.translateAll":"全譯","btn.translateAllTitle":"翻譯本對話全部未翻譯步驟","btn.exportNow":"匯出","btn.exportNowTitle":"立即匯出雙語 Markdown","btn.foldAll":"全摺疊","btn.expandAll":"全展開","btn.foldAllTitle":"摺疊或展開所有思考步驟","btn.shortcutsTitle":"鍵盤快捷鍵 (?)","shortcuts.title":"鍵盤快捷鍵","shortcuts.search":"聚焦搜尋框","shortcuts.view":"切換 譯文 / 雙語 / 原文","shortcuts.nav":"上 / 下一張思考卡片","shortcuts.esc":"關閉抽屜或清空搜尋","shortcuts.help":"顯示 / 隱藏快捷鍵說明","filter.all":"全部","filter.starred":"★ 星標","filter.untranslated":"未譯","filter.failed":"失敗","engine.dual":"雙源對照","engine.fallback":"回退鏈","engine.single":"單引擎","telemetry.steps":"{total} 步","telemetry.translated":"已譯 {done}","telemetry.failed":"失敗 {failed}","telemetry.cache":"快取 {count}","empty.icon":"譯","empty.title":"等待擷取思考過程…","empty.desc":"當模型產生思考步驟時，這裡會自動按步驟即時翻譯並呈現。點擊右上角「設定」可自由配置語言、閱讀外觀、多路徑輸出與翻譯源策略。","empty.filteredTitle":"沒有符合的思考步驟","empty.filteredDesc":"請嘗試調整篩選條件或清空搜尋關鍵字。","paused.text":"側邊欄畫布自動翻譯已暫停（其他已開啟的內聯 / 匯出路徑仍正常運作）。","paused.enable":"立即啟用","jump.newSteps":"↓ {count} 條新思考 · 回到最新","jump.latest":"↓ 回到最新","card.turn":"回合 {n}","card.step":"步驟 {n}","card.toolPrefix":"工具: {tools}","card.primarySource":"主源","card.secondarySource":"副源","card.badge.translating":"翻譯中…","card.badge.pending":"排隊中","card.badge.error":"失敗","card.badge.skipped":"已是目標語言","card.badge.idle":"未翻譯","card.msg.pending":"排隊等待翻譯中…","card.msg.translating":"正在透過 {provider} 翻譯{progress}…","card.msg.progress":"（第 {done}/{total} 段）","card.msg.error":"翻譯失敗：{error}","card.msg.unknownError":"未知錯誤","card.act.translate":"翻譯","card.act.retry":"重試","card.act.retranslate":"重譯","card.act.retranslateTitle":"忽略快取重新翻譯","card.act.copy":"複製","card.act.copied":"已複製","card.act.copyTitle":"複製目前檢視內容","card.act.starTitle":"星標收藏此步驟","card.act.unstarTitle":"取消星標","card.act.collapseTitle":"摺疊此步驟","card.act.expandTitle":"展開此步驟","card.act.viewTranslated":"譯文","card.act.viewBilingual":"雙語","card.act.viewOriginal":"原文","card.act.cycleViewTitle":"切換本卡片檢視（譯文 / 雙語 / 原文）","card.showFull":"展開完整思考（{chars} 字）","card.collapseBack":"收合長文","drawer.title":"偏好與翻譯引擎設定","drawer.sub":"側邊欄畫布與 Hook 共用設定，儲存後立即生效","drawer.closeAria":"關閉設定","drawer.dirty":"有未儲存變更","drawer.discard":"捨棄","drawer.save":"儲存並生效","sec.langStyle":"1. 語言與翻譯風格","sec.appearance":"2. 閱讀體驗與外觀","sec.paths":"3. 多路徑輸出疊加（可任意組合開啟）","sec.engines":"4. 翻譯引擎與故障回退","sec.cacheReset":"5. 歷史清理、共用快取與重設預設","set.uiLang":"介面顯示語言","set.uiLangAuto":"跟隨目標語言（自動）","set.targetLang":"目標翻譯語言","set.sourceLang":"來源思考語言","set.sourceAuto":"自動偵測 (auto)","set.customLangOpt":"自訂 BCP-47 標籤…","set.customLangPlaceholder":"例如 it、th、id、nl","set.skipIfTarget":"思考已是目標語言時自動略過翻譯","set.translationStyle":"翻譯風格（LLM 引擎生效）","set.style.literal":"嚴謹直譯（忠實推理細節）","set.style.fluent":"自然流暢（符合目標語習慣）","set.style.concise":"精簡提煉（壓縮冗長敘述）","set.glossary":"專業術語保留表（逗號或換行分隔，原樣不譯）","set.glossaryPlaceholder":"例如 Antigravity, Sidecar, PostInvocation, CoT","set.theme":"主題配色","set.theme.auto":"跟隨系統 (Auto)","set.theme.dark":"深炭編輯室 (Dark Atelier)","set.theme.light":"晨白紙感 (Light Paper)","set.theme.sepia":"暖紙編輯室 (Warm Parchment)","set.fontScale":"閱讀字級與韻律","set.font.compact":"緊湊（高資訊密度）","set.font.comfortable":"舒適（推薦）","set.font.relaxed":"寬鬆（長文護眼）","set.bilingualLayout":"雙語對照版式","set.layout.stacked":"上下逐段對照","set.layout.sideBySide":"左右雙欄並排（寬螢幕）","set.defaultView":"預設顯示檢視","set.view.translated":"純譯文","set.view.bilingual":"雙語對照","set.view.original":"預設原文（按需切譯文）","set.autoCollapse":"超長思考自動摺疊門檻（字元，0 為關閉）","set.followScroll":"自動跟隨活躍對話 / 捲到底部","set.follow":"跟隨對話","set.autoScroll":"自動捲底","set.showMeta":"顯示模型與工具標籤","path1.title":"路徑 1 · 側邊欄翻譯畫布（Aux Pane）","path1.desc":"非同步背景翻譯，零阻塞 Agent，支援雙語對照、雙引擎對比與歷史回溯。","path1.autoTranslate":"自動翻譯新思考步驟","path2.title":"路徑 2 · 主聊天流內聯（每步推理後）","path2.desc":"透過 PostInvocation Hook 在主對話區追加僅使用者可見的譯文卡片，零上下文污染。","path2.format":"內聯卡片格式","path2.skipTools":"僅於最終回覆步注入（略過工具呼叫中間步）","path2.timeoutMin":"逾時上限 (ms) / 最短字數","path3.title":"路徑 3 · 主聊天流內聯（回合結束彙總）","path3.desc":"工具迴圈期間零阻塞，僅在回覆結束時將本回合思考彙總內聯至對話流。","path3.scope":"彙總範圍","path3.scopeAll":"本回合所有思考步驟","path3.scopeLatest":"僅最後一步思考","path3.format":"內聯格式","path3.dedupe":"與路徑 2 疊加時自動去重","path3.timeout":"彙總逾時預算 (ms)","path4.title":"路徑 4 · 本機雙語 Markdown 歸檔","path4.desc":"自動將每步譯文同步寫入本機 .md 檔案，方便復盤整理。","path4.outDir":"匯出目錄（留空則儲存至外掛資料目錄 exports/）","path4.outDirPlaceholder":"例如 ~/notes/cot-logs","path4.includeOriginal":"歸檔同時保留原文","fmt.quote":"Markdown 引用卡片","fmt.bilingual":"雙語對照","fmt.compact":"精簡摘要（≤420字）","eng.mode":"多源排程策略","eng.mode.fallback":"多源自動故障回退鏈","eng.mode.primary":"僅使用主引擎（嚴格單源）","eng.mode.dual":"畫布雙源同步對照","eng.primary":"主翻譯引擎","eng.secondary":"副翻譯引擎（並排對照）","eng.priority":"引擎優先順序與連線測試（回退鏈依此順序嘗試已就緒引擎）","eng.test":"測試","eng.testRunning":"正在測試 {provider} 連線…","eng.testOk":"{provider} 連線正常（{ms}ms）","eng.testSample":"範例譯文：{sample}","eng.testErr":"{provider} 測試失敗（{ms}ms）：{error}","eng.ready":"✓ 已就緒","eng.noKey":"（未設 Key）","eng.dsTitle":"DeepSeek API 設定","eng.oaTitle":"自訂 OpenAI 相容介面（Ollama / 千問 / Gemini / OpenRouter）","eng.advTitle":"進階：免密端點、切塊上限與 LLM 提示詞","eng.displayName":"顯示名稱","eng.apiKeyHintDs":"API Key（本機 0600 權限儲存；留空則讀取環境變數 {env}）","eng.apiKeyHintOa":"API Key（本機 Ollama/vLLM 可留空）","eng.keySaved":"已儲存 ({masked})，輸入新 Key 覆寫","eng.keyEnv":"已偵測到環境變數 Key","eng.keyClear":"清除","eng.envMaxTokens":"環境變數名 / Max Tokens","eng.maxChars":"單段切塊上限（字元）","eng.timeouts":"免密逾時 / LLM 逾時 (ms)","eng.customPrompt":"LLM 系統提示詞（支援 {{targetLanguage}}）","eng.resetPrompt":"重設預設","cache.stats":"持久翻譯快取：{entries} 筆（{kb} KB）","cache.hint":"側邊欄畫布與主對話流 Hook 共用同一快取，避免重複呼叫。","cache.clearBtn":"清空翻譯快取","cache.resetBtn":"重設預設偏好","cache.resetHint":"重設預設設定時會保留已儲存的 API Key。","toast.saved":"設定已儲存並立即生效","toast.saveFailed":"儲存失敗：{error}","toast.queued":"已加入佇列 {count} 個步驟","toast.allDone":"目前步驟皆已翻譯或正在佇列中","toast.triggerFailed":"觸發失敗：{error}","toast.exported":"已匯出 {count} 步 → {path}","toast.exportFailed":"匯出失敗：{error}","toast.sidebarEnabled":"已重新啟用側邊欄畫布","toast.copied":"已複製步驟 {step} 內容","toast.copyFailed":"複製失敗（剪貼簿受限）","toast.retranslating":"正在重新翻譯步驟 {step}…","toast.translating":"已開始翻譯步驟 {step}…","toast.reqFailed":"請求失敗：{error}","toast.testing":"正在測試 {provider}…","toast.testStartFailed":"測試啟動失敗：{error}","toast.keyMarkedClear":"已標記清除 Key，請點擊「儲存並生效」確認","toast.cacheCleared":"已清空翻譯快取（移除 {count} 個片段）","toast.resetDone":"已重設為預設偏好","toast.targetChanged":"目標翻譯語言已切換為 {lang}","toast.uiLangChanged":"介面語言已切換","toast.themeChanged":"主題已切換為：{theme}","toast.zenOn":"已進入專注閱讀模式（按 z 退出）","toast.zenOff":"已退出專注閱讀模式","toast.layoutChanged":"雙語版式已切換為：{layout}","btn.toolsToggleTitle":"展開 / 收合對話、搜尋與篩選工具列 (/)","btn.cmdPaletteTitle":"開啟命令面板 (Ctrl+K / ⌘K)","btn.zenExit":"退出專注 · z","shortcuts.zen":"切換專注閱讀模式 (Zen)","shortcuts.cmdk":"開啟全域命令面板","card.act.moreTitle":"更多卡片操作","card.sharedCode":"共享程式碼區塊","cmd.placeholder":"輸入命令、語言、主題或操作…","cmd.empty":"沒有符合的命令","cmd.group.actions":"快捷操作","cmd.group.view":"檢視與版式","cmd.group.theme":"主題配色","cmd.group.targetLang":"切換目標翻譯語言","cmd.group.uiLang":"切換介面語言","cmd.act.zen":"切換專注閱讀模式 (Zen)","cmd.act.toolsDrawer":"展開 / 收合搜尋與篩選列","cmd.act.bilingualLayout":"切換雙語版式（上下 ↔ 左右並排）","cmd.act.foldAll":"全部摺疊 / 全部展開步驟","cmd.act.translateAll":"翻譯本對話全部未翻譯步驟","cmd.act.exportNow":"立即匯出雙語 Markdown","cmd.act.settings":"開啟完整設定抽屜","cmd.act.clearCache":"清空共用翻譯快取","provider.bing":"Bing (Edge 免密)","provider.google":"Google (免密)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"自訂 OpenAI 相容介面","btn.clearHistory":"清空","btn.clearHistoryTitle":"清空目前畫布歷史（僅顯示此後新思考，可一鍵恢復）","history.clearedBanner":"已清空 {count} 條歷史思考（不刪除原始對話日誌）","history.restoreBtn":"恢復顯示","history.limitNotice":"已依上限隱藏較早的 {trimmed} 條思考（目前上限：{limit} 條，設為 0 則不限）","set.maxRetainedSteps":"畫布保留條數上限（0 = 不限）","set.maxRetainedStepsHint":"預設 0 為不限制條數；填入 50~10000 可僅保留最近 N 條思考步驟","history.stats":"目前畫布：{visible} 步（已隱藏 {hidden} 步 · 本機歸檔 {archives} 份）","history.sectionHint":"清空畫布僅記錄斷點、不刪除原始對話日誌，隨時可恢復；清理全部會同時移除追蹤紀錄、翻譯快取與本機匯出歸檔。","history.clearCurrentBtn":"清空目前畫布","history.restoreHistoryBtn":"恢復 {count} 條已隱藏歷史","history.clearAllBtn":"清理全部歷史與快取","cmd.act.clearCurrentHistory":"清空目前畫布歷史（僅看新思考）","cmd.act.restoreHistory":"恢復目前畫布已隱藏的歷史思考","cmd.act.clearAllHistory":"清理全部歷史紀錄、匯出與快取","toast.historyClearedCurrent":"已清空目前畫布（隱藏 {count} 條歷史，可隨時恢復）","toast.historyClearedAll":"已清理全部歷史（對話 {convs} · 歸檔 {exports} · 快取分片 {cache}）","toast.historyRestored":"已恢復顯示全部歷史思考步驟","toast.historyClearFailed":"清理失敗：{error}"},"en":{"app.title":"CoT Translation Canvas","status.working":"Translating ({active} active / {queued} queued)","status.running":"Session active","status.idle":"Idle","paths.sidebar":"Sidebar Canvas","paths.step":"Step Inline","paths.turn":"Turn Summary","paths.md":"MD Archive","paths.off":"All Paths Paused","paths.clickHint":"Click to configure stackable output paths","view.aria":"View mode","view.translated":"Translated","view.bilingual":"Bilingual","view.original":"Original","quick.targetLangTitle":"Quick-switch target translation language","quick.uiLangTitle":"Switch UI display language","quick.themeTitle":"Cycle theme (current: {theme})","theme.auto":"Auto","theme.dark":"Dark Atelier","theme.light":"Light Paper","theme.sepia":"Warm Parchment","btn.settings":"Settings","btn.settingsTitle":"Open language, appearance, output paths & engine settings","conv.selectTitle":"Select conversation to monitor","conv.autoFollow":"Auto-follow active conversation","search.placeholder":"Filter reasoning… (/)","btn.translateAll":"Translate All","btn.translateAllTitle":"Translate all untranslated steps in this session","btn.exportNow":"Export","btn.exportNowTitle":"Export bilingual Markdown archive now","btn.foldAll":"Fold All","btn.expandAll":"Expand All","btn.foldAllTitle":"Collapse or expand all reasoning cards","btn.shortcutsTitle":"Keyboard shortcuts (?)","shortcuts.title":"Keyboard Shortcuts","shortcuts.search":"Focus search box","shortcuts.view":"Switch Translated / Bilingual / Original","shortcuts.nav":"Next / previous reasoning step","shortcuts.esc":"Close drawer or clear search","shortcuts.help":"Toggle shortcuts help","filter.all":"All","filter.starred":"★ Starred","filter.untranslated":"Untranslated","filter.failed":"Failed","engine.dual":"Dual Compare","engine.fallback":"Fallback Chain","engine.single":"Single Engine","telemetry.steps":"{total} steps","telemetry.translated":"{done} translated","telemetry.failed":"{failed} failed","telemetry.cache":"Cache {count}","empty.icon":"CoT","empty.title":"Waiting for reasoning steps…","empty.desc":"As the model generates chain-of-thought steps, translations appear here in real time. Open Settings to customize languages, reading themes, output paths, and providers.","empty.filteredTitle":"No matching reasoning steps","empty.filteredDesc":"Try switching the filter pill or clearing your search query.","paused.text":"Sidebar auto-translation is paused (other enabled inline/export paths remain active).","paused.enable":"Enable Now","jump.newSteps":"↓ {count} new steps · Jump to latest","jump.latest":"↓ Jump to latest","card.turn":"Turn {n}","card.step":"Step {n}","card.toolPrefix":"Tools: {tools}","card.primarySource":"Primary","card.secondarySource":"Secondary","card.badge.translating":"Translating…","card.badge.pending":"Queued","card.badge.error":"Failed","card.badge.skipped":"Already Target Lang","card.badge.idle":"Untranslated","card.msg.pending":"Queued for translation…","card.msg.translating":"Translating via {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Translation failed: {error}","card.msg.unknownError":"Unknown error","card.act.translate":"Translate","card.act.retry":"Retry","card.act.retranslate":"Retranslate","card.act.retranslateTitle":"Bypass cache and retranslate","card.act.copy":"Copy","card.act.copied":"Copied","card.act.copyTitle":"Copy current card view","card.act.starTitle":"Star this step","card.act.unstarTitle":"Remove star","card.act.collapseTitle":"Collapse this step","card.act.expandTitle":"Expand this step","card.act.viewTranslated":"Translated","card.act.viewBilingual":"Bilingual","card.act.viewOriginal":"Original","card.act.cycleViewTitle":"Cycle card view (Translated / Bilingual / Original)","card.showFull":"Show full reasoning ({chars} chars)","card.collapseBack":"Collapse","drawer.title":"Preferences & Translation Engines","drawer.sub":"Shared between Sidebar Canvas and Hooks; applied immediately on save","drawer.closeAria":"Close settings","drawer.dirty":"Unsaved changes","drawer.discard":"Discard","drawer.save":"Save & Apply","sec.langStyle":"1. Language & Style","sec.appearance":"2. Reading & Appearance","sec.paths":"3. Stackable Output Paths","sec.engines":"4. Translation Engines & Fallback","sec.cacheReset":"5. History, Shared Cache & Reset","set.uiLang":"UI Interface Language","set.uiLangAuto":"Follow Target Language (Auto)","set.targetLang":"Target Translation Language","set.sourceLang":"Source Reasoning Language","set.sourceAuto":"Auto Detect (auto)","set.customLangOpt":"Custom BCP-47 tag…","set.customLangPlaceholder":"e.g. it, th, id, nl","set.skipIfTarget":"Auto-skip when already in target language","set.translationStyle":"Translation Style (LLM providers)","set.style.literal":"Literal (faithful to reasoning details)","set.style.fluent":"Fluent (natural target phrasing)","set.style.concise":"Concise (tighter phrasing)","set.glossary":"Protected Glossary Terms (comma or newline separated)","set.glossaryPlaceholder":"e.g. Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Color Theme","set.theme.auto":"System Auto","set.theme.dark":"Dark Atelier (Charcoal)","set.theme.light":"Light Paper (Alabaster)","set.theme.sepia":"Warm Parchment (Editorial)","set.fontScale":"Typography Scale","set.font.compact":"Compact (dense)","set.font.comfortable":"Comfortable (recommended)","set.font.relaxed":"Relaxed (long-form)","set.bilingualLayout":"Bilingual Layout","set.layout.stacked":"Stacked Paragraphs","set.layout.sideBySide":"Side-by-Side Columns (wide)","set.defaultView":"Default View Mode","set.view.translated":"Translated Only","set.view.bilingual":"Bilingual Parallel","set.view.original":"Original First","set.autoCollapse":"Auto-collapse threshold (chars, 0 = off)","set.followScroll":"Follow active session / Auto-scroll","set.follow":"Follow","set.autoScroll":"Auto-scroll","set.showMeta":"Show model & tool badges","path1.title":"Path 1 · Sidebar Canvas (Aux Pane)","path1.desc":"Async background translation with zero agent blocking, bilingual reading, dual compare, and history.","path1.autoTranslate":"Auto-translate new reasoning steps","path2.title":"Path 2 · Inline Chat Feed (Per Step)","path2.desc":"Injects user-only translated cards after each reasoning step via PostInvocation Hook with zero context pollution.","path2.format":"Inline Card Format","path2.skipTools":"Final response step only (skip tool-call steps)","path2.timeoutMin":"Timeout (ms) / Min chars","path3.title":"Path 3 · Inline Chat Feed (Turn Summary)","path3.desc":"Zero blocking during tool loops; appends turn reasoning summary once the reply completes.","path3.scope":"Summary Scope","path3.scopeAll":"All steps in this turn","path3.scopeLatest":"Latest step only","path3.format":"Inline Format","path3.dedupe":"Deduplicate when stacked with Path 2","path3.timeout":"Summary Timeout Budget (ms)","path4.title":"Path 4 · Local Bilingual Markdown Archive","path4.desc":"Automatically syncs translated steps into local .md archives for review.","path4.outDir":"Export Directory (empty uses plugin data exports/)","path4.outDirPlaceholder":"e.g. ~/notes/cot-logs","path4.includeOriginal":"Include original text in archive","fmt.quote":"Markdown Quote Card","fmt.bilingual":"Bilingual Parallel","fmt.compact":"Compact Summary (<=420 chars)","eng.mode":"Provider Strategy","eng.mode.fallback":"Automatic Fallback Chain","eng.mode.primary":"Primary Engine Only (Strict)","eng.mode.dual":"Dual-Engine Side-by-Side Compare","eng.primary":"Primary Provider","eng.secondary":"Secondary Provider (Compare)","eng.priority":"Fallback Priority & Connectivity Test","eng.test":"Test","eng.testRunning":"Testing {provider} connectivity…","eng.testOk":"{provider} connected ({ms}ms)","eng.testSample":"Sample: {sample}","eng.testErr":"{provider} failed ({ms}ms): {error}","eng.ready":"✓ Ready","eng.noKey":"(No API Key)","eng.dsTitle":"DeepSeek API Configuration","eng.oaTitle":"Custom OpenAI-Compatible Endpoint (Ollama / Qwen / Gemini / OpenRouter)","eng.advTitle":"Advanced: Free Endpoints, Chunking & LLM Prompt","eng.displayName":"Display Name","eng.apiKeyHintDs":"API Key (stored with 0600 perms; blank falls back to env {env})","eng.apiKeyHintOa":"API Key (optional for local Ollama/vLLM)","eng.keySaved":"Saved ({masked}), enter new key to replace","eng.keyEnv":"Detected from environment variable","eng.keyClear":"Clear","eng.envMaxTokens":"Env Var / Max Tokens","eng.maxChars":"Max Chunk Size (chars)","eng.timeouts":"Free Timeout / LLM Timeout (ms)","eng.customPrompt":"LLM System Prompt (supports {{targetLanguage}})","eng.resetPrompt":"Reset Default","cache.stats":"Persistent Cache: {entries} entries ({kb} KB)","cache.hint":"Shared between Sidebar Canvas and Hooks to avoid duplicate API calls.","cache.clearBtn":"Clear Cache","cache.resetBtn":"Reset Preferences to Default","cache.resetHint":"Stored API keys are preserved when resetting preferences.","toast.saved":"Settings saved and applied","toast.saveFailed":"Save failed: {error}","toast.queued":"Queued {count} step(s)","toast.allDone":"All steps are already translated or queued","toast.triggerFailed":"Trigger failed: {error}","toast.exported":"Exported {count} steps → {path}","toast.exportFailed":"Export failed: {error}","toast.sidebarEnabled":"Sidebar Canvas re-enabled","toast.copied":"Copied Step {step}","toast.copyFailed":"Copy failed (clipboard restricted)","toast.retranslating":"Retranslating Step {step}…","toast.translating":"Translating Step {step}…","toast.reqFailed":"Request failed: {error}","toast.testing":"Testing {provider}…","toast.testStartFailed":"Test failed to start: {error}","toast.keyMarkedClear":"Key marked for removal; click Save & Apply to confirm","toast.cacheCleared":"Cache cleared ({count} entries removed)","toast.resetDone":"Preferences reset to defaults","toast.targetChanged":"Target language switched to {lang}","toast.uiLangChanged":"UI language updated","toast.themeChanged":"Theme switched to {theme}","toast.zenOn":"Zen reading mode enabled (press z to exit)","toast.zenOff":"Exited Zen reading mode","toast.layoutChanged":"Bilingual layout switched to {layout}","btn.toolsToggleTitle":"Toggle conversation, search & filter bar (/)","btn.cmdPaletteTitle":"Open Command Palette (Ctrl+K / ⌘K)","btn.zenExit":"Exit Zen · z","shortcuts.zen":"Toggle Zen reading focus mode","shortcuts.cmdk":"Open Command Palette","card.act.moreTitle":"More card actions","card.sharedCode":"Shared Code","cmd.placeholder":"Type a command, language, theme, or action…","cmd.empty":"No matching commands","cmd.group.actions":"Quick Actions","cmd.group.view":"View & Layout","cmd.group.theme":"Themes","cmd.group.targetLang":"Switch Target Language","cmd.group.uiLang":"Switch UI Language","cmd.act.zen":"Toggle Zen Focus Mode","cmd.act.toolsDrawer":"Toggle Search & Filter Drawer","cmd.act.bilingualLayout":"Toggle Bilingual Layout (Stacked ↔ Side-by-Side)","cmd.act.foldAll":"Fold All / Expand All Steps","cmd.act.translateAll":"Translate All Untranslated Steps","cmd.act.exportNow":"Export Bilingual Markdown Now","cmd.act.settings":"Open Full Settings Drawer","cmd.act.clearCache":"Clear Shared Translation Cache","provider.bing":"Bing (Edge Free)","provider.google":"Google (Free)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"Custom OpenAI-Compatible","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"ja":{"app.title":"思考翻訳キャンバス","status.working":"翻訳中（実行 {active} / 待機 {queued}）","status.running":"セッション実行中","status.idle":"待機中","paths.sidebar":"サイドバー","paths.step":"ステップ内連","paths.turn":"ターン要約","paths.md":"MD保存","paths.off":"全パス一時停止","paths.clickHint":"クリックして出力パスを設定","view.aria":"表示モード","view.translated":"翻訳","view.bilingual":"対訳","view.original":"原文","quick.targetLangTitle":"翻訳先言語をクイック切替","quick.uiLangTitle":"UI表示言語を切替","quick.themeTitle":"テーマ切替（現在：{theme}）","theme.auto":"自動","theme.dark":"ダークアトリエ","theme.light":"ライトペーパー","theme.sepia":"ウォーム和紙","btn.settings":"設定","btn.settingsTitle":"言語・外観・出力パス・翻訳エンジン設定を開く","conv.selectTitle":"監視する会話を選択","conv.autoFollow":"現在の会話を自動追従","search.placeholder":"思考内容を検索… (/)","btn.translateAll":"全翻訳","btn.translateAllTitle":"未翻訳のステップをすべて翻訳","btn.exportNow":"書き出し","btn.exportNowTitle":"対訳 Markdown を今すぐ書き出す","btn.foldAll":"全て折畳","btn.expandAll":"全て展開","btn.foldAllTitle":"すべての思考カードを折りたたむ／展開","btn.shortcutsTitle":"キーボードショートカット (?)","shortcuts.title":"キーボードショートカット","shortcuts.search":"検索ボックスにフォーカス","shortcuts.view":"翻訳 / 対訳 / 原文を切替","shortcuts.nav":"次 / 前のステップカードへ移動","shortcuts.esc":"設定を閉じる・検索をクリア","shortcuts.help":"ショートカット一覧を表示／非表示","filter.all":"すべて","filter.starred":"★ スター","filter.untranslated":"未翻訳","filter.failed":"失敗","engine.dual":"2エンジン比較","engine.fallback":"フォールバック","engine.single":"単一エンジン","telemetry.steps":"{total} ステップ","telemetry.translated":"翻訳済 {done}","telemetry.failed":"失敗 {failed}","telemetry.cache":"キャッシュ {count}","empty.icon":"訳","empty.title":"思考プロセスを待機中…","empty.desc":"モデルが思考ステップを生成すると、ここにリアルタイムで翻訳表示されます。右上の「設定」から言語・テーマ・出力パス・翻訳エンジンを自由に設定できます。","empty.filteredTitle":"一致する思考ステップがありません","empty.filteredDesc":"フィルターや検索キーワードを変更してみてください。","paused.text":"サイドバー自動翻訳は一時停止中です（他の有効なパスは引き続き動作します）。","paused.enable":"今すぐ有効化","jump.newSteps":"↓ {count} 件の新しい思考 · 最新へ移動","jump.latest":"↓ 最新へ移動","card.turn":"ターン {n}","card.step":"ステップ {n}","card.toolPrefix":"ツール: {tools}","card.primarySource":"メイン","card.secondarySource":"サブ","card.badge.translating":"翻訳中…","card.badge.pending":"待機中","card.badge.error":"失敗","card.badge.skipped":"既に翻訳先言語","card.badge.idle":"未翻訳","card.msg.pending":"翻訳キューで待機中…","card.msg.translating":"{provider} で翻訳中{progress}…","card.msg.progress":"（{done}/{total}）","card.msg.error":"翻訳失敗：{error}","card.msg.unknownError":"不明なエラー","card.act.translate":"翻訳","card.act.retry":"再試行","card.act.retranslate":"再翻訳","card.act.retranslateTitle":"キャッシュを無視して再翻訳","card.act.copy":"コピー","card.act.copied":"完了","card.act.copyTitle":"現在の表示内容をコピー","card.act.starTitle":"このステップにスターを付ける","card.act.unstarTitle":"スターを解除","card.act.collapseTitle":"折りたたむ","card.act.expandTitle":"展開する","card.act.viewTranslated":"翻訳","card.act.viewBilingual":"対訳","card.act.viewOriginal":"原文","card.act.cycleViewTitle":"このカードの表示切替（翻訳 / 対訳 / 原文）","card.showFull":"全文を表示（{chars} 文字）","card.collapseBack":"折りたたむ","drawer.title":"環境設定と翻訳エンジン","drawer.sub":"サイドバーと Hook で設定を共有し、保存後すぐに反映されます","drawer.closeAria":"設定を閉じる","drawer.dirty":"未保存の変更あり","drawer.discard":"破棄","drawer.save":"保存して適用","sec.langStyle":"1. 言語と翻訳スタイル","sec.appearance":"2. 閲覧と外観","sec.paths":"3. 出力パスの組み合わせ","sec.engines":"4. 翻訳エンジンとフォールバック","sec.cacheReset":"5. 履歴クリア・キャッシュ・初期化","set.uiLang":"UI表示言語","set.uiLangAuto":"翻訳先言語に連動（自動）","set.targetLang":"翻訳先言語","set.sourceLang":"原文の言語","set.sourceAuto":"自動検出 (auto)","set.customLangOpt":"カスタム BCP-47 タグ…","set.customLangPlaceholder":"例: it, th, id, nl","set.skipIfTarget":"既に翻訳先言語の場合はスキップ","set.translationStyle":"翻訳スタイル（LLM エンジン用）","set.style.literal":"忠実な直訳（推論詳細を保持）","set.style.fluent":"自然な表現（読みやすさ重視）","set.style.concise":"簡潔な要約調（冗長さを削減）","set.glossary":"専門用語の保護リスト（カンマまたは改行区切り）","set.glossaryPlaceholder":"例: Antigravity, Sidecar, PostInvocation, CoT","set.theme":"カラーテーマ","set.theme.auto":"システムに合わせる (Auto)","set.theme.dark":"ダークアトリエ (Dark Atelier)","set.theme.light":"ライトペーパー (Light Paper)","set.theme.sepia":"ウォーム和紙 (Warm Parchment)","set.fontScale":"文字サイズと行間","set.font.compact":"コンパクト","set.font.comfortable":"標準（推奨）","set.font.relaxed":"ゆったり（長文向け）","set.bilingualLayout":"対訳レイアウト","set.layout.stacked":"段落ごとに上下表示","set.layout.sideBySide":"左右2カラム並列（広幅）","set.defaultView":"既定の表示モード","set.view.translated":"翻訳のみ","set.view.bilingual":"対訳表示","set.view.original":"原文を優先表示","set.autoCollapse":"長文自動折りたたみ閾値（文字数、0 で無効）","set.followScroll":"アクティブ会話追従 / 自動スクロール","set.follow":"追従","set.autoScroll":"自動スクロール","set.showMeta":"モデル・ツールバッジを表示","path1.title":"パス 1 · サイドバー翻訳キャンバス","path1.desc":"非同期バックグラウンド翻訳で Agent をブロックせず、対訳や2エンジン比較が可能です。","path1.autoTranslate":"新しい思考ステップを自動翻訳","path2.title":"パス 2 · チャット内インライン（ステップ毎）","path2.desc":"PostInvocation Hook でユーザーにのみ見える翻訳カードを挿入（コンテキスト非汚染）。","path2.format":"カード形式","path2.skipTools":"最終応答ステップのみ挿入（ツール呼び出し時はスキップ）","path2.timeoutMin":"タイムアウト (ms) / 最小文字数","path3.title":"パス 3 · チャット内インライン（ターン終了要約）","path3.desc":"ツール実行中はブロックせず、応答完了時にターン全体の思考翻訳をまとめて表示。","path3.scope":"対象範囲","path3.scopeAll":"このターンの全思考ステップ","path3.scopeLatest":"最後のステップのみ","path3.format":"表示形式","path3.dedupe":"パス 2 と併用時に重複を除外","path3.timeout":"タイムアウト上限 (ms)","path4.title":"パス 4 · ローカル対訳 Markdown 保存","path4.desc":"翻訳結果をローカルの .md ファイルへ自動保存します。","path4.outDir":"保存先ディレクトリ（空欄時は既定の exports/）","path4.outDirPlaceholder":"例: ~/notes/cot-logs","path4.includeOriginal":"原文も一緒に保存","fmt.quote":"Markdown 引用カード","fmt.bilingual":"対訳形式","fmt.compact":"コンパクト要約（≤420文字）","eng.mode":"エンジン戦略","eng.mode.fallback":"自動フォールバックチェーン","eng.mode.primary":"メインエンジンのみ","eng.mode.dual":"2エンジン並列比較","eng.primary":"メインエンジン","eng.secondary":"サブエンジン（比較用）","eng.priority":"優先順位と接続テスト","eng.test":"テスト","eng.testRunning":"{provider} の接続をテスト中…","eng.testOk":"{provider} 接続成功（{ms}ms）","eng.testSample":"サンプル：{sample}","eng.testErr":"{provider} テスト失敗（{ms}ms）：{error}","eng.ready":"✓ 準備完了","eng.noKey":"（Key 未設定）","eng.dsTitle":"DeepSeek API 設定","eng.oaTitle":"カスタム OpenAI 互換 API（Ollama / Qwen / Gemini / OpenRouter）","eng.advTitle":"詳細設定：無料エンドポイント・分割長・LLM プロンプト","eng.displayName":"表示名","eng.apiKeyHintDs":"API Key（0600 権限で保存。空欄時は環境変数 {env} を参照）","eng.apiKeyHintOa":"API Key（ローカル Ollama/vLLM は空欄可）","eng.keySaved":"保存済 ({masked})。新しい Key を入力して上書き","eng.keyEnv":"環境変数の Key を検出済み","eng.keyClear":"削除","eng.envMaxTokens":"環境変数名 / Max Tokens","eng.maxChars":"最大分割文字数","eng.timeouts":"無料タイムアウト / LLM タイムアウト (ms)","eng.customPrompt":"LLM システムプロンプト（{{targetLanguage}} 対応）","eng.resetPrompt":"既定に戻す","cache.stats":"翻訳キャッシュ：{entries} 件（{kb} KB）","cache.hint":"サイドバーと Hook で共有され、重複翻訳を防ぎます。","cache.clearBtn":"キャッシュをクリア","cache.resetBtn":"環境設定を初期化","cache.resetHint":"保存済みの API Key は保持されます。","toast.saved":"設定を保存して適用しました","toast.saveFailed":"保存失敗：{error}","toast.queued":"{count} ステップをキューに追加しました","toast.allDone":"全ステップ翻訳済みまたは処理中です","toast.triggerFailed":"実行失敗：{error}","toast.exported":"{count} ステップを書き出しました → {path}","toast.exportFailed":"書き出し失敗：{error}","toast.sidebarEnabled":"サイドバーキャンバスを再開しました","toast.copied":"ステップ {step} をコピーしました","toast.copyFailed":"コピーに失敗しました","toast.retranslating":"ステップ {step} を再翻訳中…","toast.translating":"ステップ {step} を翻訳中…","toast.reqFailed":"リクエスト失敗：{error}","toast.testing":"{provider} をテスト中…","toast.testStartFailed":"テスト開始失敗：{error}","toast.keyMarkedClear":"Key 削除を予約しました。「保存して適用」で確定します","toast.cacheCleared":"キャッシュをクリアしました（{count} 件削除）","toast.resetDone":"設定を初期状態に戻しました","toast.targetChanged":"翻訳先言語を {lang} に切り替えました","toast.uiLangChanged":"UI表示言語を変更しました","toast.themeChanged":"テーマを「{theme}」に変更しました","toast.zenOn":"集中リーダーモードを開始（z で終了）","toast.zenOff":"集中リーダーモードを終了しました","toast.layoutChanged":"対訳レイアウトを変更：{layout}","btn.toolsToggleTitle":"会話・検索・フィルターバーを開閉 (/)","btn.cmdPaletteTitle":"コマンドパレットを開く (Ctrl+K / ⌘K)","btn.zenExit":"Zen 終了 · z","shortcuts.zen":"集中リーダーモード (Zen) 切替","shortcuts.cmdk":"コマンドパレットを開く","card.act.moreTitle":"その他の操作","card.sharedCode":"共通コードブロック","cmd.placeholder":"コマンド・言語・テーマを検索…","cmd.empty":"一致するコマンドがありません","cmd.group.actions":"クイック操作","cmd.group.view":"表示とレイアウト","cmd.group.theme":"テーマ","cmd.group.targetLang":"翻訳先言語を切替","cmd.group.uiLang":"UI表示言語を切替","cmd.act.zen":"集中リーダーモード (Zen) を切替","cmd.act.toolsDrawer":"検索・フィルターバーを開閉","cmd.act.bilingualLayout":"対訳レイアウト切替（上下 ↔ 左右）","cmd.act.foldAll":"全ステップを折りたたみ／展開","cmd.act.translateAll":"未翻訳ステップをすべて翻訳","cmd.act.exportNow":"対訳 Markdown を今すぐ書き出す","cmd.act.settings":"詳細設定ドロワーを開く","cmd.act.clearCache":"共有翻訳キャッシュをクリア","provider.bing":"Bing (Edge 無料)","provider.google":"Google (無料)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"カスタム OpenAI 互換","btn.clearHistory":"クリア","btn.clearHistoryTitle":"現在のキャンバス履歴をクリア（以降の新規思考のみ表示・復元可能）","history.clearedBanner":"{count} 件の過去思考を非表示にしました（元のログは削除されません）","history.restoreBtn":"復元","history.limitNotice":"上限設定により古い {trimmed} 件を非表示中（上限 {limit} 件、0 で無制限）","set.maxRetainedSteps":"キャンバス保持件数上限（0 = 無制限）","set.maxRetainedStepsHint":"既定値 0 は無制限。50〜10000 で直近 N 件のみ保持","history.stats":"現在のキャンバス：{visible} 件（非表示 {hidden} 件 · ローカル保存 {archives} 件）","history.sectionHint":"キャンバスクリアは元の会話ログを削除せず復元可能です。「全履歴とキャッシュ削除」は追跡記録・キャッシュ・書き出しファイルも削除します。","history.clearCurrentBtn":"現在のキャンバスをクリア","history.restoreHistoryBtn":"非表示の {count} 件を復元","history.clearAllBtn":"全履歴とキャッシュをクリア","cmd.act.clearCurrentHistory":"現在のキャンバス履歴をクリア","cmd.act.restoreHistory":"非表示のキャンバス履歴を復元","cmd.act.clearAllHistory":"全履歴・書き出し・キャッシュをクリア","toast.historyClearedCurrent":"キャンバスをクリアしました（{count} 件非表示・いつでも復元可）","toast.historyClearedAll":"全履歴をクリアしました（会話 {convs} · 書出 {exports} · キャッシュ {cache}）","toast.historyRestored":"非表示の思考ステップをすべて復元しました","toast.historyClearFailed":"クリア失敗：{error}"},"ko":{"app.title":"사고 번역 캔버스","status.working":"번역 중 ({active} 진행 / {queued} 대기)","status.running":"세션 실행 중","status.idle":"대기 중","paths.sidebar":"사이드바","paths.step":"스텝 인라인","paths.turn":"턴 요약","paths.md":"MD 아카이브","paths.off":"모든 경로 일시중지","paths.clickHint":"클릭하여 출력 경로 조합 설정","view.aria":"보기 모드","view.translated":"번역","view.bilingual":"대역","view.original":"원문","quick.targetLangTitle":"대상 번역 언어 빠른 전환","quick.uiLangTitle":"UI 표시 언어 전환","quick.themeTitle":"테마 전환 (현재: {theme})","theme.auto":"자동","theme.dark":"다크 아틀리에","theme.light":"라이트 페이퍼","theme.sepia":"웜 파치먼트","btn.settings":"설정","btn.settingsTitle":"언어, 외관, 출력 경로 및 번역 엔진 설정 열기","conv.selectTitle":"모니터링할 대화 선택","conv.autoFollow":"현재 대화 자동 추적","search.placeholder":"사고 내용 검색… (/)","btn.translateAll":"전체 번역","btn.translateAllTitle":"이 세션의 미번역 단계 모두 번역","btn.exportNow":"내보내기","btn.exportNowTitle":"대역 Markdown 지금 내보내기","btn.foldAll":"모두 접기","btn.expandAll":"모두 펼치기","btn.foldAllTitle":"모든 사고 카드 접기/펼치기","btn.shortcutsTitle":"키보드 단축키 (?)","shortcuts.title":"키보드 단축키","shortcuts.search":"검색창 포커스","shortcuts.view":"번역 / 대역 / 원문 전환","shortcuts.nav":"다음 / 이전 사고 카드","shortcuts.esc":"설정 닫기 또는 검색 초기화","shortcuts.help":"단축키 도움말 토글","filter.all":"전체","filter.starred":"★ 별표","filter.untranslated":"미번역","filter.failed":"실패","engine.dual":"듀얼 비교","engine.fallback":"폴백 체인","engine.single":"단일 엔진","telemetry.steps":"{total} 단계","telemetry.translated":"번역됨 {done}","telemetry.failed":"실패 {failed}","telemetry.cache":"캐시 {count}","empty.icon":"역","empty.title":"사고 과정을 기다리는 중…","empty.desc":"모델이 사고 단계를 생성하면 실시간으로 번역되어 표시됩니다. 오른쪽 상단「설정」에서 언어, 테마, 출력 경로 및 엔진을 자유롭게 설정하세요.","empty.filteredTitle":"일치하는 사고 단계가 없습니다","empty.filteredDesc":"필터를 변경하거나 검색어를 지워보세요.","paused.text":"사이드바 자동 번역이 일시중지되었습니다 (다른 활성 경로는 계속 동작합니다).","paused.enable":"지금 활성화","jump.newSteps":"↓ 새 사고 {count}건 · 최신으로 이동","jump.latest":"↓ 최신으로 이동","card.turn":"턴 {n}","card.step":"스텝 {n}","card.toolPrefix":"도구: {tools}","card.primarySource":"기본","card.secondarySource":"보조","card.badge.translating":"번역 중…","card.badge.pending":"대기 중","card.badge.error":"실패","card.badge.skipped":"이미 대상 언어","card.badge.idle":"미번역","card.msg.pending":"번역 대기열에서 기다리는 중…","card.msg.translating":"{provider}로 번역 중{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"번역 실패: {error}","card.msg.unknownError":"알 수 없는 오류","card.act.translate":"번역","card.act.retry":"재시도","card.act.retranslate":"재번역","card.act.retranslateTitle":"캐시 무시하고 다시 번역","card.act.copy":"복사","card.act.copied":"복사됨","card.act.copyTitle":"현재 카드 내용 복사","card.act.starTitle":"이 단계 별표 표시","card.act.unstarTitle":"별표 해제","card.act.collapseTitle":"접기","card.act.expandTitle":"펼치기","card.act.viewTranslated":"번역","card.act.viewBilingual":"대역","card.act.viewOriginal":"원문","card.act.cycleViewTitle":"카드 보기 전환 (번역 / 대역 / 원문)","card.showFull":"전체 사고 펼치기 ({chars}자)","card.collapseBack":"접기","drawer.title":"환경설정 및 번역 엔진","drawer.sub":"사이드바와 Hook이 설정을 공유하며 저장 즉시 반영됩니다","drawer.closeAria":"설정 닫기","drawer.dirty":"저장되지 않은 변경사항","drawer.discard":"취소","drawer.save":"저장 및 적용","sec.langStyle":"1. 언어 및 번역 스타일","sec.appearance":"2. 읽기 및 외관","sec.paths":"3. 출력 경로 조합","sec.engines":"4. 번역 엔진 및 폴백","sec.cacheReset":"5. 공유 캐시 및 초기화","set.uiLang":"UI 표시 언어","set.uiLangAuto":"대상 언어에 연동 (자동)","set.targetLang":"대상 번역 언어","set.sourceLang":"원문 사고 언어","set.sourceAuto":"자동 감지 (auto)","set.customLangOpt":"사용자 지정 BCP-47 태그…","set.customLangPlaceholder":"예: it, th, id, nl","set.skipIfTarget":"이미 대상 언어인 경우 자동 건너뛰기","set.translationStyle":"번역 스타일 (LLM 엔진 적용)","set.style.literal":"충실한 직역 (추론 세부 보존)","set.style.fluent":"자연스러운 번역","set.style.concise":"간결한 요약체","set.glossary":"전문 용어 보호 목록 (쉼표 또는 줄바꿈 구분)","set.glossaryPlaceholder":"예: Antigravity, Sidecar, PostInvocation, CoT","set.theme":"색상 테마","set.theme.auto":"시스템 자동","set.theme.dark":"다크 아틀리에 (Dark Atelier)","set.theme.light":"라이트 페이퍼 (Light Paper)","set.theme.sepia":"웜 파치먼트 (Warm Parchment)","set.fontScale":"글꼴 크기 및 행간","set.font.compact":"컴팩트","set.font.comfortable":"편안함 (권장)","set.font.relaxed":"여유롭게 (장문용)","set.bilingualLayout":"대역 레이아웃","set.layout.stacked":"문단별 상하 배치","set.layout.sideBySide":"좌우 2열 병렬 (넓은 화면)","set.defaultView":"기본 보기 모드","set.view.translated":"번역만","set.view.bilingual":"대역 보기","set.view.original":"원문 우선","set.autoCollapse":"장문 자동 접기 기준 (글자 수, 0 = 끔)","set.followScroll":"활성 대화 추적 / 자동 스크롤","set.follow":"추적","set.autoScroll":"자동 스크롤","set.showMeta":"모델 및 도구 배지 표시","path1.title":"경로 1 · 사이드바 번역 캔버스","path1.desc":"비동기 백그라운드 번역으로 Agent를 차단하지 않으며 대역 및 듀얼 비교를 지원합니다.","path1.autoTranslate":"새 사고 단계 자동 번역","path2.title":"경로 2 · 채팅 인라인 (단계별)","path2.desc":"PostInvocation Hook으로 사용자에게만 보이는 번역 카드를 삽입합니다 (컨텍스트 오염 없음).","path2.format":"인라인 카드 형식","path2.skipTools":"최종 응답 단계에만 삽입 (도구 호출 단계 제외)","path2.timeoutMin":"타임아웃 (ms) / 최소 글자 수","path3.title":"경로 3 · 채팅 인라인 (턴 종료 요약)","path3.desc":"도구 루프 중 차단 없이 응답 완료 시 해당 턴의 사고 요약을 삽입합니다.","path3.scope":"요약 범위","path3.scopeAll":"이 턴의 모든 사고 단계","path3.scopeLatest":"마지막 단계만","path3.format":"인라인 형식","path3.dedupe":"경로 2와 중복 시 자동 제거","path3.timeout":"요약 타임아웃 예산 (ms)","path4.title":"경로 4 · 로컬 대역 Markdown 아카이브","path4.desc":"번역된 단계를 로컬 .md 파일에 자동 저장합니다.","path4.outDir":"내보내기 폴더 (비워두면 기본 exports/)","path4.outDirPlaceholder":"예: ~/notes/cot-logs","path4.includeOriginal":"원문 함께 저장","fmt.quote":"Markdown 인용 카드","fmt.bilingual":"대역 형식","fmt.compact":"간결 요약 (≤420자)","eng.mode":"엔진 전략","eng.mode.fallback":"자동 폴백 체인","eng.mode.primary":"기본 엔진만 사용","eng.mode.dual":"듀얼 엔진 병렬 비교","eng.primary":"기본 엔진","eng.secondary":"보조 엔진 (비교용)","eng.priority":"우선순위 및 연결 테스트","eng.test":"테스트","eng.testRunning":"{provider} 연결 테스트 중…","eng.testOk":"{provider} 연결 정상 ({ms}ms)","eng.testSample":"샘플: {sample}","eng.testErr":"{provider} 테스트 실패 ({ms}ms): {error}","eng.ready":"✓ 준비됨","eng.noKey":"(API Key 없음)","eng.dsTitle":"DeepSeek API 설정","eng.oaTitle":"사용자 지정 OpenAI 호환 API (Ollama / Qwen / Gemini / OpenRouter)","eng.advTitle":"고급: 무료 엔드포인트, 분할 크기 및 LLM 프롬프트","eng.displayName":"표시 이름","eng.apiKeyHintDs":"API Key (0600 권한 저장, 비워두면 환경변수 {env} 사용)","eng.apiKeyHintOa":"API Key (로컬 Ollama/vLLM은 비워둘 수 있음)","eng.keySaved":"저장됨 ({masked}), 새 Key 입력 시 덮어쓰기","eng.keyEnv":"환경변수 Key 감지됨","eng.keyClear":"지우기","eng.envMaxTokens":"환경변수명 / Max Tokens","eng.maxChars":"최대 분할 크기 (글자 수)","eng.timeouts":"무료 타임아웃 / LLM 타임아웃 (ms)","eng.customPrompt":"LLM 시스템 프롬프트 ({{targetLanguage}} 지원)","eng.resetPrompt":"기본값 복원","cache.stats":"영구 번역 캐시: {entries}건 ({kb} KB)","cache.hint":"사이드바와 Hook이 캐시를 공유하여 중복 호출을 방지합니다.","cache.clearBtn":"캐시 비우기","cache.resetBtn":"기본 설정으로 복원","cache.resetHint":"기본값 복원 시 저장된 API Key는 유지됩니다.","toast.saved":"설정이 저장되고 즉시 적용되었습니다","toast.saveFailed":"저장 실패: {error}","toast.queued":"{count}개 단계가 대기열에 추가되었습니다","toast.allDone":"모든 단계가 이미 번역되었거나 대기 중입니다","toast.triggerFailed":"실행 실패: {error}","toast.exported":"{count}단계 내보냄 → {path}","toast.exportFailed":"내보내기 실패: {error}","toast.sidebarEnabled":"사이드바 캔버스가 다시 활성화되었습니다","toast.copied":"스텝 {step} 복사됨","toast.copyFailed":"복사 실패 (클립보드 제한)","toast.retranslating":"스텝 {step} 재번역 중…","toast.translating":"스텝 {step} 번역 시작…","toast.reqFailed":"요청 실패: {error}","toast.testing":"{provider} 테스트 중…","toast.testStartFailed":"테스트 시작 실패: {error}","toast.keyMarkedClear":"Key 삭제가 예약되었습니다. 저장 및 적용을 클릭하세요","toast.cacheCleared":"캐시를 비웠습니다 ({count}개 항목 제거)","toast.resetDone":"기본 설정으로 복원되었습니다","toast.targetChanged":"대상 번역 언어가 {lang}(으)로 변경되었습니다","toast.uiLangChanged":"UI 표시 언어가 변경되었습니다","toast.themeChanged":"테마가 {theme}(으)로 변경되었습니다","toast.zenOn":"집중 읽기 모드 활성화 (z 키로 종료)","toast.zenOff":"집중 읽기 모드를 종료했습니다","toast.layoutChanged":"대역 레이아웃 변경됨: {layout}","btn.toolsToggleTitle":"대화·검색·필터 바 열기/닫기 (/)","btn.cmdPaletteTitle":"명령 팔레트 열기 (Ctrl+K / ⌘K)","btn.zenExit":"Zen 종료 · z","shortcuts.zen":"집중 읽기 모드 (Zen) 전환","shortcuts.cmdk":"명령 팔레트 열기","card.act.moreTitle":"추가 작업","card.sharedCode":"공유 코드","cmd.placeholder":"명령, 언어, 테마 또는 작업 검색…","cmd.empty":"일치하는 명령이 없습니다","cmd.group.actions":"빠른 작업","cmd.group.view":"보기 및 레이아웃","cmd.group.theme":"테마","cmd.group.targetLang":"대상 번역 언어 전환","cmd.group.uiLang":"UI 표시 언어 전환","cmd.act.zen":"집중 읽기 모드 (Zen) 전환","cmd.act.toolsDrawer":"검색 및 필터 바 열기/닫기","cmd.act.bilingualLayout":"대역 레이아웃 전환 (상하 ↔ 좌우)","cmd.act.foldAll":"모든 단계 접기 / 펼치기","cmd.act.translateAll":"미번역 단계 모두 번역","cmd.act.exportNow":"대역 Markdown 지금 내보내기","cmd.act.settings":"전체 설정 서랍 열기","cmd.act.clearCache":"공유 번역 캐시 비우기","provider.bing":"Bing (Edge 무료)","provider.google":"Google (무료)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"사용자 지정 OpenAI 호환","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"fr":{"app.title":"Canevas de traduction CoT","status.working":"Traduction ({active} en cours / {queued} en attente)","status.running":"Session active","status.idle":"En veille","paths.sidebar":"Panneau latéral","paths.step":"En ligne (étape)","paths.turn":"Résumé du tour","paths.md":"Archive MD","paths.off":"Toutes les voies en pause","paths.clickHint":"Configurer les voies de sortie cumulables","view.aria":"Mode d’affichage","view.translated":"Traduit","view.bilingual":"Bilingue","view.original":"Original","quick.targetLangTitle":"Changer rapidement la langue cible","quick.uiLangTitle":"Changer la langue de l’interface","quick.themeTitle":"Changer le thème (actuel : {theme})","theme.auto":"Auto","theme.dark":"Atelier Sombre","theme.light":"Papier Clair","theme.sepia":"Parchemin Chaud","btn.settings":"Paramètres","btn.settingsTitle":"Ouvrir les paramètres de langue, thème, voies et moteurs","conv.selectTitle":"Choisir la conversation à suivre","conv.autoFollow":"Suivre la conversation active","search.placeholder":"Filtrer le raisonnement… (/)","btn.translateAll":"Tout traduire","btn.translateAllTitle":"Traduire toutes les étapes non traduites","btn.exportNow":"Exporter","btn.exportNowTitle":"Exporter l’archive Markdown bilingue","btn.foldAll":"Tout replier","btn.expandAll":"Tout déplier","btn.foldAllTitle":"Replier ou déplier toutes les cartes","btn.shortcutsTitle":"Raccourcis clavier (?)","shortcuts.title":"Raccourcis clavier","shortcuts.search":"Rechercher","shortcuts.view":"Basculer Traduit / Bilingue / Original","shortcuts.nav":"Étape suivante / précédente","shortcuts.esc":"Fermer le panneau ou effacer la recherche","shortcuts.help":"Afficher / masquer l’aide","filter.all":"Tout","filter.starred":"★ Favoris","filter.untranslated":"Non traduit","filter.failed":"Échec","engine.dual":"Comparaison double","engine.fallback":"Chaîne de secours","engine.single":"Moteur unique","telemetry.steps":"{total} étapes","telemetry.translated":"{done} traduites","telemetry.failed":"{failed} échecs","telemetry.cache":"Cache {count}","empty.icon":"CoT","empty.title":"En attente des étapes de réflexion…","empty.desc":"Les traductions apparaissent ici en temps réel dès que le modèle génère son raisonnement. Ouvrez Paramètres pour personnaliser les langues, le thème et les moteurs.","empty.filteredTitle":"Aucune étape correspondante","empty.filteredDesc":"Modifiez le filtre ou effacez la recherche.","paused.text":"La traduction automatique du panneau latéral est en pause.","paused.enable":"Réactiver","jump.newSteps":"↓ {count} nouvelles étapes · Aller à la fin","jump.latest":"↓ Aller à la fin","card.turn":"Tour {n}","card.step":"Étape {n}","card.toolPrefix":"Outils : {tools}","card.primarySource":"Principal","card.secondarySource":"Secondaire","card.badge.translating":"Traduction…","card.badge.pending":"En file","card.badge.error":"Échec","card.badge.skipped":"Déjà en langue cible","card.badge.idle":"Non traduit","card.msg.pending":"En attente de traduction…","card.msg.translating":"Traduction via {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Échec de traduction : {error}","card.msg.unknownError":"Erreur inconnue","card.act.translate":"Traduire","card.act.retry":"Réessayer","card.act.retranslate":"Retraduire","card.act.retranslateTitle":"Ignorer le cache et retraduire","card.act.copy":"Copier","card.act.copied":"Copié","card.act.copyTitle":"Copier la vue actuelle","card.act.starTitle":"Ajouter aux favoris","card.act.unstarTitle":"Retirer des favoris","card.act.collapseTitle":"Replier","card.act.expandTitle":"Déplier","card.act.viewTranslated":"Traduit","card.act.viewBilingual":"Bilingue","card.act.viewOriginal":"Original","card.act.cycleViewTitle":"Changer la vue de cette carte","card.showFull":"Afficher tout ({chars} car.)","card.collapseBack":"Replier","drawer.title":"Préférences et moteurs","drawer.sub":"Partagé entre le panneau latéral et les Hooks ; appliqué immédiatement","drawer.closeAria":"Fermer les paramètres","drawer.dirty":"Modifications non enregistrées","drawer.discard":"Annuler","drawer.save":"Enregistrer","sec.langStyle":"1. Langue et style","sec.appearance":"2. Lecture et apparence","sec.paths":"3. Voies de sortie cumulables","sec.engines":"4. Moteurs et secours","sec.cacheReset":"5. Cache partagé et réinitialisation","set.uiLang":"Langue de l’interface","set.uiLangAuto":"Suivre la langue cible (Auto)","set.targetLang":"Langue cible","set.sourceLang":"Langue source","set.sourceAuto":"Détection auto (auto)","set.customLangOpt":"Code BCP-47 personnalisé…","set.customLangPlaceholder":"ex. it, th, id, nl","set.skipIfTarget":"Ignorer si déjà dans la langue cible","set.translationStyle":"Style de traduction (LLM)","set.style.literal":"Littéral (fidèle au raisonnement)","set.style.fluent":"Fluide (formulation naturelle)","set.style.concise":"Concis (plus compact)","set.glossary":"Glossaire protégé (virgule ou retour à la ligne)","set.glossaryPlaceholder":"ex. Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Thème visuel","set.theme.auto":"Système (Auto)","set.theme.dark":"Atelier Sombre (Dark Atelier)","set.theme.light":"Papier Clair (Light Paper)","set.theme.sepia":"Parchemin Chaud (Warm Parchment)","set.fontScale":"Échelle typographique","set.font.compact":"Compact","set.font.comfortable":"Confortable (recommandé)","set.font.relaxed":"Aéré (lecture longue)","set.bilingualLayout":"Disposition bilingue","set.layout.stacked":"Paragraphes empilés","set.layout.sideBySide":"Côte à côte (2 colonnes)","set.defaultView":"Vue par défaut","set.view.translated":"Traduit uniquement","set.view.bilingual":"Parallèle bilingue","set.view.original":"Original d’abord","set.autoCollapse":"Seuil de repli auto (car., 0 = désactivé)","set.followScroll":"Suivre la session / Défilement auto","set.follow":"Suivre","set.autoScroll":"Défilement auto","set.showMeta":"Afficher modèle et outils","path1.title":"Voie 1 · Panneau latéral (Aux Pane)","path1.desc":"Traduction asynchrone sans bloquer l’Agent, lecture bilingue et comparaison.","path1.autoTranslate":"Traduire automatiquement les nouvelles étapes","path2.title":"Voie 2 · Flux principal (par étape)","path2.desc":"Insère une carte traduite visible uniquement par l’utilisateur via PostInvocation Hook.","path2.format":"Format de carte","path2.skipTools":"Réponse finale uniquement (ignorer les outils)","path2.timeoutMin":"Délai max (ms) / Caractères min","path3.title":"Voie 3 · Flux principal (résumé du tour)","path3.desc":"Aucun blocage pendant les outils ; ajoute un résumé à la fin du tour.","path3.scope":"Portée du résumé","path3.scopeAll":"Toutes les étapes du tour","path3.scopeLatest":"Dernière étape uniquement","path3.format":"Format en ligne","path3.dedupe":"Dédupliquer avec la Voie 2","path3.timeout":"Budget délai (ms)","path4.title":"Voie 4 · Archive Markdown locale","path4.desc":"Synchronise automatiquement les traductions dans un fichier .md local.","path4.outDir":"Dossier d’export (vide = exports/ par défaut)","path4.outDirPlaceholder":"ex. ~/notes/cot-logs","path4.includeOriginal":"Inclure le texte original","fmt.quote":"Carte citation Markdown","fmt.bilingual":"Parallèle bilingue","fmt.compact":"Résumé compact (≤420 car.)","eng.mode":"Stratégie de moteurs","eng.mode.fallback":"Chaîne de secours automatique","eng.mode.primary":"Moteur principal uniquement","eng.mode.dual":"Comparaison double moteur","eng.primary":"Moteur principal","eng.secondary":"Moteur secondaire (comparaison)","eng.priority":"Priorité et test de connexion","eng.test":"Tester","eng.testRunning":"Test de {provider}…","eng.testOk":"{provider} connecté ({ms}ms)","eng.testSample":"Exemple : {sample}","eng.testErr":"Échec de {provider} ({ms}ms) : {error}","eng.ready":"✓ Prêt","eng.noKey":"(Sans clé API)","eng.dsTitle":"Configuration API DeepSeek","eng.oaTitle":"Point de terminaison compatible OpenAI","eng.advTitle":"Avancé : endpoints gratuits, découpage et prompt LLM","eng.displayName":"Nom affiché","eng.apiKeyHintDs":"Clé API (permissions 0600 ; vide = variable {env})","eng.apiKeyHintOa":"Clé API (facultative pour Ollama/vLLM local)","eng.keySaved":"Enregistrée ({masked}), saisissez une nouvelle clé","eng.keyEnv":"Clé détectée dans l’environnement","eng.keyClear":"Effacer","eng.envMaxTokens":"Variable Env / Max Tokens","eng.maxChars":"Taille max de segment (car.)","eng.timeouts":"Délai gratuit / Délai LLM (ms)","eng.customPrompt":"Prompt système LLM (supporte {{targetLanguage}})","eng.resetPrompt":"Par défaut","cache.stats":"Cache persistant : {entries} entrées ({kb} Ko)","cache.hint":"Partagé entre le panneau latéral et les Hooks.","cache.clearBtn":"Vider le cache","cache.resetBtn":"Réinitialiser les préférences","cache.resetHint":"Les clés API enregistrées sont conservées.","toast.saved":"Paramètres enregistrés et appliqués","toast.saveFailed":"Échec de l’enregistrement : {error}","toast.queued":"{count} étape(s) mise(s) en file","toast.allDone":"Toutes les étapes sont déjà traduites ou en file","toast.triggerFailed":"Échec du déclenchement : {error}","toast.exported":"{count} étapes exportées → {path}","toast.exportFailed":"Échec de l’export : {error}","toast.sidebarEnabled":"Panneau latéral réactivé","toast.copied":"Étape {step} copiée","toast.copyFailed":"Échec de la copie","toast.retranslating":"Retraduction de l’étape {step}…","toast.translating":"Traduction de l’étape {step}…","toast.reqFailed":"Échec de la requête : {error}","toast.testing":"Test de {provider}…","toast.testStartFailed":"Impossible de lancer le test : {error}","toast.keyMarkedClear":"Clé marquée pour suppression ; cliquez sur Enregistrer","toast.cacheCleared":"Cache vidé ({count} entrées supprimées)","toast.resetDone":"Préférences réinitialisées","toast.targetChanged":"Langue cible changée en {lang}","toast.uiLangChanged":"Langue de l’interface mise à jour","toast.themeChanged":"Thème changé : {theme}","toast.zenOn":"Mode lecture Zen activé (z pour quitter)","toast.zenOff":"Mode lecture Zen désactivé","toast.layoutChanged":"Disposition bilingue : {layout}","btn.toolsToggleTitle":"Afficher / masquer recherche et filtres (/)","btn.cmdPaletteTitle":"Ouvrir la palette de commandes (Ctrl+K / ⌘K)","btn.zenExit":"Quitter Zen · z","shortcuts.zen":"Mode lecture Zen","shortcuts.cmdk":"Ouvrir la palette de commandes","card.act.moreTitle":"Plus d’actions","card.sharedCode":"Code partagé","cmd.placeholder":"Tapez une commande, langue, thème ou action…","cmd.empty":"Aucune commande correspondante","cmd.group.actions":"Actions rapides","cmd.group.view":"Vue et disposition","cmd.group.theme":"Thèmes","cmd.group.targetLang":"Changer la langue cible","cmd.group.uiLang":"Changer la langue de l’interface","cmd.act.zen":"Basculer le mode Zen","cmd.act.toolsDrawer":"Afficher / masquer recherche et filtres","cmd.act.bilingualLayout":"Basculer bilingue (Empilé ↔ Côte à côte)","cmd.act.foldAll":"Tout replier / Tout déplier","cmd.act.translateAll":"Traduire toutes les étapes","cmd.act.exportNow":"Exporter en Markdown bilingue","cmd.act.settings":"Ouvrir les paramètres complets","cmd.act.clearCache":"Vider le cache de traduction","provider.bing":"Bing (Edge sans clé)","provider.google":"Google (sans clé)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"API compatible OpenAI","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"de":{"app.title":"CoT-Übersetzungs-Canvas","status.working":"Übersetze ({active} aktiv / {queued} wartend)","status.running":"Sitzung aktiv","status.idle":"Bereit","paths.sidebar":"Seitenleiste","paths.step":"Inline (Schritt)","paths.turn":"Zug-Zusammenfassung","paths.md":"MD-Archiv","paths.off":"Alle Pfade pausiert","paths.clickHint":"Kombinierbare Ausgabepfade konfigurieren","view.aria":"Ansichtsmodus","view.translated":"Übersetzt","view.bilingual":"Zweisprachig","view.original":"Original","quick.targetLangTitle":"Zielsprache schnell wechseln","quick.uiLangTitle":"Oberflächensprache wechseln","quick.themeTitle":"Design wechseln (aktuell: {theme})","theme.auto":"Auto","theme.dark":"Dunkles Atelier","theme.light":"Helles Papier","theme.sepia":"Warmes Pergament","btn.settings":"Einstellungen","btn.settingsTitle":"Sprache, Design, Pfade und Übersetzungs-Engines öffnen","conv.selectTitle":"Unterhaltung auswählen","conv.autoFollow":"Aktiver Unterhaltung folgen","search.placeholder":"Gedanken filtern… (/)","btn.translateAll":"Alle übersetzen","btn.translateAllTitle":"Alle unübersetzten Schritte übersetzen","btn.exportNow":"Exportieren","btn.exportNowTitle":"Zweisprachiges Markdown exportieren","btn.foldAll":"Alle einklappen","btn.expandAll":"Alle aufklappen","btn.foldAllTitle":"Alle Karten ein- oder ausklappen","btn.shortcutsTitle":"Tastenkürzel (?)","shortcuts.title":"Tastenkürzel","shortcuts.search":"Suchfeld fokussieren","shortcuts.view":"Übersetzt / Zweisprachig / Original wechseln","shortcuts.nav":"Nächster / vorheriger Schritt","shortcuts.esc":"Schließen oder Suche leeren","shortcuts.help":"Hilfe ein-/ausblenden","filter.all":"Alle","filter.starred":"★ Markiert","filter.untranslated":"Offen","filter.failed":"Fehler","engine.dual":"Dual-Vergleich","engine.fallback":"Fallback-Kette","engine.single":"Einzel-Engine","telemetry.steps":"{total} Schritte","telemetry.translated":"{done} übersetzt","telemetry.failed":"{failed} Fehler","telemetry.cache":"Cache {count}","empty.icon":"CoT","empty.title":"Warte auf Gedankenschritte…","empty.desc":"Sobald das Modell Denkschritte erzeugt, erscheinen Übersetzungen hier in Echtzeit. Öffnen Sie Einstellungen für Sprache, Design und Anbieter.","empty.filteredTitle":"Keine passenden Schritte","empty.filteredDesc":"Filter wechseln oder Suchbegriff löschen.","paused.text":"Automatische Übersetzung der Seitenleiste pausiert.","paused.enable":"Aktivieren","jump.newSteps":"↓ {count} neue Schritte · Zum Ende","jump.latest":"↓ Zum Ende springen","card.turn":"Zug {n}","card.step":"Schritt {n}","card.toolPrefix":"Tools: {tools}","card.primarySource":"Primär","card.secondarySource":"Sekundär","card.badge.translating":"Übersetze…","card.badge.pending":"Wartend","card.badge.error":"Fehler","card.badge.skipped":"Bereits Zielsprache","card.badge.idle":"Unübersetzt","card.msg.pending":"In der Übersetzungswarteschlange…","card.msg.translating":"Übersetze mit {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Übersetzung fehlgeschlagen: {error}","card.msg.unknownError":"Unbekannter Fehler","card.act.translate":"Übersetzen","card.act.retry":"Wiederholen","card.act.retranslate":"Neu übersetzen","card.act.retranslateTitle":"Cache umgehen und neu übersetzen","card.act.copy":"Kopieren","card.act.copied":"Kopiert","card.act.copyTitle":"Aktuelle Kartenansicht kopieren","card.act.starTitle":"Schritt markieren","card.act.unstarTitle":"Markierung entfernen","card.act.collapseTitle":"Einklappen","card.act.expandTitle":"Aufklappen","card.act.viewTranslated":"Übersetzt","card.act.viewBilingual":"Zweisprachig","card.act.viewOriginal":"Original","card.act.cycleViewTitle":"Kartenansicht wechseln","card.showFull":"Vollständig anzeigen ({chars} Z.)","card.collapseBack":"Einklappen","drawer.title":"Einstellungen & Engines","drawer.sub":"Geteilt zwischen Seitenleiste und Hooks; sofort aktiv","drawer.closeAria":"Einstellungen schließen","drawer.dirty":"Ungespeicherte Änderungen","drawer.discard":"Verwerfen","drawer.save":"Speichern","sec.langStyle":"1. Sprache & Stil","sec.appearance":"2. Lesen & Darstellung","sec.paths":"3. Kombinierbare Ausgabepfade","sec.engines":"4. Übersetzungs-Engines & Fallback","sec.cacheReset":"5. Cache & Zurücksetzen","set.uiLang":"Oberflächensprache","set.uiLangAuto":"Zielsprache folgen (Auto)","set.targetLang":"Zielsprache","set.sourceLang":"Quellsprache","set.sourceAuto":"Automatisch (auto)","set.customLangOpt":"Eigenes BCP-47-Tag…","set.customLangPlaceholder":"z. B. it, th, id, nl","set.skipIfTarget":"Überspringen, wenn bereits in Zielsprache","set.translationStyle":"Übersetzungsstil (LLM)","set.style.literal":"Wörtlich (detailgetreu)","set.style.fluent":"Flüssig (natürlicher Ausdruck)","set.style.concise":"Prägnant (kompakt)","set.glossary":"Geschützte Fachbegriffe (Komma oder Zeilenumbruch)","set.glossaryPlaceholder":"z. B. Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Farbthema","set.theme.auto":"System (Auto)","set.theme.dark":"Dunkles Atelier (Dark Atelier)","set.theme.light":"Helles Papier (Light Paper)","set.theme.sepia":"Warmes Pergament (Warm Parchment)","set.fontScale":"Schriftgröße","set.font.compact":"Kompakt","set.font.comfortable":"Komfortabel (empfohlen)","set.font.relaxed":"Großzügig (Langtext)","set.bilingualLayout":"Zweisprachiges Layout","set.layout.stacked":"Untereinander","set.layout.sideBySide":"Nebeneinander (2 Spalten)","set.defaultView":"Standardansicht","set.view.translated":"Nur Übersetzung","set.view.bilingual":"Zweisprachig","set.view.original":"Original zuerst","set.autoCollapse":"Auto-Einklapp-Schwelle (Zeichen, 0 = aus)","set.followScroll":"Sitzung folgen / Auto-Scroll","set.follow":"Folgen","set.autoScroll":"Auto-Scroll","set.showMeta":"Modell- & Tool-Badges anzeigen","path1.title":"Pfad 1 · Seitenleisten-Canvas","path1.desc":"Asynchrone Hintergrundübersetzung ohne Blockierung des Agents.","path1.autoTranslate":"Neue Schritte automatisch übersetzen","path2.title":"Pfad 2 · Chat-Inline (pro Schritt)","path2.desc":"Fügt nur für den Nutzer sichtbare Übersetzungskarten via PostInvocation Hook ein.","path2.format":"Kartenformat","path2.skipTools":"Nur bei finaler Antwort einfügen","path2.timeoutMin":"Timeout (ms) / Min. Zeichen","path3.title":"Pfad 3 · Chat-Inline (Zug-Zusammenfassung)","path3.desc":"Keine Blockierung während Tool-Aufrufen; Zusammenfassung am Zugende.","path3.scope":"Umfang","path3.scopeAll":"Alle Schritte dieses Zugs","path3.scopeLatest":"Nur letzter Schritt","path3.format":"Inline-Format","path3.dedupe":"Mit Pfad 2 deduplizieren","path3.timeout":"Timeout-Budget (ms)","path4.title":"Pfad 4 · Lokales Markdown-Archiv","path4.desc":"Speichert Übersetzungen automatisch als lokale .md-Dateien.","path4.outDir":"Exportordner (leer = Standard exports/)","path4.outDirPlaceholder":"z. B. ~/notes/cot-logs","path4.includeOriginal":"Originaltext mit speichern","fmt.quote":"Markdown-Zitatkarte","fmt.bilingual":"Zweisprachig","fmt.compact":"Kompakt (≤420 Zeichen)","eng.mode":"Anbieter-Strategie","eng.mode.fallback":"Automatische Fallback-Kette","eng.mode.primary":"Nur Primär-Engine","eng.mode.dual":"Dual-Engine-Vergleich","eng.primary":"Primär-Anbieter","eng.secondary":"Sekundär-Anbieter","eng.priority":"Priorität & Verbindungstest","eng.test":"Testen","eng.testRunning":"Teste {provider}…","eng.testOk":"{provider} verbunden ({ms}ms)","eng.testSample":"Beispiel: {sample}","eng.testErr":"{provider} fehlgeschlagen ({ms}ms): {error}","eng.ready":"✓ Bereit","eng.noKey":"(Kein API-Key)","eng.dsTitle":"DeepSeek API-Konfiguration","eng.oaTitle":"OpenAI-kompatibler Endpunkt","eng.advTitle":"Erweitert: Kostenlose Endpunkte, Chunking & LLM-Prompt","eng.displayName":"Anzeigename","eng.apiKeyHintDs":"API-Key (0600 geschützt; leer nutzt Env {env})","eng.apiKeyHintOa":"API-Key (optional für lokales Ollama/vLLM)","eng.keySaved":"Gespeichert ({masked}), neuen Key eingeben","eng.keyEnv":"Aus Umgebungsvariable erkannt","eng.keyClear":"Löschen","eng.envMaxTokens":"Env-Variable / Max Tokens","eng.maxChars":"Max. Segmentgröße (Zeichen)","eng.timeouts":"Free-Timeout / LLM-Timeout (ms)","eng.customPrompt":"LLM-Systemprompt (unterstützt {{targetLanguage}})","eng.resetPrompt":"Standard","cache.stats":"Persistenter Cache: {entries} Einträge ({kb} KB)","cache.hint":"Geteilt zwischen Seitenleiste und Hooks.","cache.clearBtn":"Cache leeren","cache.resetBtn":"Einstellungen zurücksetzen","cache.resetHint":"Gespeicherte API-Keys bleiben erhalten.","toast.saved":"Einstellungen gespeichert und angewendet","toast.saveFailed":"Speichern fehlgeschlagen: {error}","toast.queued":"{count} Schritt(e) eingereiht","toast.allDone":"Alle Schritte bereits übersetzt oder wartend","toast.triggerFailed":"Start fehlgeschlagen: {error}","toast.exported":"{count} Schritte exportiert → {path}","toast.exportFailed":"Export fehlgeschlagen: {error}","toast.sidebarEnabled":"Seitenleiste wieder aktiviert","toast.copied":"Schritt {step} kopiert","toast.copyFailed":"Kopieren fehlgeschlagen","toast.retranslating":"Schritt {step} wird neu übersetzt…","toast.translating":"Schritt {step} wird übersetzt…","toast.reqFailed":"Anfrage fehlgeschlagen: {error}","toast.testing":"Teste {provider}…","toast.testStartFailed":"Teststart fehlgeschlagen: {error}","toast.keyMarkedClear":"Key zum Löschen markiert; zum Bestätigen speichern","toast.cacheCleared":"Cache geleert ({count} Einträge entfernt)","toast.resetDone":"Einstellungen auf Standard zurückgesetzt","toast.targetChanged":"Zielsprache auf {lang} umgestellt","toast.uiLangChanged":"Oberflächensprache aktualisiert","toast.themeChanged":"Design gewechselt: {theme}","toast.zenOn":"Zen-Lesemodus aktiviert (z zum Beenden)","toast.zenOff":"Zen-Lesemodus beendet","toast.layoutChanged":"Zweisprachiges Layout: {layout}","btn.toolsToggleTitle":"Suche & Filter ein-/ausblenden (/)","btn.cmdPaletteTitle":"Befehlspalette öffnen (Ctrl+K / ⌘K)","btn.zenExit":"Zen beenden · z","shortcuts.zen":"Zen-Lesemodus umschalten","shortcuts.cmdk":"Befehlspalette öffnen","card.act.moreTitle":"Weitere Aktionen","card.sharedCode":"Geteilter Code","cmd.placeholder":"Befehl, Sprache, Design oder Aktion eingeben…","cmd.empty":"Keine passenden Befehle","cmd.group.actions":"Schnellaktionen","cmd.group.view":"Ansicht & Layout","cmd.group.theme":"Designs","cmd.group.targetLang":"Zielsprache wechseln","cmd.group.uiLang":"Oberflächensprache wechseln","cmd.act.zen":"Zen-Lesemodus umschalten","cmd.act.toolsDrawer":"Suche & Filter umschalten","cmd.act.bilingualLayout":"Zweisprachig umschalten (Gestapelt ↔ Nebeneinander)","cmd.act.foldAll":"Alle Schritte ein-/ausklappen","cmd.act.translateAll":"Alle unübersetzten Schritte übersetzen","cmd.act.exportNow":"Zweisprachiges Markdown exportieren","cmd.act.settings":"Alle Einstellungen öffnen","cmd.act.clearCache":"Übersetzungscache leeren","provider.bing":"Bing (Edge ohne Key)","provider.google":"Google (ohne Key)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"Benutzerdef. OpenAI-API","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"es":{"app.title":"Lienzo de traducción CoT","status.working":"Traduciendo ({active} activos / {queued} en cola)","status.running":"Sesión activa","status.idle":"En espera","paths.sidebar":"Panel lateral","paths.step":"En línea (paso)","paths.turn":"Resumen del turno","paths.md":"Archivo MD","paths.off":"Todas las rutas en pausa","paths.clickHint":"Configurar rutas de salida combinables","view.aria":"Modo de vista","view.translated":"Traducido","view.bilingual":"Bilingüe","view.original":"Original","quick.targetLangTitle":"Cambiar idioma de destino","quick.uiLangTitle":"Cambiar idioma de la interfaz","quick.themeTitle":"Cambiar tema (actual: {theme})","theme.auto":"Auto","theme.dark":"Atelier Oscuro","theme.light":"Papel Claro","theme.sepia":"Pergamino Cálido","btn.settings":"Ajustes","btn.settingsTitle":"Abrir ajustes de idioma, tema, rutas y motores","conv.selectTitle":"Seleccionar conversación","conv.autoFollow":"Seguir conversación activa","search.placeholder":"Filtrar razonamiento… (/)","btn.translateAll":"Traducir todo","btn.translateAllTitle":"Traducir todos los pasos pendientes","btn.exportNow":"Exportar","btn.exportNowTitle":"Exportar archivo Markdown bilingüe","btn.foldAll":"Plegar todo","btn.expandAll":"Desplegar todo","btn.foldAllTitle":"Plegar o desplegar todas las tarjetas","btn.shortcutsTitle":"Atajos de teclado (?)","shortcuts.title":"Atajos de teclado","shortcuts.search":"Enfocar búsqueda","shortcuts.view":"Cambiar Traducido / Bilingüe / Original","shortcuts.nav":"Paso siguiente / anterior","shortcuts.esc":"Cerrar panel o limpiar búsqueda","shortcuts.help":"Mostrar / ocultar ayuda","filter.all":"Todo","filter.starred":"★ Destacados","filter.untranslated":"Sin traducir","filter.failed":"Fallidos","engine.dual":"Comparación dual","engine.fallback":"Cadena de respaldo","engine.single":"Motor único","telemetry.steps":"{total} pasos","telemetry.translated":"{done} traducidos","telemetry.failed":"{failed} fallidos","telemetry.cache":"Caché {count}","empty.icon":"CoT","empty.title":"Esperando pasos de razonamiento…","empty.desc":"Las traducciones aparecen aquí en tiempo real cuando el modelo razona. Abre Ajustes para personalizar idiomas, tema y motores.","empty.filteredTitle":"No hay pasos coincidentes","empty.filteredDesc":"Cambia el filtro o limpia tu búsqueda.","paused.text":"La traducción automática del panel lateral está en pausa.","paused.enable":"Activar ahora","jump.newSteps":"↓ {count} pasos nuevos · Ir al final","jump.latest":"↓ Ir al final","card.turn":"Turno {n}","card.step":"Paso {n}","card.toolPrefix":"Herramientas: {tools}","card.primarySource":"Principal","card.secondarySource":"Secundario","card.badge.translating":"Traduciendo…","card.badge.pending":"En cola","card.badge.error":"Error","card.badge.skipped":"Ya en idioma destino","card.badge.idle":"Sin traducir","card.msg.pending":"En cola para traducir…","card.msg.translating":"Traduciendo con {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Error de traducción: {error}","card.msg.unknownError":"Error desconocido","card.act.translate":"Traducir","card.act.retry":"Reintentar","card.act.retranslate":"Retraducir","card.act.retranslateTitle":"Ignorar caché y retraducir","card.act.copy":"Copiar","card.act.copied":"Copiado","card.act.copyTitle":"Copiar vista actual","card.act.starTitle":"Destacar paso","card.act.unstarTitle":"Quitar destacado","card.act.collapseTitle":"Plegar","card.act.expandTitle":"Desplegar","card.act.viewTranslated":"Traducido","card.act.viewBilingual":"Bilingüe","card.act.viewOriginal":"Original","card.act.cycleViewTitle":"Cambiar vista de esta tarjeta","card.showFull":"Mostrar completo ({chars} car.)","card.collapseBack":"Plegar","drawer.title":"Preferencias y motores","drawer.sub":"Compartido entre el panel lateral y los Hooks; aplica al guardar","drawer.closeAria":"Cerrar ajustes","drawer.dirty":"Cambios sin guardar","drawer.discard":"Descartar","drawer.save":"Guardar","sec.langStyle":"1. Idioma y estilo","sec.appearance":"2. Lectura y apariencia","sec.paths":"3. Rutas de salida combinables","sec.engines":"4. Motores y respaldo","sec.cacheReset":"5. Caché compartida y restablecer","set.uiLang":"Idioma de la interfaz","set.uiLangAuto":"Seguir idioma de destino (Auto)","set.targetLang":"Idioma de destino","set.sourceLang":"Idioma de origen","set.sourceAuto":"Detectar automáticamente (auto)","set.customLangOpt":"Etiqueta BCP-47 personalizada…","set.customLangPlaceholder":"ej. it, th, id, nl","set.skipIfTarget":"Omitir si ya está en el idioma destino","set.translationStyle":"Estilo de traducción (LLM)","set.style.literal":"Literal (fiel al razonamiento)","set.style.fluent":"Fluido (redacción natural)","set.style.concise":"Conciso (más breve)","set.glossary":"Glosario protegido (coma o salto de línea)","set.glossaryPlaceholder":"ej. Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Tema visual","set.theme.auto":"Sistema (Auto)","set.theme.dark":"Atelier Oscuro (Dark Atelier)","set.theme.light":"Papel Claro (Light Paper)","set.theme.sepia":"Pergamino Cálido (Warm Parchment)","set.fontScale":"Tamaño de texto","set.font.compact":"Compacto","set.font.comfortable":"Cómodo (recomendado)","set.font.relaxed":"Amplio (lectura larga)","set.bilingualLayout":"Diseño bilingüe","set.layout.stacked":"Párrafos apilados","set.layout.sideBySide":"Lado a lado (2 columnas)","set.defaultView":"Vista predeterminada","set.view.translated":"Solo traducido","set.view.bilingual":"Paralelo bilingüe","set.view.original":"Original primero","set.autoCollapse":"Umbral de plegado auto (car., 0 = no)","set.followScroll":"Seguir sesión / Autodesplazamiento","set.follow":"Seguir","set.autoScroll":"Autodesplazar","set.showMeta":"Mostrar insignias de modelo y herramientas","path1.title":"Ruta 1 · Panel lateral (Aux Pane)","path1.desc":"Traducción asíncrona sin bloquear al Agente, lectura bilingüe y comparación.","path1.autoTranslate":"Traducir automáticamente nuevos pasos","path2.title":"Ruta 2 · Chat en línea (por paso)","path2.desc":"Inyecta tarjetas traducidas solo para el usuario vía PostInvocation Hook.","path2.format":"Formato de tarjeta","path2.skipTools":"Solo respuesta final (omitir herramientas)","path2.timeoutMin":"Límite (ms) / Mín. caracteres","path3.title":"Ruta 3 · Chat en línea (resumen del turno)","path3.desc":"Sin bloqueo en bucles de herramientas; resume al finalizar el turno.","path3.scope":"Alcance","path3.scopeAll":"Todos los pasos del turno","path3.scopeLatest":"Solo último paso","path3.format":"Formato en línea","path3.dedupe":"Deduplicar con Ruta 2","path3.timeout":"Presupuesto de tiempo (ms)","path4.title":"Ruta 4 · Archivo Markdown local","path4.desc":"Guarda automáticamente las traducciones en archivos .md locales.","path4.outDir":"Carpeta de exportación (vacío = exports/)","path4.outDirPlaceholder":"ej. ~/notes/cot-logs","path4.includeOriginal":"Incluir texto original","fmt.quote":"Tarjeta de cita Markdown","fmt.bilingual":"Paralelo bilingüe","fmt.compact":"Resumen compacto (≤420 car.)","eng.mode":"Estrategia de motores","eng.mode.fallback":"Cadena de respaldo automática","eng.mode.primary":"Solo motor principal","eng.mode.dual":"Comparación dual","eng.primary":"Motor principal","eng.secondary":"Motor secundario","eng.priority":"Prioridad y prueba de conexión","eng.test":"Probar","eng.testRunning":"Probando {provider}…","eng.testOk":"{provider} conectado ({ms}ms)","eng.testSample":"Muestra: {sample}","eng.testErr":"Error en {provider} ({ms}ms): {error}","eng.ready":"✓ Listo","eng.noKey":"(Sin clave API)","eng.dsTitle":"Configuración API DeepSeek","eng.oaTitle":"Endpoint compatible con OpenAI","eng.advTitle":"Avanzado: endpoints gratuitos, segmentación y prompt LLM","eng.displayName":"Nombre visible","eng.apiKeyHintDs":"Clave API (permisos 0600; vacío usa env {env})","eng.apiKeyHintOa":"Clave API (opcional para Ollama/vLLM local)","eng.keySaved":"Guardada ({masked}), escribe una nueva clave","eng.keyEnv":"Detectada desde variable de entorno","eng.keyClear":"Borrar","eng.envMaxTokens":"Variable Env / Max Tokens","eng.maxChars":"Tamaño máx. de bloque (car.)","eng.timeouts":"Timeout gratis / Timeout LLM (ms)","eng.customPrompt":"Prompt del sistema LLM (admite {{targetLanguage}})","eng.resetPrompt":"Predeterminado","cache.stats":"Caché persistente: {entries} entradas ({kb} KB)","cache.hint":"Compartida entre el panel lateral y los Hooks.","cache.clearBtn":"Limpiar caché","cache.resetBtn":"Restablecer preferencias","cache.resetHint":"Las claves API guardadas se conservan.","toast.saved":"Ajustes guardados y aplicados","toast.saveFailed":"Error al guardar: {error}","toast.queued":"{count} paso(s) en cola","toast.allDone":"Todos los pasos ya están traducidos o en cola","toast.triggerFailed":"Error al iniciar: {error}","toast.exported":"{count} pasos exportados → {path}","toast.exportFailed":"Error al exportar: {error}","toast.sidebarEnabled":"Panel lateral reactivado","toast.copied":"Paso {step} copiado","toast.copyFailed":"Error al copiar","toast.retranslating":"Retraduciendo paso {step}…","toast.translating":"Traduciendo paso {step}…","toast.reqFailed":"Error en solicitud: {error}","toast.testing":"Probando {provider}…","toast.testStartFailed":"No se pudo iniciar la prueba: {error}","toast.keyMarkedClear":"Clave marcada para borrar; guarda para confirmar","toast.cacheCleared":"Caché limpiada ({count} entradas eliminadas)","toast.resetDone":"Preferencias restablecidas","toast.targetChanged":"Idioma destino cambiado a {lang}","toast.uiLangChanged":"Idioma de la interfaz actualizado","toast.themeChanged":"Tema cambiado a {theme}","toast.zenOn":"Modo lectura Zen activado (z para salir)","toast.zenOff":"Modo lectura Zen desactivado","toast.layoutChanged":"Diseño bilingüe: {layout}","btn.toolsToggleTitle":"Mostrar / ocultar búsqueda y filtros (/)","btn.cmdPaletteTitle":"Abrir paleta de comandos (Ctrl+K / ⌘K)","btn.zenExit":"Salir de Zen · z","shortcuts.zen":"Alternar modo lectura Zen","shortcuts.cmdk":"Abrir paleta de comandos","card.act.moreTitle":"Más acciones","card.sharedCode":"Código compartido","cmd.placeholder":"Escribe un comando, idioma, tema o acción…","cmd.empty":"Sin comandos coincidentes","cmd.group.actions":"Acciones rápidas","cmd.group.view":"Vista y diseño","cmd.group.theme":"Temas","cmd.group.targetLang":"Cambiar idioma destino","cmd.group.uiLang":"Cambiar idioma de interfaz","cmd.act.zen":"Alternar modo Zen","cmd.act.toolsDrawer":"Mostrar / ocultar búsqueda y filtros","cmd.act.bilingualLayout":"Alternar bilingüe (Apilado ↔ Lado a lado)","cmd.act.foldAll":"Plegar / desplegar todos los pasos","cmd.act.translateAll":"Traducir todos los pasos","cmd.act.exportNow":"Exportar Markdown bilingüe","cmd.act.settings":"Abrir ajustes completos","cmd.act.clearCache":"Limpiar caché de traducción","provider.bing":"Bing (Edge sin clave)","provider.google":"Google (sin clave)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"API compatible OpenAI","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"ru":{"app.title":"Холст перевода CoT","status.working":"Перевод ({active} в работе / {queued} в очереди)","status.running":"Сессия активна","status.idle":"Ожидание","paths.sidebar":"Боковая панель","paths.step":"В чате (шаг)","paths.turn":"Итог хода","paths.md":"Архив MD","paths.off":"Все пути на паузе","paths.clickHint":"Настроить комбинируемые пути вывода","view.aria":"Режим просмотра","view.translated":"Перевод","view.bilingual":"Двуязычный","view.original":"Оригинал","quick.targetLangTitle":"Быстро сменить язык перевода","quick.uiLangTitle":"Сменить язык интерфейса","quick.themeTitle":"Сменить тему (сейчас: {theme})","theme.auto":"Авто","theme.dark":"Тёмное ателье","theme.light":"Светлая бумага","theme.sepia":"Тёплый пергамент","btn.settings":"Настройки","btn.settingsTitle":"Открыть настройки языка, темы, путей и движков","conv.selectTitle":"Выбрать диалог","conv.autoFollow":"Следить за активным диалогом","search.placeholder":"Фильтр рассуждений… (/)","btn.translateAll":"Перевести всё","btn.translateAllTitle":"Перевести все непереведённые шаги","btn.exportNow":"Экспорт","btn.exportNowTitle":"Экспортировать двуязычный Markdown","btn.foldAll":"Свернуть всё","btn.expandAll":"Развернуть всё","btn.foldAllTitle":"Свернуть или развернуть все шаги","btn.shortcutsTitle":"Горячие клавиши (?)","shortcuts.title":"Горячие клавиши","shortcuts.search":"Фокус на поиск","shortcuts.view":"Переключить Перевод / Двуязычный / Оригинал","shortcuts.nav":"Следующий / предыдущий шаг","shortcuts.esc":"Закрыть панель или очистить поиск","shortcuts.help":"Показать / скрыть справку","filter.all":"Все","filter.starred":"★ Избранные","filter.untranslated":"Без перевода","filter.failed":"Ошибки","engine.dual":"Двойное сравнение","engine.fallback":"Цепочка резерва","engine.single":"Один движок","telemetry.steps":"{total} шагов","telemetry.translated":"переведено {done}","telemetry.failed":"ошибок {failed}","telemetry.cache":"Кэш {count}","empty.icon":"CoT","empty.title":"Ожидание шагов рассуждения…","empty.desc":"Когда модель начнёт рассуждать, переводы появятся здесь в реальном времени. Откройте Настройки для выбора языков, темы и движков.","empty.filteredTitle":"Нет подходящих шагов","empty.filteredDesc":"Измените фильтр или очистите поиск.","paused.text":"Автоперевод боковой панели на паузе.","paused.enable":"Включить","jump.newSteps":"↓ Новых шагов: {count} · К последнему","jump.latest":"↓ К последнему","card.turn":"Ход {n}","card.step":"Шаг {n}","card.toolPrefix":"Инструменты: {tools}","card.primarySource":"Основной","card.secondarySource":"Второй","card.badge.translating":"Перевод…","card.badge.pending":"В очереди","card.badge.error":"Ошибка","card.badge.skipped":"Уже на целевом языке","card.badge.idle":"Не переведено","card.msg.pending":"В очереди на перевод…","card.msg.translating":"Перевод через {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Ошибка перевода: {error}","card.msg.unknownError":"Неизвестная ошибка","card.act.translate":"Перевести","card.act.retry":"Повторить","card.act.retranslate":"Перевести заново","card.act.retranslateTitle":"Игнорировать кэш и перевести заново","card.act.copy":"Копировать","card.act.copied":"Скопировано","card.act.copyTitle":"Копировать текущее представление","card.act.starTitle":"В избранное","card.act.unstarTitle":"Убрать из избранного","card.act.collapseTitle":"Свернуть","card.act.expandTitle":"Развернуть","card.act.viewTranslated":"Перевод","card.act.viewBilingual":"Двуязычный","card.act.viewOriginal":"Оригинал","card.act.cycleViewTitle":"Переключить вид карточки","card.showFull":"Показать полностью ({chars} симв.)","card.collapseBack":"Свернуть","drawer.title":"Настройки и движки","drawer.sub":"Общие для боковой панели и Hook; применяются сразу","drawer.closeAria":"Закрыть настройки","drawer.dirty":"Есть несохранённые изменения","drawer.discard":"Отмена","drawer.save":"Сохранить","sec.langStyle":"1. Язык и стиль","sec.appearance":"2. Чтение и внешний вид","sec.paths":"3. Комбинируемые пути вывода","sec.engines":"4. Движки перевода и резерв","sec.cacheReset":"5. Общий кэш и сброс","set.uiLang":"Язык интерфейса","set.uiLangAuto":"Следовать языку перевода (Авто)","set.targetLang":"Язык перевода","set.sourceLang":"Исходный язык","set.sourceAuto":"Автоопределение (auto)","set.customLangOpt":"Свой тег BCP-47…","set.customLangPlaceholder":"напр. it, th, id, nl","set.skipIfTarget":"Пропускать, если уже на целевом языке","set.translationStyle":"Стиль перевода (LLM)","set.style.literal":"Точный (сохранять детали)","set.style.fluent":"Естественный (плавный текст)","set.style.concise":"Краткий (сжатый)","set.glossary":"Защищённые термины (через запятую или строку)","set.glossaryPlaceholder":"напр. Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Цветовая тема","set.theme.auto":"Системная (Auto)","set.theme.dark":"Тёмное ателье (Dark Atelier)","set.theme.light":"Светлая бумага (Light Paper)","set.theme.sepia":"Тёплый пергамент (Warm Parchment)","set.fontScale":"Масштаб шрифта","set.font.compact":"Компактный","set.font.comfortable":"Комфортный (рекомендуется)","set.font.relaxed":"Свободный (длинные тексты)","set.bilingualLayout":"Двуязычная раскладка","set.layout.stacked":"Абзацы друг под другом","set.layout.sideBySide":"Рядом (2 колонки)","set.defaultView":"Вид по умолчанию","set.view.translated":"Только перевод","set.view.bilingual":"Двуязычный","set.view.original":"Сначала оригинал","set.autoCollapse":"Автосворачивание (симв., 0 = выкл)","set.followScroll":"Следить за диалогом / Автопрокрутка","set.follow":"Следить","set.autoScroll":"Автопрокрутка","set.showMeta":"Показывать модель и инструменты","path1.title":"Путь 1 · Боковая панель (Aux Pane)","path1.desc":"Асинхронный перевод без блокировки агента.","path1.autoTranslate":"Автоперевод новых шагов","path2.title":"Путь 2 · В чате (после каждого шага)","path2.desc":"Добавляет карточки перевода, видимые только пользователю.","path2.format":"Формат карточки","path2.skipTools":"Только финальный ответ","path2.timeoutMin":"Таймаут (мс) / Мин. символов","path3.title":"Путь 3 · В чате (итог хода)","path3.desc":"Без задержек при вызовах инструментов; итог в конце хода.","path3.scope":"Охват","path3.scopeAll":"Все шаги хода","path3.scopeLatest":"Только последний шаг","path3.format":"Формат","path3.dedupe":"Исключать дубли с Путём 2","path3.timeout":"Бюджет таймаута (мс)","path4.title":"Путь 4 · Локальный архив Markdown","path4.desc":"Автоматически сохраняет переводы в локальные .md файлы.","path4.outDir":"Папка экспорта (пусто = exports/)","path4.outDirPlaceholder":"напр. ~/notes/cot-logs","path4.includeOriginal":"Сохранять оригинал","fmt.quote":"Цитата Markdown","fmt.bilingual":"Двуязычный","fmt.compact":"Кратко (≤420 симв.)","eng.mode":"Стратегия движков","eng.mode.fallback":"Автоматическая цепочка резерва","eng.mode.primary":"Только основной движок","eng.mode.dual":"Сравнение двух движков","eng.primary":"Основной движок","eng.secondary":"Второй движок","eng.priority":"Приоритет и проверка связи","eng.test":"Тест","eng.testRunning":"Проверка {provider}…","eng.testOk":"{provider} подключён ({ms}мс)","eng.testSample":"Пример: {sample}","eng.testErr":"Ошибка {provider} ({ms}мс): {error}","eng.ready":"✓ Готов","eng.noKey":"(Нет API-ключа)","eng.dsTitle":"Настройка DeepSeek API","eng.oaTitle":"OpenAI-совместимый эндпоинт","eng.advTitle":"Дополнительно: бесплатные эндпоинты, лимиты и промпт LLM","eng.displayName":"Отображаемое имя","eng.apiKeyHintDs":"API-ключ (0600; пусто = переменная {env})","eng.apiKeyHintOa":"API-ключ (необязателен для Ollama/vLLM)","eng.keySaved":"Сохранён ({masked}), введите новый ключ","eng.keyEnv":"Обнаружен в переменной окружения","eng.keyClear":"Очистить","eng.envMaxTokens":"Переменная Env / Max Tokens","eng.maxChars":"Макс. размер блока (симв.)","eng.timeouts":"Таймаут бесплат. / LLM (мс)","eng.customPrompt":"Системный промпт LLM ({{targetLanguage}})","eng.resetPrompt":"По умолчанию","cache.stats":"Постоянный кэш: {entries} записей ({kb} КБ)","cache.hint":"Общий для боковой панели и Hook.","cache.clearBtn":"Очистить кэш","cache.resetBtn":"Сбросить настройки","cache.resetHint":"Сохранённые API-ключи сохраняются.","toast.saved":"Настройки сохранены и применены","toast.saveFailed":"Ошибка сохранения: {error}","toast.queued":"В очередь добавлено шагов: {count}","toast.allDone":"Все шаги уже переведены или в очереди","toast.triggerFailed":"Ошибка запуска: {error}","toast.exported":"Экспортировано {count} шагов → {path}","toast.exportFailed":"Ошибка экспорта: {error}","toast.sidebarEnabled":"Боковая панель снова включена","toast.copied":"Шаг {step} скопирован","toast.copyFailed":"Не удалось скопировать","toast.retranslating":"Повторный перевод шага {step}…","toast.translating":"Перевод шага {step}…","toast.reqFailed":"Ошибка запроса: {error}","toast.testing":"Проверка {provider}…","toast.testStartFailed":"Не удалось запустить тест: {error}","toast.keyMarkedClear":"Ключ помечен к удалению; нажмите Сохранить","toast.cacheCleared":"Кэш очищен (удалено {count})","toast.resetDone":"Настройки сброшены по умолчанию","toast.targetChanged":"Язык перевода изменён на {lang}","toast.uiLangChanged":"Язык интерфейса обновлён","toast.themeChanged":"Тема изменена: {theme}","toast.zenOn":"Режим чтения Zen включён (z для выхода)","toast.zenOff":"Режим чтения Zen выключен","toast.layoutChanged":"Двуязычная раскладка: {layout}","btn.toolsToggleTitle":"Показать / скрыть поиск и фильтры (/)","btn.cmdPaletteTitle":"Открыть палитру команд (Ctrl+K / ⌘K)","btn.zenExit":"Выйти из Zen · z","shortcuts.zen":"Переключить режим Zen","shortcuts.cmdk":"Открыть палитру команд","card.act.moreTitle":"Другие действия","card.sharedCode":"Общий код","cmd.placeholder":"Введите команду, язык, тему или действие…","cmd.empty":"Нет подходящих команд","cmd.group.actions":"Быстрые действия","cmd.group.view":"Вид и раскладка","cmd.group.theme":"Темы","cmd.group.targetLang":"Сменить язык перевода","cmd.group.uiLang":"Сменить язык интерфейса","cmd.act.zen":"Переключить режим Zen","cmd.act.toolsDrawer":"Показать / скрыть поиск и фильтры","cmd.act.bilingualLayout":"Переключить раскладку (Стопкой ↔ Рядом)","cmd.act.foldAll":"Свернуть / развернуть все шаги","cmd.act.translateAll":"Перевести все шаги","cmd.act.exportNow":"Экспортировать двуязычный Markdown","cmd.act.settings":"Открыть полные настройки","cmd.act.clearCache":"Очистить кэш переводов","provider.bing":"Bing (Edge без ключа)","provider.google":"Google (без ключа)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"Совместимый с OpenAI API","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"pt":{"app.title":"Tela de tradução CoT","status.working":"Traduzindo ({active} ativos / {queued} na fila)","status.running":"Sessão ativa","status.idle":"Em espera","paths.sidebar":"Painel lateral","paths.step":"No chat (passo)","paths.turn":"Resumo do turno","paths.md":"Arquivo MD","paths.off":"Todas as rotas pausadas","paths.clickHint":"Configurar rotas de saída combináveis","view.aria":"Modo de exibição","view.translated":"Traduzido","view.bilingual":"Bilíngue","view.original":"Original","quick.targetLangTitle":"Trocar idioma de destino","quick.uiLangTitle":"Trocar idioma da interface","quick.themeTitle":"Trocar tema (atual: {theme})","theme.auto":"Auto","theme.dark":"Atelier Escuro","theme.light":"Papel Claro","theme.sepia":"Pergaminho Quente","btn.settings":"Configurações","btn.settingsTitle":"Abrir idioma, tema, rotas e motores","conv.selectTitle":"Selecionar conversa","conv.autoFollow":"Seguir conversa ativa","search.placeholder":"Filtrar raciocínio… (/)","btn.translateAll":"Traduzir tudo","btn.translateAllTitle":"Traduzir todos os passos pendentes","btn.exportNow":"Exportar","btn.exportNowTitle":"Exportar Markdown bilíngue agora","btn.foldAll":"Recolher tudo","btn.expandAll":"Expandir tudo","btn.foldAllTitle":"Recolher ou expandir todos os cartões","btn.shortcutsTitle":"Atalhos de teclado (?)","shortcuts.title":"Atalhos de teclado","shortcuts.search":"Focar busca","shortcuts.view":"Alternar Traduzido / Bilíngue / Original","shortcuts.nav":"Próximo / passo anterior","shortcuts.esc":"Fechar painel ou limpar busca","shortcuts.help":"Mostrar / ocultar ajuda","filter.all":"Todos","filter.starred":"★ Favoritos","filter.untranslated":"Não traduzidos","filter.failed":"Falhas","engine.dual":"Comparação dupla","engine.fallback":"Cadeia de fallback","engine.single":"Motor único","telemetry.steps":"{total} passos","telemetry.translated":"{done} traduzidos","telemetry.failed":"{failed} falhas","telemetry.cache":"Cache {count}","empty.icon":"CoT","empty.title":"Aguardando etapas de raciocínio…","empty.desc":"As traduções aparecem aqui em tempo real conforme o modelo gera seu raciocínio. Abra Configurações para personalizar idiomas, tema e motores.","empty.filteredTitle":"Nenhum passo correspondente","empty.filteredDesc":"Tente trocar o filtro ou limpar a busca.","paused.text":"A tradução automática do painel lateral está pausada.","paused.enable":"Reativar","jump.newSteps":"↓ {count} novos passos · Ir ao final","jump.latest":"↓ Ir ao final","card.turn":"Turno {n}","card.step":"Passo {n}","card.toolPrefix":"Ferramentas: {tools}","card.primarySource":"Principal","card.secondarySource":"Secundário","card.badge.translating":"Traduzindo…","card.badge.pending":"Na fila","card.badge.error":"Erro","card.badge.skipped":"Já no idioma destino","card.badge.idle":"Não traduzido","card.msg.pending":"Na fila de tradução…","card.msg.translating":"Traduzindo via {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Falha na tradução: {error}","card.msg.unknownError":"Erro desconhecido","card.act.translate":"Traduzir","card.act.retry":"Tentar novamente","card.act.retranslate":"Retraduzir","card.act.retranslateTitle":"Ignorar cache e retraduzir","card.act.copy":"Copiar","card.act.copied":"Copiado","card.act.copyTitle":"Copiar visualização atual","card.act.starTitle":"Favoritar passo","card.act.unstarTitle":"Remover favorito","card.act.collapseTitle":"Recolher","card.act.expandTitle":"Expandir","card.act.viewTranslated":"Traduzido","card.act.viewBilingual":"Bilíngue","card.act.viewOriginal":"Original","card.act.cycleViewTitle":"Alternar visualização do cartão","card.showFull":"Mostrar completo ({chars} car.)","card.collapseBack":"Recolher","drawer.title":"Preferências e motores","drawer.sub":"Compartilhado entre o painel lateral e Hooks; aplicado ao salvar","drawer.closeAria":"Fechar configurações","drawer.dirty":"Alterações não salvas","drawer.discard":"Descartar","drawer.save":"Salvar","sec.langStyle":"1. Idioma e estilo","sec.appearance":"2. Leitura e aparência","sec.paths":"3. Rotas de saída combináveis","sec.engines":"4. Motores e fallback","sec.cacheReset":"5. Cache compartilhado e redefinição","set.uiLang":"Idioma da interface","set.uiLangAuto":"Seguir idioma de destino (Auto)","set.targetLang":"Idioma de destino","set.sourceLang":"Idioma de origem","set.sourceAuto":"Detectar automaticamente (auto)","set.customLangOpt":"Tag BCP-47 personalizada…","set.customLangPlaceholder":"ex. it, th, id, nl","set.skipIfTarget":"Pular se já estiver no idioma destino","set.translationStyle":"Estilo de tradução (LLM)","set.style.literal":"Literal (fiel ao raciocínio)","set.style.fluent":"Fluente (redação natural)","set.style.concise":"Conciso (mais enxuto)","set.glossary":"Glossário protegido (vírgula ou linha)","set.glossaryPlaceholder":"ex. Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Tema de cores","set.theme.auto":"Sistema (Auto)","set.theme.dark":"Atelier Escuro (Dark Atelier)","set.theme.light":"Papel Claro (Light Paper)","set.theme.sepia":"Pergaminho Quente (Warm Parchment)","set.fontScale":"Escala tipográfica","set.font.compact":"Compacto","set.font.comfortable":"Confortável (recomendado)","set.font.relaxed":"Espaçoso (leitura longa)","set.bilingualLayout":"Layout bilíngue","set.layout.stacked":"Parágrafos empilhados","set.layout.sideBySide":"Lado a lado (2 colunas)","set.defaultView":"Visualização padrão","set.view.translated":"Apenas traduzido","set.view.bilingual":"Paralelo bilíngue","set.view.original":"Original primeiro","set.autoCollapse":"Limite para recolher auto (car., 0 = off)","set.followScroll":"Seguir sessão / Rolagem automática","set.follow":"Seguir","set.autoScroll":"Rolagem auto","set.showMeta":"Mostrar selos de modelo e ferramentas","path1.title":"Rota 1 · Painel lateral (Aux Pane)","path1.desc":"Tradução assíncrona sem bloquear o Agente.","path1.autoTranslate":"Traduzir novos passos automaticamente","path2.title":"Rota 2 · Chat inline (por passo)","path2.desc":"Insere cartões traduzidos visíveis apenas ao usuário via PostInvocation Hook.","path2.format":"Formato do cartão","path2.skipTools":"Apenas resposta final","path2.timeoutMin":"Timeout (ms) / Mín. caracteres","path3.title":"Rota 3 · Chat inline (resumo do turno)","path3.desc":"Sem bloqueio durante ferramentas; resume ao concluir o turno.","path3.scope":"Escopo","path3.scopeAll":"Todos os passos do turno","path3.scopeLatest":"Apenas último passo","path3.format":"Formato inline","path3.dedupe":"Evitar duplicação com Rota 2","path3.timeout":"Orçamento de tempo (ms)","path4.title":"Rota 4 · Arquivo Markdown local","path4.desc":"Salva traduções automaticamente em arquivos .md locais.","path4.outDir":"Pasta de exportação (vazio = exports/)","path4.outDirPlaceholder":"ex. ~/notes/cot-logs","path4.includeOriginal":"Incluir texto original","fmt.quote":"Cartão citação Markdown","fmt.bilingual":"Paralelo bilíngue","fmt.compact":"Resumo compacto (≤420 car.)","eng.mode":"Estratégia de motores","eng.mode.fallback":"Cadeia de fallback automática","eng.mode.primary":"Apenas motor principal","eng.mode.dual":"Comparação dupla","eng.primary":"Motor principal","eng.secondary":"Motor secundário","eng.priority":"Prioridade e teste de conexão","eng.test":"Testar","eng.testRunning":"Testando {provider}…","eng.testOk":"{provider} conectado ({ms}ms)","eng.testSample":"Amostra: {sample}","eng.testErr":"Falha em {provider} ({ms}ms): {error}","eng.ready":"✓ Pronto","eng.noKey":"(Sem chave API)","eng.dsTitle":"Configuração API DeepSeek","eng.oaTitle":"Endpoint compatível com OpenAI","eng.advTitle":"Avançado: endpoints gratuitos, blocos e prompt LLM","eng.displayName":"Nome de exibição","eng.apiKeyHintDs":"Chave API (0600; vazio usa env {env})","eng.apiKeyHintOa":"Chave API (opcional para Ollama/vLLM local)","eng.keySaved":"Salva ({masked}), digite nova chave","eng.keyEnv":"Detectada por variável de ambiente","eng.keyClear":"Limpar","eng.envMaxTokens":"Variável Env / Max Tokens","eng.maxChars":"Tamanho máx. do bloco (car.)","eng.timeouts":"Timeout grátis / LLM (ms)","eng.customPrompt":"Prompt de sistema LLM ({{targetLanguage}})","eng.resetPrompt":"Padrão","cache.stats":"Cache persistente: {entries} entradas ({kb} KB)","cache.hint":"Compartilhado entre painel lateral e Hooks.","cache.clearBtn":"Limpar cache","cache.resetBtn":"Redefinir preferências","cache.resetHint":"Chaves API salvas são preservadas.","toast.saved":"Configurações salvas e aplicadas","toast.saveFailed":"Falha ao salvar: {error}","toast.queued":"{count} passo(s) na fila","toast.allDone":"Todos os passos já traduzidos ou na fila","toast.triggerFailed":"Falha ao iniciar: {error}","toast.exported":"{count} passos exportados → {path}","toast.exportFailed":"Falha ao exportar: {error}","toast.sidebarEnabled":"Painel lateral reativado","toast.copied":"Passo {step} copiado","toast.copyFailed":"Falha ao copiar","toast.retranslating":"Retraduzindo passo {step}…","toast.translating":"Traduzindo passo {step}…","toast.reqFailed":"Falha na requisição: {error}","toast.testing":"Testando {provider}…","toast.testStartFailed":"Falha ao iniciar teste: {error}","toast.keyMarkedClear":"Chave marcada para remoção; clique em Salvar","toast.cacheCleared":"Cache limpo ({count} itens removidos)","toast.resetDone":"Preferências redefinidas","toast.targetChanged":"Idioma de destino alterado para {lang}","toast.uiLangChanged":"Idioma da interface atualizado","toast.themeChanged":"Tema alterado para {theme}","toast.zenOn":"Modo leitura Zen ativado (z para sair)","toast.zenOff":"Modo leitura Zen desativado","toast.layoutChanged":"Layout bilíngue: {layout}","btn.toolsToggleTitle":"Mostrar / ocultar busca e filtros (/)","btn.cmdPaletteTitle":"Abrir paleta de comandos (Ctrl+K / ⌘K)","btn.zenExit":"Sair do Zen · z","shortcuts.zen":"Alternar modo Zen","shortcuts.cmdk":"Abrir paleta de comandos","card.act.moreTitle":"Mais ações","card.sharedCode":"Código compartilhado","cmd.placeholder":"Digite um comando, idioma, tema ou ação…","cmd.empty":"Nenhum comando correspondente","cmd.group.actions":"Ações rápidas","cmd.group.view":"Visualização e layout","cmd.group.theme":"Temas","cmd.group.targetLang":"Trocar idioma de destino","cmd.group.uiLang":"Trocar idioma da interface","cmd.act.zen":"Alternar modo Zen","cmd.act.toolsDrawer":"Mostrar / ocultar busca e filtros","cmd.act.bilingualLayout":"Alternar bilíngue (Empilhado ↔ Lado a lado)","cmd.act.foldAll":"Recolher / expandir todos os passos","cmd.act.translateAll":"Traduzir todos os passos","cmd.act.exportNow":"Exportar Markdown bilíngue","cmd.act.settings":"Abrir configurações completas","cmd.act.clearCache":"Limpar cache de tradução","provider.bing":"Bing (Edge sem chave)","provider.google":"Google (sem chave)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"API compatível OpenAI","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"vi":{"app.title":"Khung dịch suy luận CoT","status.working":"Đang dịch ({active} chạy / {queued} chờ)","status.running":"Phiên đang chạy","status.idle":"Sẵn sàng","paths.sidebar":"Thanh bên","paths.step":"Nội tuyến (bước)","paths.turn":"Tóm tắt lượt","paths.md":"Lưu trữ MD","paths.off":"Tất cả luồng đang tạm dừng","paths.clickHint":"Cấu hình các luồng xuất kết hợp","view.aria":"Chế độ xem","view.translated":"Bản dịch","view.bilingual":"Song ngữ","view.original":"Bản gốc","quick.targetLangTitle":"Đổi nhanh ngôn ngữ đích","quick.uiLangTitle":"Đổi ngôn ngữ giao diện","quick.themeTitle":"Đổi giao diện (hiện tại: {theme})","theme.auto":"Tự động","theme.dark":"Atelier Tối","theme.light":"Giấy Sáng","theme.sepia":"Giấy Ấm","btn.settings":"Cài đặt","btn.settingsTitle":"Mở cài đặt ngôn ngữ, giao diện và bộ dịch","conv.selectTitle":"Chọn hội thoại theo dõi","conv.autoFollow":"Tự theo dõi hội thoại hiện tại","search.placeholder":"Lọc nội dung suy luận… (/)","btn.translateAll":"Dịch tất cả","btn.translateAllTitle":"Dịch mọi bước chưa dịch","btn.exportNow":"Xuất","btn.exportNowTitle":"Xuất Markdown song ngữ ngay","btn.foldAll":"Thu gọn hết","btn.expandAll":"Mở rộng hết","btn.foldAllTitle":"Thu gọn hoặc mở rộng mọi thẻ","btn.shortcutsTitle":"Phím tắt (?)","shortcuts.title":"Phím tắt bàn phím","shortcuts.search":"Trỏ vào ô tìm kiếm","shortcuts.view":"Đổi Bản dịch / Song ngữ / Bản gốc","shortcuts.nav":"Bước tiếp / trước","shortcuts.esc":"Đóng ngăn hoặc xóa tìm kiếm","shortcuts.help":"Hiện / ẩn trợ giúp","filter.all":"Tất cả","filter.starred":"★ Đã gắn sao","filter.untranslated":"Chưa dịch","filter.failed":"Lỗi","engine.dual":"So sánh kép","engine.fallback":"Chuỗi dự phòng","engine.single":"Một bộ dịch","telemetry.steps":"{total} bước","telemetry.translated":"đã dịch {done}","telemetry.failed":"lỗi {failed}","telemetry.cache":"Bộ nhớ đệm {count}","empty.icon":"CoT","empty.title":"Đang chờ các bước suy luận…","empty.desc":"Khi mô hình tạo suy luận, bản dịch sẽ hiển thị trực tiếp tại đây. Mở Cài đặt để tùy chỉnh ngôn ngữ, giao diện và bộ dịch.","empty.filteredTitle":"Không có bước phù hợp","empty.filteredDesc":"Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm.","paused.text":"Tự động dịch thanh bên đang tạm dừng.","paused.enable":"Bật lại","jump.newSteps":"↓ {count} bước mới · Về cuối","jump.latest":"↓ Về cuối","card.turn":"Lượt {n}","card.step":"Bước {n}","card.toolPrefix":"Công cụ: {tools}","card.primarySource":"Chính","card.secondarySource":"Phụ","card.badge.translating":"Đang dịch…","card.badge.pending":"Đang chờ","card.badge.error":"Lỗi","card.badge.skipped":"Đã đúng ngôn ngữ đích","card.badge.idle":"Chưa dịch","card.msg.pending":"Đang chờ trong hàng đợi…","card.msg.translating":"Đang dịch qua {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"Dịch thất bại: {error}","card.msg.unknownError":"Lỗi không xác định","card.act.translate":"Dịch","card.act.retry":"Thử lại","card.act.retranslate":"Dịch lại","card.act.retranslateTitle":"Bỏ qua bộ nhớ đệm và dịch lại","card.act.copy":"Sao chép","card.act.copied":"Đã chép","card.act.copyTitle":"Sao chép nội dung hiện tại","card.act.starTitle":"Gắn sao bước này","card.act.unstarTitle":"Bỏ gắn sao","card.act.collapseTitle":"Thu gọn","card.act.expandTitle":"Mở rộng","card.act.viewTranslated":"Bản dịch","card.act.viewBilingual":"Song ngữ","card.act.viewOriginal":"Bản gốc","card.act.cycleViewTitle":"Đổi chế độ xem thẻ này","card.showFull":"Xem đầy đủ ({chars} ký tự)","card.collapseBack":"Thu gọn","drawer.title":"Tùy chọn & Bộ dịch","drawer.sub":"Dùng chung giữa Thanh bên và Hook; áp dụng ngay khi lưu","drawer.closeAria":"Đóng cài đặt","drawer.dirty":"Có thay đổi chưa lưu","drawer.discard":"Hủy","drawer.save":"Lưu & Áp dụng","sec.langStyle":"1. Ngôn ngữ & Phong cách","sec.appearance":"2. Đọc & Giao diện","sec.paths":"3. Luồng xuất kết hợp","sec.engines":"4. Bộ dịch & Dự phòng","sec.cacheReset":"5. Bộ nhớ đệm & Đặt lại","set.uiLang":"Ngôn ngữ giao diện","set.uiLangAuto":"Theo ngôn ngữ đích (Tự động)","set.targetLang":"Ngôn ngữ đích","set.sourceLang":"Ngôn ngữ nguồn","set.sourceAuto":"Tự nhận diện (auto)","set.customLangOpt":"Mã BCP-47 tùy chỉnh…","set.customLangPlaceholder":"vd: it, th, id, nl","set.skipIfTarget":"Bỏ qua nếu đã đúng ngôn ngữ đích","set.translationStyle":"Phong cách dịch (LLM)","set.style.literal":"Sát nghĩa (giữ chi tiết suy luận)","set.style.fluent":"Tự nhiên (dễ đọc)","set.style.concise":"Ngắn gọn (súc tích)","set.glossary":"Thuật ngữ giữ nguyên (phẩy hoặc xuống dòng)","set.glossaryPlaceholder":"vd: Antigravity, Sidecar, PostInvocation, CoT","set.theme":"Chủ đề màu sắc","set.theme.auto":"Theo hệ thống (Auto)","set.theme.dark":"Atelier Tối (Dark Atelier)","set.theme.light":"Giấy Sáng (Light Paper)","set.theme.sepia":"Giấy Ấm (Warm Parchment)","set.fontScale":"Cỡ chữ đọc","set.font.compact":"Gọn","set.font.comfortable":"Thoải mái (khuyên dùng)","set.font.relaxed":"Rộng rãi (đọc dài)","set.bilingualLayout":"Bố cục song ngữ","set.layout.stacked":"Xếp dọc theo đoạn","set.layout.sideBySide":"Song song 2 cột","set.defaultView":"Chế độ mặc định","set.view.translated":"Chỉ bản dịch","set.view.bilingual":"Song ngữ","set.view.original":"Bản gốc trước","set.autoCollapse":"Ngưỡng tự thu gọn (ký tự, 0 = tắt)","set.followScroll":"Theo phiên / Tự cuộn cuối","set.follow":"Theo dõi","set.autoScroll":"Tự cuộn","set.showMeta":"Hiện nhãn mô hình & công cụ","path1.title":"Luồng 1 · Thanh bên (Aux Pane)","path1.desc":"Dịch nền bất đồng bộ, không chặn Agent.","path1.autoTranslate":"Tự động dịch bước mới","path2.title":"Luồng 2 · Nội tuyến khung chat (từng bước)","path2.desc":"Chèn thẻ dịch chỉ người dùng thấy qua PostInvocation Hook.","path2.format":"Định dạng thẻ","path2.skipTools":"Chỉ bước trả lời cuối","path2.timeoutMin":"Giới hạn (ms) / Ký tự tối thiểu","path3.title":"Luồng 3 · Nội tuyến (tóm tắt cuối lượt)","path3.desc":"Không chặn khi gọi công cụ; tóm tắt khi hoàn tất lượt.","path3.scope":"Phạm vi","path3.scopeAll":"Tất cả bước trong lượt","path3.scopeLatest":"Chỉ bước cuối","path3.format":"Định dạng","path3.dedupe":"Tránh trùng với Luồng 2","path3.timeout":"Ngân sách thời gian (ms)","path4.title":"Luồng 4 · Lưu trữ Markdown cục bộ","path4.desc":"Tự động đồng bộ bản dịch ra tệp .md cục bộ.","path4.outDir":"Thư mục xuất (trống = exports/)","path4.outDirPlaceholder":"vd: ~/notes/cot-logs","path4.includeOriginal":"Lưu kèm bản gốc","fmt.quote":"Thẻ trích dẫn Markdown","fmt.bilingual":"Song ngữ","fmt.compact":"Tóm tắt gọn (≤420 ký tự)","eng.mode":"Chiến lược bộ dịch","eng.mode.fallback":"Chuỗi dự phòng tự động","eng.mode.primary":"Chỉ dùng bộ dịch chính","eng.mode.dual":"So sánh 2 bộ dịch","eng.primary":"Bộ dịch chính","eng.secondary":"Bộ dịch phụ","eng.priority":"Ưu tiên & kiểm tra kết nối","eng.test":"Kiểm tra","eng.testRunning":"Đang kiểm tra {provider}…","eng.testOk":"{provider} kết nối tốt ({ms}ms)","eng.testSample":"Mẫu: {sample}","eng.testErr":"{provider} lỗi ({ms}ms): {error}","eng.ready":"✓ Sẵn sàng","eng.noKey":"(Chưa có API Key)","eng.dsTitle":"Cấu hình DeepSeek API","eng.oaTitle":"Endpoint tương thích OpenAI","eng.advTitle":"Nâng cao: endpoint miễn phí, chia đoạn & prompt LLM","eng.displayName":"Tên hiển thị","eng.apiKeyHintDs":"API Key (quyền 0600; trống dùng biến {env})","eng.apiKeyHintOa":"API Key (tùy chọn cho Ollama/vLLM)","eng.keySaved":"Đã lưu ({masked}), nhập key mới để thay","eng.keyEnv":"Đã phát hiện từ biến môi trường","eng.keyClear":"Xóa","eng.envMaxTokens":"Biến Env / Max Tokens","eng.maxChars":"Kích thước đoạn tối đa (ký tự)","eng.timeouts":"Timeout miễn phí / LLM (ms)","eng.customPrompt":"System Prompt LLM ({{targetLanguage}})","eng.resetPrompt":"Mặc định","cache.stats":"Bộ nhớ đệm: {entries} mục ({kb} KB)","cache.hint":"Dùng chung giữa Thanh bên và Hook.","cache.clearBtn":"Xóa bộ nhớ đệm","cache.resetBtn":"Khôi phục mặc định","cache.resetHint":"API Key đã lưu vẫn được giữ nguyên.","toast.saved":"Đã lưu và áp dụng cài đặt","toast.saveFailed":"Lưu thất bại: {error}","toast.queued":"Đã xếp hàng {count} bước","toast.allDone":"Mọi bước đã dịch hoặc đang chờ","toast.triggerFailed":"Khởi chạy thất bại: {error}","toast.exported":"Đã xuất {count} bước → {path}","toast.exportFailed":"Xuất thất bại: {error}","toast.sidebarEnabled":"Đã bật lại Thanh bên","toast.copied":"Đã chép Bước {step}","toast.copyFailed":"Sao chép thất bại","toast.retranslating":"Đang dịch lại Bước {step}…","toast.translating":"Đang dịch Bước {step}…","toast.reqFailed":"Yêu cầu thất bại: {error}","toast.testing":"Đang kiểm tra {provider}…","toast.testStartFailed":"Không thể bắt đầu kiểm tra: {error}","toast.keyMarkedClear":"Đã đánh dấu xóa Key; bấm Lưu để xác nhận","toast.cacheCleared":"Đã xóa bộ nhớ đệm ({count} mục)","toast.resetDone":"Đã khôi phục cài đặt mặc định","toast.targetChanged":"Đã đổi ngôn ngữ đích sang {lang}","toast.uiLangChanged":"Đã cập nhật ngôn ngữ giao diện","toast.themeChanged":"Đã đổi giao diện: {theme}","toast.zenOn":"Đã bật chế độ đọc Zen (nhấn z để thoát)","toast.zenOff":"Đã thoát chế độ đọc Zen","toast.layoutChanged":"Bố cục song ngữ: {layout}","btn.toolsToggleTitle":"Hiện / ẩn tìm kiếm & bộ lọc (/)","btn.cmdPaletteTitle":"Mở bảng lệnh (Ctrl+K / ⌘K)","btn.zenExit":"Thoát Zen · z","shortcuts.zen":"Bật / tắt chế độ Zen","shortcuts.cmdk":"Mở bảng lệnh","card.act.moreTitle":"Thêm thao tác","card.sharedCode":"Mã dùng chung","cmd.placeholder":"Nhập lệnh, ngôn ngữ, giao diện…","cmd.empty":"Không có lệnh phù hợp","cmd.group.actions":"Thao tác nhanh","cmd.group.view":"Xem & Bố cục","cmd.group.theme":"Giao diện","cmd.group.targetLang":"Đổi ngôn ngữ đích","cmd.group.uiLang":"Đổi ngôn ngữ giao diện","cmd.act.zen":"Bật / tắt chế độ Zen","cmd.act.toolsDrawer":"Hiện / ẩn tìm kiếm & bộ lọc","cmd.act.bilingualLayout":"Đổi song ngữ (Dọc ↔ 2 cột)","cmd.act.foldAll":"Thu gọn / mở rộng mọi bước","cmd.act.translateAll":"Dịch tất cả bước chưa dịch","cmd.act.exportNow":"Xuất Markdown song ngữ","cmd.act.settings":"Mở cài đặt đầy đủ","cmd.act.clearCache":"Xóa bộ nhớ đệm dịch","provider.bing":"Bing (Edge miễn phí)","provider.google":"Google (miễn phí)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"API tương thích OpenAI","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"},"ar":{"app.title":"لوحة ترجمة التفكير CoT","status.working":"جارٍ الترجمة ({active} نشط / {queued} بالانتظار)","status.running":"الجلسة نشطة","status.idle":"في الانتظار","paths.sidebar":"الشريط الجانبي","paths.step":"مضمّن (خطوة)","paths.turn":"ملخص الجولة","paths.md":"أرشيف MD","paths.off":"كل المسارات متوقفة","paths.clickHint":"انقر لضبط مسارات الإخراج المتعددة","view.aria":"وضع العرض","view.translated":"مترجم","view.bilingual":"ثنائي اللغة","view.original":"الأصل","quick.targetLangTitle":"تبديل لغة الترجمة المستهدفة سريعاً","quick.uiLangTitle":"تبديل لغة الواجهة","quick.themeTitle":"تبديل السمة (الحالية: {theme})","theme.auto":"تلقائي","theme.dark":"أتيليه داكن","theme.light":"ورق فاتح","theme.sepia":"رقّ دافئ","btn.settings":"الإعدادات","btn.settingsTitle":"فتح إعدادات اللغة والمظهر والمسارات والمحركات","conv.selectTitle":"اختر المحادثة","conv.autoFollow":"متابعة المحادثة النشطة تلقائياً","search.placeholder":"تصفية خطوات التفكير… (/)","btn.translateAll":"ترجمة الكل","btn.translateAllTitle":"ترجمة جميع الخطوات غير المترجمة","btn.exportNow":"تصدير","btn.exportNowTitle":"تصدير ملف Markdown ثنائي اللغة الآن","btn.foldAll":"طي الكل","btn.expandAll":"توسيع الكل","btn.foldAllTitle":"طي أو توسيع جميع البطاقات","btn.shortcutsTitle":"اختصارات لوحة المفاتيح (?)","shortcuts.title":"اختصارات لوحة المفاتيح","shortcuts.search":"التركيز على البحث","shortcuts.view":"تبديل مترجم / ثنائي / الأصل","shortcuts.nav":"الخطوة التالية / السابقة","shortcuts.esc":"إغلاق اللوحة أو مسح البحث","shortcuts.help":"إظهار / إخفاء المساعدة","filter.all":"الكل","filter.starred":"★ المميزة","filter.untranslated":"غير مترجم","filter.failed":"فشل","engine.dual":"مقارنة مزدوجة","engine.fallback":"سلسلة احتياطية","engine.single":"محرك واحد","telemetry.steps":"{total} خطوات","telemetry.translated":"مترجم {done}","telemetry.failed":"فشل {failed}","telemetry.cache":"الذاكرة {count}","empty.icon":"ترجمة","empty.title":"بانتظار خطوات التفكير…","empty.desc":"تظهر الترجمات هنا فور توليد النموذج لخطوات التفكير. افتح الإعدادات لتخصيص اللغات والمظهر والمحركات.","empty.filteredTitle":"لا توجد خطوات مطابقة","empty.filteredDesc":"جرّب تغيير الفلتر أو مسح عبارة البحث.","paused.text":"الترجمة التلقائية للشريط الجانبي متوقفة مؤقتاً.","paused.enable":"تفعيل الآن","jump.newSteps":"↓ {count} خطوات جديدة · الانتقال للأحدث","jump.latest":"↓ الانتقال للأحدث","card.turn":"الجولة {n}","card.step":"الخطوة {n}","card.toolPrefix":"الأدوات: {tools}","card.primarySource":"الأساسي","card.secondarySource":"الثانوي","card.badge.translating":"جارٍ الترجمة…","card.badge.pending":"بالانتظار","card.badge.error":"فشل","card.badge.skipped":"باللغة المستهدفة مسبقاً","card.badge.idle":"غير مترجم","card.msg.pending":"في قائمة انتظار الترجمة…","card.msg.translating":"جارٍ الترجمة عبر {provider}{progress}…","card.msg.progress":" ({done}/{total})","card.msg.error":"فشلت الترجمة: {error}","card.msg.unknownError":"خطأ غير معروف","card.act.translate":"ترجمة","card.act.retry":"إعادة المحاولة","card.act.retranslate":"إعادة الترجمة","card.act.retranslateTitle":"تجاوز الذاكرة المؤقتة وإعادة الترجمة","card.act.copy":"نسخ","card.act.copied":"تم النسخ","card.act.copyTitle":"نسخ العرض الحالي","card.act.starTitle":"تمييز هذه الخطوة","card.act.unstarTitle":"إزالة التمييز","card.act.collapseTitle":"طي","card.act.expandTitle":"توسيع","card.act.viewTranslated":"مترجم","card.act.viewBilingual":"ثنائي اللغة","card.act.viewOriginal":"الأصل","card.act.cycleViewTitle":"تبديل عرض هذه البطاقة","card.showFull":"عرض النص الكامل ({chars} حرف)","card.collapseBack":"طي","drawer.title":"التفضيلات ومحركات الترجمة","drawer.sub":"مشتركة بين الشريط الجانبي والـ Hooks وتُطبّق فور الحفظ","drawer.closeAria":"إغلاق الإعدادات","drawer.dirty":"تغييرات غير محفوظة","drawer.discard":"تجاهل","drawer.save":"حفظ وتطبيق","sec.langStyle":"1. اللغة والأسلوب","sec.appearance":"2. القراءة والمظهر","sec.paths":"3. مسارات الإخراج المتعددة","sec.engines":"4. محركات الترجمة والاحتياط","sec.cacheReset":"5. الذاكرة المؤقتة وإعادة الضبط","set.uiLang":"لغة الواجهة","set.uiLangAuto":"اتباع اللغة المستهدفة (تلقائي)","set.targetLang":"لغة الترجمة المستهدفة","set.sourceLang":"لغة المصدر","set.sourceAuto":"اكتشاف تلقائي (auto)","set.customLangOpt":"رمز BCP-47 مخصص…","set.customLangPlaceholder":"مثال: it, th, id, nl","set.skipIfTarget":"تخطي تلقائي إذا كان النص باللغة المستهدفة","set.translationStyle":"أسلوب الترجمة (LLM)","set.style.literal":"حرفي دقيق","set.style.fluent":"سلس وطبيعي","set.style.concise":"موجز ومختصر","set.glossary":"مصطلحات محمية (بفاصلة أو سطر جديد)","set.glossaryPlaceholder":"مثال: Antigravity, Sidecar, PostInvocation, CoT","set.theme":"السمة اللونية","set.theme.auto":"تلقائي حسب النظام","set.theme.dark":"أتيليه داكن (Dark Atelier)","set.theme.light":"ورق فاتح (Light Paper)","set.theme.sepia":"رقّ دافئ (Warm Parchment)","set.fontScale":"حجم الخط","set.font.compact":"مضغوط","set.font.comfortable":"مريح (موصى به)","set.font.relaxed":"واسع (للقراءة الطويلة)","set.bilingualLayout":"تخطيط ثنائي اللغة","set.layout.stacked":"فقرات متتابعة","set.layout.sideBySide":"جنباً إلى جنب (عمودان)","set.defaultView":"العرض الافتراضي","set.view.translated":"المترجم فقط","set.view.bilingual":"ثنائي اللغة","set.view.original":"الأصل أولاً","set.autoCollapse":"حد الطي التلقائي (حرف، 0 = معطل)","set.followScroll":"متابعة الجلسة / تمرير تلقائي","set.follow":"متابعة","set.autoScroll":"تمرير تلقائي","set.showMeta":"إظهار شارات النموذج والأدوات","path1.title":"المسار 1 · لوحة الشريط الجانبي","path1.desc":"ترجمة غير متزامنة دون تعطيل الوكيل.","path1.autoTranslate":"ترجمة الخطوات الجديدة تلقائياً","path2.title":"المسار 2 · مضمّن في المحادثة (لكل خطوة)","path2.desc":"يضيف بطاقات ترجمة مرئية للمستخدم فقط عبر PostInvocation Hook.","path2.format":"تنسيق البطاقة","path2.skipTools":"الرد النهائي فقط","path2.timeoutMin":"المهلة (مللي ثانية) / أقل أحرف","path3.title":"المسار 3 · مضمّن (ملخص الجولة)","path3.desc":"دون تعطيل أثناء الأدوات؛ يعرض ملخصاً عند اكتمال الجولة.","path3.scope":"نطاق الملخص","path3.scopeAll":"كل خطوات الجولة","path3.scopeLatest":"الخطوة الأخيرة فقط","path3.format":"التنسيق","path3.dedupe":"منع التكرار مع المسار 2","path3.timeout":"ميزانية المهلة (مللي ثانية)","path4.title":"المسار 4 · أرشيف Markdown محلي","path4.desc":"حفظ الترجمات تلقائياً في ملفات .md محلية.","path4.outDir":"مجلد التصدير (فارغ = exports/)","path4.outDirPlaceholder":"مثال: ~/notes/cot-logs","path4.includeOriginal":"تضمين النص الأصلي","fmt.quote":"بطاقة اقتباس Markdown","fmt.bilingual":"ثنائي اللغة","fmt.compact":"ملخص موجز (≤420 حرف)","eng.mode":"استراتيجية المحركات","eng.mode.fallback":"سلسلة احتياطية تلقائية","eng.mode.primary":"المحرك الأساسي فقط","eng.mode.dual":"مقارنة محركين جنباً إلى جنب","eng.primary":"المحرك الأساسي","eng.secondary":"المحرك الثانوي","eng.priority":"الأولوية واختبار الاتصال","eng.test":"اختبار","eng.testRunning":"جارٍ اختبار {provider}…","eng.testOk":"{provider} متصل ({ms}ms)","eng.testSample":"عينة: {sample}","eng.testErr":"فشل {provider} ({ms}ms): {error}","eng.ready":"✓ جاهز","eng.noKey":"(بلا مفتاح API)","eng.dsTitle":"إعدادات DeepSeek API","eng.oaTitle":"نقطة نهاية متوافقة مع OpenAI","eng.advTitle":"متقدم: نقاط مجانية والتقسيم وموجّه LLM","eng.displayName":"الاسم المعروض","eng.apiKeyHintDs":"مفتاح API (صلاحيات 0600؛ فارغ يستخدم {env})","eng.apiKeyHintOa":"مفتاح API (اختياري لـ Ollama/vLLM المحلي)","eng.keySaved":"محفوظ ({masked})، أدخل مفتاحاً جديداً للاستبدال","eng.keyEnv":"تم اكتشافه من متغيرات البيئة","eng.keyClear":"مسح","eng.envMaxTokens":"متغير البيئة / Max Tokens","eng.maxChars":"الحد الأقصى للقطعة (حرف)","eng.timeouts":"مهلة المجاني / مهلة LLM (ms)","eng.customPrompt":"موجّه نظام LLM ({{targetLanguage}})","eng.resetPrompt":"افتراضي","cache.stats":"الذاكرة الدائمة: {entries} عنصر ({kb} ك.ب)","cache.hint":"مشتركة بين الشريط الجانبي والـ Hooks.","cache.clearBtn":"مسح الذاكرة المؤقتة","cache.resetBtn":"استعادة الإعدادات الافتراضية","cache.resetHint":"يتم الاحتفاظ بمفاتيح API المحفوظة.","toast.saved":"تم حفظ الإعدادات وتطبيقها","toast.saveFailed":"فشل الحفظ: {error}","toast.queued":"تمت إضافة {count} خطوة لقائمة الانتظار","toast.allDone":"جميع الخطوات مترجمة أو بالانتظار","toast.triggerFailed":"فشل التشغيل: {error}","toast.exported":"تم تصدير {count} خطوة → {path}","toast.exportFailed":"فشل التصدير: {error}","toast.sidebarEnabled":"تمت إعادة تفعيل الشريط الجانبي","toast.copied":"تم نسخ الخطوة {step}","toast.copyFailed":"فشل النسخ","toast.retranslating":"جارٍ إعادة ترجمة الخطوة {step}…","toast.translating":"جارٍ ترجمة الخطوة {step}…","toast.reqFailed":"فشل الطلب: {error}","toast.testing":"جارٍ اختبار {provider}…","toast.testStartFailed":"فشل بدء الاختبار: {error}","toast.keyMarkedClear":"تم تحديد المفتاح للمسح؛ انقر حفظ للتأكيد","toast.cacheCleared":"تم مسح الذاكرة ({count} عنصر)","toast.resetDone":"تمت استعادة الإعدادات الافتراضية","toast.targetChanged":"تم تغيير لغة الترجمة إلى {lang}","toast.uiLangChanged":"تم تحديث لغة الواجهة","toast.themeChanged":"تم تغيير السمة إلى {theme}","toast.zenOn":"تم تفعيل وضع القراءة Zen (اضغط z للخروج)","toast.zenOff":"تم إنهاء وضع القراءة Zen","toast.layoutChanged":"تخطيط ثنائي اللغة: {layout}","btn.toolsToggleTitle":"إظهار / إخفاء البحث والفلاتر (/)","btn.cmdPaletteTitle":"فتح لوحة الأوامر (Ctrl+K / ⌘K)","btn.zenExit":"إنهاء Zen · z","shortcuts.zen":"تبديل وضع القراءة Zen","shortcuts.cmdk":"فتح لوحة الأوامر","card.act.moreTitle":"المزيد من الإجراءات","card.sharedCode":"كود مشترك","cmd.placeholder":"اكتب أمراً أو لغة أو سمة…","cmd.empty":"لا توجد أوامر مطابقة","cmd.group.actions":"إجراءات سريعة","cmd.group.view":"العرض والتخطيط","cmd.group.theme":"السمات","cmd.group.targetLang":"تغيير لغة الترجمة","cmd.group.uiLang":"تغيير لغة الواجهة","cmd.act.zen":"تبديل وضع القراءة Zen","cmd.act.toolsDrawer":"إظهار / إخفاء البحث والفلاتر","cmd.act.bilingualLayout":"تبديل التخطيط (متتابع ↔ عمودان)","cmd.act.foldAll":"طي / توسيع جميع الخطوات","cmd.act.translateAll":"ترجمة جميع الخطوات","cmd.act.exportNow":"تصدير Markdown ثنائي اللغة","cmd.act.settings":"فتح الإعدادات الكاملة","cmd.act.clearCache":"مسح ذاكرة الترجمة","provider.bing":"Bing (Edge مجاني)","provider.google":"Google (مجاني)","provider.deepseek":"DeepSeek API","provider.openaiCompat":"واجهة OpenAI مخصصة","btn.clearHistory":"Clear","btn.clearHistoryTitle":"Clear current canvas history (show only new steps; reversible)","history.clearedBanner":"Cleared {count} earlier reasoning step(s) (original transcript untouched)","history.restoreBtn":"Restore","history.limitNotice":"Hiding {trimmed} older step(s) per retention cap ({limit}; set 0 for unlimited)","set.maxRetainedSteps":"Max retained steps on canvas (0 = unlimited)","set.maxRetainedStepsHint":"Default 0 keeps all reasoning steps without cap; set 50..10000 to retain only the latest N steps","history.stats":"Canvas: {visible} visible ({hidden} cleared · {archives} local archives)","history.sectionHint":"Clearing the canvas sets a non-destructive watermark without deleting Antigravity transcripts; Clear All also purges tracked history, cache, and local exports.","history.clearCurrentBtn":"Clear Current Canvas","history.restoreHistoryBtn":"Restore {count} Hidden Step(s)","history.clearAllBtn":"Clear All History & Cache","cmd.act.clearCurrentHistory":"Clear Current Canvas History","cmd.act.restoreHistory":"Restore Cleared Canvas History","cmd.act.clearAllHistory":"Clear All History, Exports & Cache","toast.historyClearedCurrent":"Canvas cleared ({count} step(s) hidden; click Restore anytime)","toast.historyClearedAll":"All history cleared ({convs} sessions · {exports} exports · {cache} cache buckets)","toast.historyRestored":"Restored all hidden reasoning steps","toast.historyClearFailed":"Clear failed: {error}"}};

  const FALLBACK_TARGET_PRESETS = [
    { code: 'zh-Hans', nativeLabel: '简体中文', englishName: 'Simplified Chinese', rtl: false },
    { code: 'zh-Hant', nativeLabel: '繁體中文', englishName: 'Traditional Chinese', rtl: false },
    { code: 'en', nativeLabel: 'English', englishName: 'English', rtl: false },
    { code: 'ja', nativeLabel: '日本語', englishName: 'Japanese', rtl: false },
    { code: 'ko', nativeLabel: '한국어', englishName: 'Korean', rtl: false },
    { code: 'fr', nativeLabel: 'Français', englishName: 'French', rtl: false },
    { code: 'de', nativeLabel: 'Deutsch', englishName: 'German', rtl: false },
    { code: 'es', nativeLabel: 'Español', englishName: 'Spanish', rtl: false },
    { code: 'ru', nativeLabel: 'Русский', englishName: 'Russian', rtl: false },
    { code: 'pt', nativeLabel: 'Português', englishName: 'Portuguese', rtl: false },
    { code: 'vi', nativeLabel: 'Tiếng Việt', englishName: 'Vietnamese', rtl: false },
    { code: 'ar', nativeLabel: 'العربية', englishName: 'Arabic', rtl: true },
  ];

  const FALLBACK_I18N = {
    UI_LANGUAGES: ['auto', 'zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'pt', 'vi', 'ar'],
    UI_LANGUAGE_OPTIONS: [
      { code: 'auto', nativeLabel: 'Auto', shortLabel: 'Auto' },
      { code: 'zh-CN', nativeLabel: '简体中文', shortLabel: '简中' },
      { code: 'zh-TW', nativeLabel: '繁體中文', shortLabel: '繁中' },
      { code: 'en', nativeLabel: 'English', shortLabel: 'EN' },
      { code: 'ja', nativeLabel: '日本語', shortLabel: '日本語' },
      { code: 'ko', nativeLabel: '한국어', shortLabel: '한국어' },
      { code: 'fr', nativeLabel: 'Français', shortLabel: 'FR' },
      { code: 'de', nativeLabel: 'Deutsch', shortLabel: 'DE' },
      { code: 'es', nativeLabel: 'Español', shortLabel: 'ES' },
      { code: 'ru', nativeLabel: 'Русский', shortLabel: 'RU' },
      { code: 'pt', nativeLabel: 'Português', shortLabel: 'PT' },
      { code: 'vi', nativeLabel: 'Tiếng Việt', shortLabel: 'VI' },
      { code: 'ar', nativeLabel: 'العربية', shortLabel: 'AR' },
    ],
    TARGET_LANGUAGE_PRESETS: FALLBACK_TARGET_PRESETS,
    SOURCE_LANGUAGE_PRESETS: [{ code: 'auto', nativeLabel: 'Auto', englishName: 'Auto Detect', rtl: false }, ...FALLBACK_TARGET_PRESETS],
    targetLangToUiLocale: (langTag) => {
      const raw = String(langTag || '').trim().toLowerCase();
      if (!raw || raw === 'auto') return null;
      if (raw === 'zh-hant' || raw === 'zh-tw' || raw === 'zh-hk' || raw === 'zh-mo' || raw.includes('hant')) return 'zh-TW';
      if (raw === 'zh-hans' || raw === 'zh-cn' || raw === 'zh-sg' || raw === 'zh' || raw.startsWith('zh-')) return 'zh-CN';
      const base = raw.split('-')[0];
      return FALLBACK_DICTS[base] ? base : null;
    },
    resolveLocale: (uiLang, targetLang, navLang) => {
      if (uiLang && uiLang !== 'auto' && FALLBACK_DICTS[uiLang]) return uiLang;
      const fromTarget = FALLBACK_I18N.targetLangToUiLocale(targetLang);
      if (fromTarget && FALLBACK_DICTS[fromTarget]) return fromTarget;
      const fromNav = FALLBACK_I18N.targetLangToUiLocale(navLang || (typeof navigator !== 'undefined' ? navigator.language : ''));
      if (fromNav && FALLBACK_DICTS[fromNav]) return fromNav;
      return 'en';
    },
    t: (locale, key, vars) => {
      const dict = FALLBACK_DICTS[locale] || FALLBACK_DICTS.en;
      let str = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (FALLBACK_DICTS.en[key] || key);
      if (vars && typeof vars === 'object') {
        str = str.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`));
      }
      return str;
    },
    getTargetLangLabel: (code) => {
      const f = FALLBACK_TARGET_PRESETS.find((p) => p.code.toLowerCase() === String(code || '').toLowerCase());
      return f ? f.nativeLabel : String(code || 'zh-Hans');
    },
  };

  const I18N = window.COT_I18N || FALLBACK_I18N;
  const pageParams = new URLSearchParams(window.location.search);
  const getHostConvId = () => window.sidecar?.conversationId || pageParams.get('conversationId') || '';

  const state = {
    pinnedConvId: '',
    searchQuery: '',
    filterMode: 'all', // 'all' | 'starred' | 'untranslated' | 'failed'
    toolsDrawerOpen: false,
    zenMode: false,
    cmdPaletteOpen: false,
    cmdQuery: '',
    cmdSelectedIdx: 0,
    cmdFilteredItems: [],
    globalViewOverride: null,
    cardViewOverrides: new Map(),
    collapsedOverrides: new Map(),
    allFolded: false,
    activeKbStepIdx: null,
    starredSet: new Set(),
    starredConvId: '',
    userScrolledUp: false,
    unseenNewSteps: 0,
    locale: I18N.resolveLocale('auto', 'zh-Hans'),
    uiLanguagePref: 'auto',
    targetLangPref: 'zh-Hans',
    themePref: 'sepia',
    snapshot: null,
    drawerOpen: false,
    draft: null,
    dirty: false,
    pendingApiKeys: { deepseek: '', openaiCompat: '', clearDeepseek: false, clearOpenaiCompat: false },
    defaultPrompt: '',
    dataDir: '',
    lastRenderedKey: '',
    lastStepCount: 0,
  };

  // DOM refs
  const appShell = document.getElementById('appShell');
  const statusDot = document.getElementById('statusDot');
  const activePathsRow = document.getElementById('activePathsRow');
  const globalViewSeg = document.getElementById('globalViewSeg');
  const quickTargetLangSelect = document.getElementById('quickTargetLangSelect');
  const quickUiLangSelect = document.getElementById('quickUiLangSelect');
  const quickThemeBtn = document.getElementById('quickThemeBtn');
  const quickThemeIcon = document.getElementById('quickThemeIcon');
  const toggleToolsBtn = document.getElementById('toggleToolsBtn');
  const toolsActiveBadge = document.getElementById('toolsActiveBadge');
  const toolsDrawer = document.getElementById('toolsDrawer');
  const openCmdPaletteBtn = document.getElementById('openCmdPaletteBtn');
  const exitZenBtn = document.getElementById('exitZenBtn');
  const openSettingsBtn = document.getElementById('openSettingsBtn');
  const convSelect = document.getElementById('convSelect');
  const searchInput = document.getElementById('searchInput');
  const translateAllBtn = document.getElementById('translateAllBtn');
  const exportNowBtn = document.getElementById('exportNowBtn');
  const foldAllBtn = document.getElementById('foldAllBtn');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const shortcutsHelpBtn = document.getElementById('shortcutsHelpBtn');
  const shortcutsPopover = document.getElementById('shortcutsPopover');
  const filterBar = document.getElementById('filterBar');
  const engineStrip = document.getElementById('engineStrip');
  const feedContainer = document.getElementById('feedContainer');
  const emptyState = document.getElementById('emptyState');
  const emptyIcon = document.getElementById('emptyIcon');
  const emptyTitle = document.getElementById('emptyTitle');
  const emptyDesc = document.getElementById('emptyDesc');
  const stepsList = document.getElementById('stepsList');
  const jumpLatestPill = document.getElementById('jumpLatestPill');
  const cmdBackdrop = document.getElementById('cmdBackdrop');
  const commandPalette = document.getElementById('commandPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const settingsBackdrop = document.getElementById('settingsBackdrop');
  const settingsDrawer = document.getElementById('settingsDrawer');
  const settingsBody = document.getElementById('settingsBody');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');
  const saveSettingsBtn = document.getElementById('saveSettingsBtn');
  const discardSettingsBtn = document.getElementById('discardSettingsBtn');
  const dirtyBadge = document.getElementById('dirtyBadge');
  const toastEl = document.getElementById('toast');

  function t(key, vars) {
    return I18N.t(state.locale, key, vars);
  }

  function getLocalizedProviderLabel(id, rawLabel) {
    if (id === 'bing') return t('provider.bing');
    if (id === 'google') return t('provider.google');
    if (id === 'deepseek') return t('provider.deepseek');
    if (id === 'openai-compat') {
      const cleaned = String(rawLabel || '').trim();
      if (!cleaned || cleaned === '自定义 OpenAI 兼容接口' || cleaned === 'OpenAI Compatible') {
        return t('provider.openaiCompat');
      }
      return cleaned;
    }
    return String(rawLabel || id || '');
  }

  let toastTimer = null;
  function showToast(msg, ms = 2200) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async function apiGet(url) {
    if (window.sidecar?.fetch) {
      try {
        const r = await window.sidecar.fetch(url, { method: 'GET', cache: 'no-store' });
        if (r.ok) return await r.json();
      } catch {}
    }
    const r = await window.fetch(url, { method: 'GET', cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  }

  async function apiPost(url, body) {
    const init = {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    };
    if (window.sidecar?.fetch) {
      try {
        const r = await window.sidecar.fetch(url, init);
        if (r.ok) return await r.json();
      } catch {}
    }
    const r = await window.fetch(url, init);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  }

  // ---------- Tools Drawer & Zen Mode ----------
  function updateToolsDrawerUI() {
    const activeCount = (state.searchQuery.trim() ? 1 : 0) + (state.filterMode !== 'all' ? 1 : 0);
    const shouldStayOpen = state.toolsDrawerOpen || activeCount > 0;
    toolsDrawer?.classList.toggle('is-collapsed', !shouldStayOpen);
    toolsDrawer?.setAttribute('aria-hidden', shouldStayOpen ? 'false' : 'true');
    toggleToolsBtn?.classList.toggle('is-active', shouldStayOpen);
    toggleToolsBtn?.setAttribute('aria-expanded', shouldStayOpen ? 'true' : 'false');
    if (toolsActiveBadge) {
      toolsActiveBadge.textContent = String(activeCount);
      toolsActiveBadge.classList.toggle('hidden', activeCount === 0);
    }
  }

  function setToolsDrawerOpen(open) {
    state.toolsDrawerOpen = Boolean(open);
    updateToolsDrawerUI();
  }

  function setZenMode(enabled, announce = true) {
    state.zenMode = Boolean(enabled);
    if (appShell) appShell.setAttribute('data-zen', state.zenMode ? '1' : '0');
    exitZenBtn?.classList.toggle('hidden', !state.zenMode);
    if (announce) {
      showToast(state.zenMode ? t('toast.zenOn') : t('toast.zenOff'), 1800);
    }
  }

  // ---------- Starred Steps Persistence ----------
  function starredKey(convId) {
    return `cot-translator:starred:${convId || 'default'}`;
  }

  function loadStarredForConv(convId) {
    const id = convId || 'default';
    if (state.starredConvId === id) return;
    state.starredConvId = id;
    state.starredSet = new Set();
    try {
      const raw = window.localStorage?.getItem(starredKey(id));
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          for (const n of arr) state.starredSet.add(Number(n));
        }
      }
    } catch {}
  }

  function saveStarredForConv() {
    try {
      window.localStorage?.setItem(
        starredKey(state.starredConvId),
        JSON.stringify([...state.starredSet]),
      );
    } catch {}
  }

  function toggleStar(stepIdx) {
    if (state.starredSet.has(stepIdx)) state.starredSet.delete(stepIdx);
    else state.starredSet.add(stepIdx);
    saveStarredForConv();
    state.lastRenderedKey = '';
    if (state.snapshot) renderSteps(state.snapshot);
  }

  // ---------- Locale, Theme & Font Scale ----------
  function applyStaticTranslations() {
    document.documentElement.lang = state.locale;
    document.documentElement.dir = state.locale === 'ar' ? 'rtl' : 'ltr';
    document.title = t('app.title');

    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = t(el.dataset.i18n);
    }
    for (const el of document.querySelectorAll('[data-i18n-title]')) {
      el.title = t(el.dataset.i18nTitle);
    }
    for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    }
    updateFoldAllButton();
    updateJumpPill();
  }

  function applyLocale(uiLanguage, targetLanguage) {
    const pref = uiLanguage || 'auto';
    const tLang = targetLanguage !== undefined ? targetLanguage : state.targetLangPref;
    const nextLocale = I18N.resolveLocale(pref, tLang);
    const changed = nextLocale !== state.locale || pref !== state.uiLanguagePref || tLang !== state.targetLangPref;
    state.uiLanguagePref = pref;
    state.targetLangPref = tLang;
    state.locale = nextLocale;
    if (changed) {
      applyStaticTranslations();
      state.lastRenderedKey = '';
    }
  }

  function detectHostTheme() {
    if (document.documentElement.classList.contains('dark')) return 'dark';
    if (document.documentElement.classList.contains('light')) return 'sepia';
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'sepia';
  }

  function applyTheme(pref) {
    const normalized = THEME_CYCLE.includes(pref) ? pref : 'sepia';
    state.themePref = normalized;
    const resolved = normalized === 'auto' ? detectHostTheme() : normalized;
    document.documentElement.setAttribute('data-theme', resolved);
    if (quickThemeIcon) quickThemeIcon.textContent = THEME_ICONS[normalized] || '📜';
    if (quickThemeBtn) {
      quickThemeBtn.title = t('quick.themeTitle', { theme: t(`theme.${normalized}`) });
    }
  }

  function applyFontScale(scale) {
    const valid = ['compact', 'comfortable', 'relaxed'].includes(scale) ? scale : 'comfortable';
    document.documentElement.setAttribute('data-font-scale', valid);
  }

  if (window.matchMedia) {
    try {
      window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
        if (state.themePref === 'auto') applyTheme('auto');
      });
    } catch {}
  }

  // ---------- 100% XSS-Safe Lightweight Markdown + Search Highlight Renderer ----------
  function renderInline(rawLine) {
    let s = escapeHtml(rawLine);

    const codeTokens = [];
    s = s.replace(/`([^`\n]+)`/g, (_, inner) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code class="inline-code" dir="ltr">${inner}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    // Safe HTTP(S) Markdown links ONLY (blocks javascript:, data:, vbscript:, etc.)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => (
      `<a class="cot-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
    ));

    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '');
    return s;
  }

  function highlightHtml(html, query) {
    const q = String(query || '').trim();
    if (!q || !html) return html;
    const escapedQ = escapeHtml(q);
    if (!escapedQ) return html;
    const re = new RegExp(`(${escapeRegExp(escapedQ)})`, 'gi');
    return html
      .split(/(<[^>]+>)/g)
      .map((part, idx) => (idx % 2 === 1 ? part : part.replace(re, '<mark class="search-hit">$1</mark>')))
      .join('');
  }

  function renderTextChunk(chunk) {
    const lines = chunk.split('\n');
    let out = '';
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed) { i += 1; continue; }

      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        out += `<h${lvl} class="cot-h${lvl}">${renderInline(hMatch[2])}</h${lvl}>`;
        i += 1;
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        const qLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          qLines.push(renderInline(lines[i].trim().replace(/^>\s?/, '')));
          i += 1;
        }
        out += `<blockquote class="cot-blockquote">${qLines.join('<br />')}</blockquote>`;
        continue;
      }

      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          items.push(`<li>${renderInline(lines[i].trim().replace(/^[-*+]\s+/, ''))}</li>`);
          i += 1;
        }
        out += `<ul class="cot-ul">${items.join('')}</ul>`;
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(`<li>${renderInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
          i += 1;
        }
        out += `<ol class="cot-ol">${items.join('')}</ol>`;
        continue;
      }

      const pLines = [];
      while (i < lines.length) {
        const cur = lines[i];
        const ct = cur.trim();
        if (!ct) break;
        if (
          pLines.length > 0 &&
          (/^(#{1,4})\s+/.test(ct) || /^>\s?/.test(ct) || /^[-*+]\s+/.test(ct) || /^\d+\.\s+/.test(ct))
        ) {
          break;
        }
        pLines.push(renderInline(cur));
        i += 1;
      }
      if (pLines.length > 0) {
        out += `<p class="cot-p">${pLines.join('<br />')}</p>`;
      }
    }
    return out;
  }

  function renderMarkdown(text, searchQuery = '') {
    const raw = String(text ?? '').replace(/\r\n/g, '\n');
    if (!raw.trim()) return '';
    const blocks = raw.split(/(```[\s\S]*?```)/g);
    let html = '';
    for (const blk of blocks) {
      if (!blk) continue;
      if (blk.startsWith('```') && blk.endsWith('```') && blk.length >= 6) {
        const inner = blk.slice(3, -3).replace(/^[a-zA-Z0-9_+-]*\n/, '');
        html += `<pre class="cot-code" dir="ltr"><code>${escapeHtml(inner)}</code></pre>`;
        continue;
      }
      html += renderTextChunk(blk);
    }
    const wrapped = `<div class="step-text" dir="auto">${html}</div>`;
    return searchQuery ? highlightHtml(wrapped, searchQuery) : wrapped;
  }

  // BP-03: Detect identical pure fenced-code segment for deduplicated Shared Code Anchor
  function isIdenticalFencedCode(orig, trans) {
    const a = String(orig || '').trim();
    const b = String(trans || '').trim();
    if (!a || a !== b) return false;
    return /^```[\s\S]*```$/.test(a) && a.indexOf('```', 3) === a.length - 3;
  }

  function renderBilingual(slot, original, searchQuery = '') {
    const segs = Array.isArray(slot?.segments) && slot.segments.length > 0
      ? slot.segments
      : [{ original, translated: slot?.text || '' }];
    let segCounter = 0;
    return segs
      .filter((s) => (s.translated || s.original || '').trim())
      .map((s) => {
        segCounter += 1;
        if (isIdenticalFencedCode(s.original, s.translated)) {
          return `
            <div class="bilingual-shared-code" data-seg-idx="${segCounter}">
              <div class="shared-code-label">${escapeHtml(t('card.sharedCode'))} · #${segCounter}</div>
              ${renderMarkdown(s.original, searchQuery)}
            </div>
          `;
        }
        return `
          <div class="bilingual-row" data-seg-idx="${segCounter}" dir="auto">
            <div class="bilingual-trans" dir="auto">${renderMarkdown(s.translated || '', searchQuery)}</div>
            <div class="bilingual-gutter" aria-hidden="true">${segCounter}</div>
            <div class="bilingual-orig" dir="auto">${renderMarkdown(s.original || '', searchQuery)}</div>
          </div>
        `;
      })
      .join('');
  }

  // BP-03: Segment-aligned Dual Compare (with graceful monolithic fallback)
  function renderDualCompare(st, cardView, qRaw) {
    const p = st.primary;
    const sec = st.secondary;
    const pLabel = `${t('card.primarySource')} · ${getLocalizedProviderLabel(p?.provider, p?.providerLabel)}`;
    const sLabel = `${t('card.secondarySource')} · ${getLocalizedProviderLabel(sec?.provider, sec?.providerLabel)}`;

    const canAlign =
      cardView === 'translated' &&
      p?.status === 'ready' &&
      sec?.status === 'ready' &&
      Array.isArray(p.segments) &&
      Array.isArray(sec.segments) &&
      p.segments.length > 0 &&
      p.segments.length === sec.segments.length;

    if (canAlign) {
      const rowsHtml = p.segments.map((pSeg, i) => {
        const sSeg = sec.segments[i];
        if (isIdenticalFencedCode(pSeg?.translated, sSeg?.translated)) {
          return `
            <div class="bilingual-shared-code" data-seg-idx="${i + 1}">
              <div class="shared-code-label">${escapeHtml(t('card.sharedCode'))} · #${i + 1}</div>
              ${renderMarkdown(pSeg.translated, qRaw)}
            </div>
          `;
        }
        return `
          <div class="dual-aligned-row" data-seg-idx="${i + 1}">
            <div class="dual-aligned-cell" dir="auto">${renderMarkdown(pSeg?.translated || '', qRaw)}</div>
            <div class="bilingual-gutter" aria-hidden="true">${i + 1}</div>
            <div class="dual-aligned-cell" dir="auto">${renderMarkdown(sSeg?.translated || '', qRaw)}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="dual-aligned-wrap">
          <div class="dual-aligned-head">
            <div class="dual-head-cell"><span>${escapeHtml(pLabel)}</span>${statusBadgeFor(p)}</div>
            <div class="bilingual-gutter" aria-hidden="true">#</div>
            <div class="dual-head-cell"><span>${escapeHtml(sLabel)}</span>${statusBadgeFor(sec)}</div>
          </div>
          ${rowsHtml}
        </div>
      `;
    }

    return `
      <div class="dual-grid">
        <div class="dual-pane">
          <div class="dual-pane-head">
            <span>${escapeHtml(pLabel)}</span>
            ${statusBadgeFor(p)}
          </div>
          <div class="dual-pane-body" dir="auto">${renderSlotContent(p, st.original, cardView, qRaw)}</div>
        </div>
        <div class="dual-pane">
          <div class="dual-pane-head">
            <span>${escapeHtml(sLabel)}</span>
            ${statusBadgeFor(sec)}
          </div>
          <div class="dual-pane-body" dir="auto">${renderSlotContent(sec, st.original, cardView, qRaw)}</div>
        </div>
      </div>
    `;
  }

  // ---------- Quick Switchers Population ----------
  function getTargetPresets() {
    return state.snapshot?.catalog?.targetLanguages || I18N.TARGET_LANGUAGE_PRESETS;
  }

  function getSourcePresets() {
    const fromCat = state.snapshot?.catalog?.sourceLanguages;
    if (Array.isArray(fromCat) && fromCat.length > 0) return fromCat;
    return I18N.SOURCE_LANGUAGE_PRESETS.length > 1
      ? I18N.SOURCE_LANGUAGE_PRESETS
      : [{ code: 'auto', nativeLabel: 'Auto', englishName: 'Auto Detect' }, ...I18N.TARGET_LANGUAGE_PRESETS];
  }

  function populateQuickSwitchers(settings) {
    const presets = getTargetPresets();
    const curTarget = settings.targetLanguage || 'zh-Hans';
    const hasCustom = !presets.some((p) => p.code === curTarget);
    const targetOpts = presets.map((p) => (
      `<option value="${escapeHtml(p.code)}"${p.code === curTarget ? ' selected' : ''}>${escapeHtml(p.nativeLabel)}</option>`
    ));
    if (hasCustom) {
      targetOpts.push(`<option value="${escapeHtml(curTarget)}" selected>${escapeHtml(curTarget)}</option>`);
    }
    const targetHtml = targetOpts.join('');
    if (quickTargetLangSelect && quickTargetLangSelect.dataset.lastHtml !== targetHtml) {
      quickTargetLangSelect.innerHTML = targetHtml;
      quickTargetLangSelect.dataset.lastHtml = targetHtml;
    }
    if (quickTargetLangSelect) quickTargetLangSelect.value = curTarget;

    const uiPref = settings.uiLanguage || 'auto';
    const activeOpt = I18N.UI_LANGUAGE_OPTIONS.find((o) => o.code === state.locale);
    const activeShort = activeOpt ? (activeOpt.shortLabel || activeOpt.nativeLabel) : state.locale;
    const uiOpts = I18N.UI_LANGUAGE_OPTIONS.map((o) => {
      const lbl = o.code === 'auto' ? `Auto (${activeShort})` : (o.shortLabel || o.nativeLabel);
      return `<option value="${escapeHtml(o.code)}"${o.code === uiPref ? ' selected' : ''}>${escapeHtml(lbl)}</option>`;
    }).join('');
    if (quickUiLangSelect && quickUiLangSelect.dataset.lastHtml !== uiOpts) {
      quickUiLangSelect.innerHTML = uiOpts;
      quickUiLangSelect.dataset.lastHtml = uiOpts;
    }
    if (quickUiLangSelect) quickUiLangSelect.value = uiPref;
  }

  // ---------- Header & Footer Telemetry Rendering ----------
  function renderHeader(snap) {
    const s = snap.settings;
    const sb = s.paths?.sidebar || {};

    applyLocale(s.uiLanguage || 'auto', s.targetLanguage || 'zh-Hans');
    applyTheme(sb.theme || 'sepia');
    applyFontScale(sb.fontScale || 'comfortable');
    populateQuickSwitchers(s);
    updateToolsDrawerUI();

    const busy = (snap.queueStats?.active || 0) > 0 || (snap.queueStats?.queued || 0) > 0;
    statusDot.className = 'status-dot ' + (busy ? 'working' : (snap.agentStatus === 'running' ? 'running' : 'idle'));
    statusDot.title = busy
      ? t('status.working', { active: snap.queueStats.active, queued: snap.queueStats.queued })
      : (snap.agentStatus === 'running' ? t('status.running') : t('status.idle'));

    // Bottom status footer active path indicators
    const pills = [];
    if (sb.enabled) pills.push({ cls: 'p-sidebar', text: t('paths.sidebar') });
    if (s.paths?.inlinePostInvocation?.enabled) pills.push({ cls: 'p-step', text: t('paths.step') });
    if (s.paths?.inlineTurnEnd?.enabled) pills.push({ cls: 'p-turn', text: t('paths.turn') });
    if (s.paths?.markdownExport?.enabled) pills.push({ cls: 'p-md', text: t('paths.md') });
    if (pills.length === 0) pills.push({ cls: 'p-off', text: t('paths.off') });

    activePathsRow.innerHTML = pills
      .map((p) => `<span class="path-pill ${p.cls}" data-open-settings="1" title="${escapeHtml(t('paths.clickHint'))}">${escapeHtml(p.text)}</span>`)
      .join('');

    // Global view segmented control
    const effectiveView = state.globalViewOverride || sb.viewMode || 'translated';
    for (const btn of globalViewSeg.querySelectorAll('.seg-btn')) {
      btn.classList.toggle('active', btn.dataset.view === effectiveView);
    }

    // Engine strategy & session telemetry strip in bottom footer
    const labelOf = (id) => getLocalizedProviderLabel(
      id,
      id === 'openai-compat' ? s.provider.openaiCompat?.label : '',
    );

    let modeHtml = '';
    if (s.provider.mode === 'dual_compare') {
      modeHtml = `${escapeHtml(t('engine.dual'))}: <code>${escapeHtml(labelOf(s.provider.primary))}</code> vs <code>${escapeHtml(labelOf(s.provider.secondary))}</code>`;
    } else if (s.provider.mode === 'fallback_chain') {
      const chain = [s.provider.primary, ...(s.provider.fallbackOrder || []).filter((x) => x !== s.provider.primary)]
        .filter((id) => snap.providerReadiness?.[id]?.ready)
        .map(labelOf)
        .join(' → ');
      modeHtml = `${escapeHtml(t('engine.fallback'))}: <code>${escapeHtml(chain || labelOf(s.provider.primary))}</code>`;
    } else {
      modeHtml = `${escapeHtml(t('engine.single'))}: <code>${escapeHtml(labelOf(s.provider.primary))}</code>`;
    }

    const total = snap.steps.length;
    const translatedCount = snap.steps.filter((st) => st.primary?.status === 'ready' || st.primary?.status === 'skipped').length;
    const failedCount = snap.steps.filter((st) => st.primary?.status === 'error' || st.secondary?.status === 'error').length;
    const metricsParts = [
      t('telemetry.steps', { total }),
      t('telemetry.translated', { done: translatedCount }),
    ];
    if (failedCount > 0) metricsParts.push(t('telemetry.failed', { failed: failedCount }));
    metricsParts.push(t('telemetry.cache', { count: snap.cacheStats?.entries || 0 }));

    engineStrip.innerHTML = `<span>${modeHtml}</span><span>${escapeHtml(metricsParts.join(' · '))}</span>`;

    // Conversation selector inside toolsDrawer
    const convs = snap.conversations || [];
    const currentId = snap.conversationId || '';
    const autoLabel = `${t('conv.autoFollow')}${currentId && !state.pinnedConvId ? ` (${currentId.slice(0, 8)})` : ''}`;
    const options = [`<option value="">${escapeHtml(autoLabel)}</option>`];
    for (const c of convs) {
      const short = c.conversationId.slice(0, 8);
      const preview = c.lastUserInput ? ` · ${c.lastUserInput.slice(0, 26)}` : '';
      const dot = c.status === 'running' ? '● ' : '';
      const sel = state.pinnedConvId === c.conversationId ? ' selected' : '';
      options.push(`<option value="${escapeHtml(c.conversationId)}"${sel}>${dot}${short}${escapeHtml(preview)}</option>`);
    }
    const nextHtml = options.join('');
    if (convSelect.dataset.lastHtml !== nextHtml) {
      convSelect.innerHTML = nextHtml;
      convSelect.dataset.lastHtml = nextHtml;
    }
  }

  // ---------- Smart Scroll-Lock Helpers ----------
  function isNearBottom() {
    return feedContainer.scrollTop + feedContainer.clientHeight >= feedContainer.scrollHeight - 60;
  }

  function updateJumpPill() {
    if (!jumpLatestPill) return;
    if (state.unseenNewSteps > 0 || (state.userScrolledUp && (state.snapshot?.steps?.length || 0) > 2)) {
      jumpLatestPill.textContent = state.unseenNewSteps > 0
        ? t('jump.newSteps', { count: state.unseenNewSteps })
        : t('jump.latest');
      jumpLatestPill.classList.remove('hidden');
    } else {
      jumpLatestPill.classList.add('hidden');
    }
  }

  function updateFoldAllButton() {
    if (!foldAllBtn) return;
    foldAllBtn.textContent = state.allFolded ? t('btn.expandAll') : t('btn.foldAll');
  }

  // ---------- Step Cards Rendering ----------
  function renderSlotContent(slot, original, viewMode, q) {
    if (viewMode === 'original') {
      return renderMarkdown(original, q);
    }
    if (!slot || slot.status === 'idle') {
      return `<div class="orig-fallback">${renderMarkdown(original, q)}</div>`;
    }
    if (slot.status === 'pending') {
      return `<div class="status-hint">⏳ ${escapeHtml(t('card.msg.pending'))}</div><div class="orig-fallback">${renderMarkdown(original, q)}</div>`;
    }
    if (slot.status === 'translating') {
      const prog = slot.progress ? t('card.msg.progress', { done: slot.progress.done, total: slot.progress.total }) : '';
      const body = slot.text ? renderMarkdown(slot.text, q) : `<div class="orig-fallback">${renderMarkdown(original, q)}</div>`;
      const msg = t('card.msg.translating', { provider: getLocalizedProviderLabel(slot.provider, slot.providerLabel), progress: prog });
      return `<div class="status-hint">✨ ${escapeHtml(msg)}</div>${body}`;
    }
    if (slot.status === 'error') {
      const errMsg = t('card.msg.error', { error: slot.error || t('card.msg.unknownError') });
      return `
        <div class="err-box">${escapeHtml(errMsg)}</div>
        <div class="orig-fallback">${renderMarkdown(original, q)}</div>
      `;
    }
    if (slot.status === 'skipped') {
      return renderMarkdown(original, q);
    }
    if (viewMode === 'bilingual') {
      return renderBilingual(slot, original, q);
    }
    return renderMarkdown(slot.text, q);
  }

  function statusBadgeFor(slot) {
    if (!slot) return '';
    if (slot.status === 'ready') return `<span class="badge ok">${escapeHtml(getLocalizedProviderLabel(slot.provider, slot.providerLabel))}</span>`;
    if (slot.status === 'translating') return `<span class="badge run">${escapeHtml(t('card.badge.translating'))}</span>`;
    if (slot.status === 'pending') return `<span class="badge run">${escapeHtml(t('card.badge.pending'))}</span>`;
    if (slot.status === 'error') return `<span class="badge err">${escapeHtml(t('card.badge.error'))}</span>`;
    if (slot.status === 'skipped') return `<span class="badge skip">${escapeHtml(t('card.badge.skipped'))}</span>`;
    return `<span class="badge">${escapeHtml(t('card.badge.idle'))}</span>`;
  }

  function isStepUntranslated(st) {
    const status = st.primary?.status;
    return !status || status === 'idle' || status === 'pending' || status === 'translating';
  }

  function isStepFailed(st) {
    return st.primary?.status === 'error' || st.secondary?.status === 'error';
  }

  function updateFilterCounts(steps) {
    const counts = {
      all: steps.length,
      starred: steps.filter((st) => state.starredSet.has(st.stepIdx)).length,
      untranslated: steps.filter(isStepUntranslated).length,
      failed: steps.filter(isStepFailed).length,
    };
    for (const pill of filterBar.querySelectorAll('.filter-pill')) {
      const mode = pill.dataset.filter;
      const active = mode === state.filterMode;
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-selected', active ? 'true' : 'false');
      const countEl = pill.querySelector('.pill-count');
      if (countEl && Object.prototype.hasOwnProperty.call(counts, mode)) {
        countEl.textContent = String(counts[mode]);
      }
    }
  }

  function computeDisplayedCharCount(st, cardView) {
    if (cardView === 'original') return (st.original || '').length;
    if (cardView === 'bilingual') return (st.primary?.text || '').length + (st.original || '').length;
    return (st.primary?.text || st.original || '').length;
  }

  function buildCollapsedExcerpt(st, cardView) {
    const raw = cardView === 'original'
      ? (st.original || '')
      : (st.primary?.text || st.original || '');
    const clean = raw
      .replace(/```[\s\S]*?```/g, '[code]')
      .replace(/[#>*`_~]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return clean.length > 96 ? `${clean.slice(0, 96)}…` : clean;
  }

  function isStepCollapsed(st, cardView, autoCollapseChars) {
    if (state.collapsedOverrides.has(st.stepIdx)) {
      return Boolean(state.collapsedOverrides.get(st.stepIdx));
    }
    if (state.allFolded) return true;
    if (autoCollapseChars > 0) {
      return computeDisplayedCharCount(st, cardView) > autoCollapseChars;
    }
    return false;
  }

  function renderSteps(snap) {
    const s = snap.settings;
    const sb = s.paths?.sidebar || {};
    loadStarredForConv(snap.conversationId);
    updateFilterCounts(snap.steps);

    const bilingualLayout = sb.bilingualLayout === 'side_by_side' ? 'side_by_side' : 'stacked';
    const effectiveGlobal = state.globalViewOverride || sb.viewMode || 'translated';
    const isWide = (effectiveGlobal === 'bilingual' && bilingualLayout === 'side_by_side') || s.provider.mode === 'dual_compare';
    stepsList.className = `steps-list bilingual-layout-${bilingualLayout}${isWide ? ' is-wide-layout' : ''}`;

    const autoCollapseChars = Number(sb.autoCollapseChars) || 0;
    const qRaw = state.searchQuery.trim();
    const q = qRaw.toLowerCase();

    const filtered = snap.steps.filter((st) => {
      if (state.filterMode === 'starred' && !state.starredSet.has(st.stepIdx)) return false;
      if (state.filterMode === 'untranslated' && !isStepUntranslated(st)) return false;
      if (state.filterMode === 'failed' && !isStepFailed(st)) return false;
      if (!q) return true;
      return (
        (st.original || '').toLowerCase().includes(q) ||
        (st.primary?.text || '').toLowerCase().includes(q) ||
        (st.secondary?.text || '').toLowerCase().includes(q) ||
        (st.userPromptPreview || '').toLowerCase().includes(q)
      );
    });

    const renderKey = JSON.stringify({
      locale: state.locale,
      targetLang: s.targetLanguage,
      conv: snap.conversationId,
      sb: sb.enabled,
      showMeta: sb.showMeta,
      view: effectiveGlobal,
      layout: bilingualLayout,
      autoCollapseChars,
      hiddenByClear: snap.historyInfo?.hiddenByClearCount || 0,
      trimmedByLimit: snap.historyInfo?.trimmedByLimitCount || 0,
      maxRetainedSteps: snap.historyInfo?.maxRetainedSteps || 0,
      mode: s.provider.mode,
      filter: state.filterMode,
      q,
      allFolded: state.allFolded,
      kb: state.activeKbStepIdx,
      stars: [...state.starredSet],
      ov: [...state.cardViewOverrides.entries()],
      col: [...state.collapsedOverrides.entries()],
      steps: filtered.map((st) => [
        st.stepIdx,
        st.primary?.status,
        st.primary?.provider || '',
        st.primary?.text?.length || 0,
        st.primary?.text?.slice(0, 24) || '',
        st.primary?.progress?.done || 0,
        st.primary?.error || '',
        st.secondary?.status || '',
        st.secondary?.provider || '',
        st.secondary?.text?.length || 0,
        st.secondary?.text?.slice(0, 24) || '',
        st.secondary?.error || '',
      ]),
    });

    if (renderKey === state.lastRenderedKey) return;

    const prevCount = state.lastStepCount;
    const newCountDelta = snap.steps.length - prevCount;
    const hasNewSteps = newCountDelta > 0 && prevCount > 0;
    state.lastRenderedKey = renderKey;
    state.lastStepCount = snap.steps.length;

    let html = '';
    if (!sb.enabled) {
      html += `
        <div class="paused-banner">
          <span>${escapeHtml(t('paused.text'))}</span>
          <button type="button" class="mini-btn" data-action="enable-sidebar">${escapeHtml(t('paused.enable'))}</button>
        </div>
      `;
    }

    const hiddenByClear = Number(snap.historyInfo?.hiddenByClearCount) || 0;
    const trimmedByLimit = Number(snap.historyInfo?.trimmedByLimitCount) || 0;
    if (hiddenByClear > 0) {
      html += `
        <div class="history-banner">
          <span>${escapeHtml(t('history.clearedBanner', { count: hiddenByClear }))}</span>
          <button type="button" class="mini-btn" data-action="restore-history">${escapeHtml(t('history.restoreBtn'))}</button>
        </div>
      `;
    }
    if (trimmedByLimit > 0) {
      html += `
        <div class="history-banner">
          <span>${escapeHtml(t('history.limitNotice', { trimmed: trimmedByLimit, limit: Number(snap.historyInfo?.maxRetainedSteps) || 0 }))}</span>
        </div>
      `;
    }

    if (filtered.length === 0) {
      const hasStepsButFiltered = snap.steps.length > 0 && (Boolean(q) || state.filterMode !== 'all');
      if (emptyIcon) emptyIcon.textContent = hasStepsButFiltered ? '∅' : t('empty.icon');
      if (emptyTitle) emptyTitle.textContent = hasStepsButFiltered ? t('empty.filteredTitle') : t('empty.title');
      if (emptyDesc) emptyDesc.textContent = hasStepsButFiltered ? t('empty.filteredDesc') : t('empty.desc');
      emptyState.classList.remove('hidden');
      stepsList.innerHTML = html;
      return;
    }
    emptyState.classList.add('hidden');

    let lastTurn = -1;
    for (const st of filtered) {
      if (st.turnIndex && st.turnIndex !== lastTurn) {
        lastTurn = st.turnIndex;
        const prompt = st.userPromptPreview ? ` · ${st.userPromptPreview}` : '';
        html += `<div class="turn-divider"><span class="turn-label">${escapeHtml(t('card.turn', { n: st.turnIndex }))}${escapeHtml(prompt)}</span></div>`;
      }

      const cardView = state.cardViewOverrides.get(st.stepIdx) || effectiveGlobal;
      const isStarred = state.starredSet.has(st.stepIdx);
      const collapsed = isStepCollapsed(st, cardView, autoCollapseChars);
      const isKbActive = state.activeKbStepIdx === st.stepIdx;
      const excerpt = buildCollapsedExcerpt(st, cardView);
      const pStatus = st.primary?.status || 'idle';

      const cardClasses = ['step-card'];
      if (pStatus === 'translating') cardClasses.push('is-translating');
      else if (pStatus === 'error') cardClasses.push('is-error');
      if (isStarred) cardClasses.push('is-starred');
      if (collapsed) cardClasses.push('is-collapsed');
      if (isKbActive) cardClasses.push('kb-active');

      const nextViewIdx = (VIEW_CYCLE.indexOf(cardView) + 1) % VIEW_CYCLE.length;
      const nextView = VIEW_CYCLE[nextViewIdx];
      const viewLabelMap = {
        translated: t('card.act.viewTranslated'),
        bilingual: t('card.act.viewBilingual'),
        original: t('card.act.viewOriginal'),
      };

      const metaBadges = sb.showMeta
        ? [
            st.model ? `<span class="badge badge-meta-extra">${escapeHtml(st.model)}</span>` : '',
            st.toolNames?.length
              ? `<span class="badge badge-meta-extra">${escapeHtml(t('card.toolPrefix', { tools: st.toolNames.slice(0, 2).join(', ') }))}</span>`
              : '',
          ].join('')
        : '';

      const actionBtns = [];
      actionBtns.push(
        `<button type="button" class="card-btn icon-card card-act-secondary ${isStarred ? 'starred' : ''}" data-act="star" data-step="${st.stepIdx}" title="${escapeHtml(isStarred ? t('card.act.unstarTitle') : t('card.act.starTitle'))}" aria-pressed="${isStarred ? 'true' : 'false'}">${isStarred ? '★' : '☆'}</button>`,
      );
      actionBtns.push(
        `<button type="button" class="card-btn icon-card" data-act="collapse" data-step="${st.stepIdx}" data-collapsed="${collapsed ? '1' : '0'}" title="${escapeHtml(collapsed ? t('card.act.expandTitle') : t('card.act.collapseTitle'))}">${collapsed ? '▸' : '▾'}</button>`,
      );
      if (pStatus === 'idle') {
        actionBtns.push(`<button type="button" class="card-btn accent" data-act="translate" data-step="${st.stepIdx}">${escapeHtml(t('card.act.translate'))}</button>`);
      } else if (pStatus === 'error') {
        actionBtns.push(`<button type="button" class="card-btn danger" data-act="retry" data-step="${st.stepIdx}">${escapeHtml(t('card.act.retry'))}</button>`);
      } else {
        actionBtns.push(
          `<button type="button" class="card-btn" data-act="cycle-view" data-step="${st.stepIdx}" data-next="${nextView}" title="${escapeHtml(t('card.act.cycleViewTitle'))}">${escapeHtml(viewLabelMap[cardView] || cardView)}</button>`,
        );
        actionBtns.push(
          `<button type="button" class="card-btn card-act-secondary" data-act="retranslate" data-step="${st.stepIdx}" title="${escapeHtml(t('card.act.retranslateTitle'))}">${escapeHtml(t('card.act.retranslate'))}</button>`,
        );
      }
      actionBtns.push(
        `<button type="button" class="card-btn card-act-secondary" data-act="copy" data-step="${st.stepIdx}" title="${escapeHtml(t('card.act.copyTitle'))}">${escapeHtml(t('card.act.copy'))}</button>`,
      );

      // BP-05: Narrow-pane overflow menu (⋯) for secondary actions
      actionBtns.push(`
        <div class="card-more-wrap">
          <button type="button" class="card-btn icon-card" data-act="more-toggle" data-step="${st.stepIdx}" title="${escapeHtml(t('card.act.moreTitle'))}" aria-haspopup="menu" aria-expanded="false">⋯</button>
          <div class="card-more-menu hidden" role="menu">
            <button type="button" class="card-more-item" role="menuitem" data-act="star" data-step="${st.stepIdx}">${isStarred ? '★ ' + escapeHtml(t('card.act.unstarTitle')) : '☆ ' + escapeHtml(t('card.act.starTitle'))}</button>
            <button type="button" class="card-more-item" role="menuitem" data-act="copy" data-step="${st.stepIdx}">${escapeHtml(t('card.act.copy'))}</button>
            <button type="button" class="card-more-item" role="menuitem" data-act="retranslate" data-step="${st.stepIdx}">${escapeHtml(t('card.act.retranslate'))}</button>
          </div>
        </div>
      `);

      const bodyHtml = st.secondary && cardView !== 'original'
        ? renderDualCompare(st, cardView, qRaw)
        : renderSlotContent(st.primary, st.original, cardView, qRaw);

      html += `
        <article class="${cardClasses.join(' ')}" data-step="${st.stepIdx}">
          <div class="step-head">
            <div class="step-meta">
              <span class="step-status-dot ${escapeHtml(pStatus)}" aria-hidden="true"></span>
              <span class="step-num">${escapeHtml(t('card.step', { n: st.stepIdx }))}</span>
              ${statusBadgeFor(st.primary)}
              ${st.secondary ? statusBadgeFor(st.secondary) : ''}
              ${metaBadges}
              <span class="step-collapsed-excerpt" data-act="expand-full" data-step="${st.stepIdx}" title="${escapeHtml(t('card.act.expandTitle'))}">${escapeHtml(excerpt)}</span>
            </div>
            <div class="step-actions">${actionBtns.join('')}</div>
          </div>
          <div class="step-body-wrap">
            <div class="step-body-inner">
              <div class="step-body">${bodyHtml}</div>
            </div>
          </div>
        </article>
      `;
    }

    stepsList.innerHTML = html;

    // Smart Scroll-Lock: NEVER yank scroll when user scrolled up
    if (hasNewSteps) {
      if (state.userScrolledUp) {
        state.unseenNewSteps += newCountDelta;
        updateJumpPill();
      } else if (sb.autoScroll) {
        feedContainer.scrollTop = feedContainer.scrollHeight;
      }
    } else if (!state.userScrolledUp && sb.autoScroll && prevCount === 0 && snap.steps.length > 0) {
      feedContainer.scrollTop = feedContainer.scrollHeight;
    }
  }

  // ---------- BP-06: Linear / Raycast Fuzzy Command Palette ----------
  function buildCommandItems() {
    const items = [];
    const curLayout = state.snapshot?.settings?.paths?.sidebar?.bilingualLayout || 'stacked';
    const nextLayout = curLayout === 'side_by_side' ? 'stacked' : 'side_by_side';

    items.push(
      {
        id: 'act-zen',
        group: t('cmd.group.actions'),
        label: t('cmd.act.zen'),
        badge: 'z',
        keywords: 'zen focus reading mode distraction free',
        run: () => setZenMode(!state.zenMode),
      },
      {
        id: 'act-tools',
        group: t('cmd.group.actions'),
        label: t('cmd.act.toolsDrawer'),
        badge: '/',
        keywords: 'search filter conversation toolbar drawer',
        run: () => {
          setToolsDrawerOpen(!state.toolsDrawerOpen);
          if (state.toolsDrawerOpen) setTimeout(() => searchInput?.focus(), 60);
        },
      },
      {
        id: 'act-fold',
        group: t('cmd.group.actions'),
        label: t('cmd.act.foldAll'),
        badge: state.allFolded ? 'Expand' : 'Fold',
        keywords: 'fold collapse expand all steps accordion',
        run: () => foldAllBtn?.click(),
      },
      {
        id: 'act-translate-all',
        group: t('cmd.group.actions'),
        label: t('cmd.act.translateAll'),
        badge: 'Run',
        keywords: 'translate all untranslated steps queue',
        run: () => translateAllBtn?.click(),
      },
      {
        id: 'act-export',
        group: t('cmd.group.actions'),
        label: t('cmd.act.exportNow'),
        badge: '.md',
        keywords: 'export markdown archive save',
        run: () => exportNowBtn?.click(),
      },
      {
        id: 'act-settings',
        group: t('cmd.group.actions'),
        label: t('cmd.act.settings'),
        badge: '⚙',
        keywords: 'settings preferences drawer api key provider',
        run: () => openSettings(),
      },
      {
        id: 'act-clear-current-history',
        group: t('cmd.group.actions'),
        label: t('cmd.act.clearCurrentHistory'),
        badge: 'Clear',
        keywords: 'clear history canvas clean hide old steps',
        run: () => clearCurrentCanvasHistory(),
      },
      {
        id: 'act-restore-history',
        group: t('cmd.group.actions'),
        label: t('cmd.act.restoreHistory'),
        badge: 'Undo',
        keywords: 'restore history unhide show all steps',
        run: () => restoreCanvasHistory(),
      },
      {
        id: 'act-clear-all-history',
        group: t('cmd.group.actions'),
        label: t('cmd.act.clearAllHistory'),
        badge: 'Purge',
        keywords: 'clear all history cache exports purge clean',
        run: () => clearAllHistoryAndCache(),
      },
      {
        id: 'act-clear-cache',
        group: t('cmd.group.actions'),
        label: t('cmd.act.clearCache'),
        badge: 'Cache',
        keywords: 'clear cache reset translations',
        run: async () => {
          const res = await apiPost('/api/cache/clear', {});
          showToast(t('toast.cacheCleared', { count: res.removed || 0 }));
          pollOnce();
        },
      },
    );

    // View modes & layout (grouped together so 'cmd.group.view' renders once)
    items.push({
      id: 'act-layout',
      group: t('cmd.group.view'),
      label: t('cmd.act.bilingualLayout'),
      badge: nextLayout === 'side_by_side' ? '2-Col' : 'Stack',
      keywords: 'bilingual layout stacked side by side parallel split',
      run: async () => {
        try {
          const res = await apiPost('/api/settings', { paths: { sidebar: { bilingualLayout: nextLayout } } });
          if (res.ok && state.snapshot) {
            state.snapshot.settings = res.settings;
            state.lastRenderedKey = '';
            renderHeader(state.snapshot);
            renderSteps(state.snapshot);
          }
          showToast(t('toast.layoutChanged', {
            layout: t(nextLayout === 'side_by_side' ? 'set.layout.sideBySide' : 'set.layout.stacked'),
          }));
        } catch (err) {
          showToast(t('toast.saveFailed', { error: err.message }));
        }
      },
    });
    for (const [v, key, kbd] of [
      ['translated', 'view.translated', '1'],
      ['bilingual', 'view.bilingual', '2'],
      ['original', 'view.original', '3'],
    ]) {
      items.push({
        id: `view-${v}`,
        group: t('cmd.group.view'),
        label: `${t('view.aria')}: ${t(key)}`,
        badge: kbd,
        keywords: `view ${v} ${t(key)}`,
        run: () => {
          state.globalViewOverride = v;
          state.cardViewOverrides.clear();
          if (state.snapshot) {
            renderHeader(state.snapshot);
            renderSteps(state.snapshot);
          }
        },
      });
    }

    // Themes
    for (const th of THEME_CYCLE) {
      items.push({
        id: `theme-${th}`,
        group: t('cmd.group.theme'),
        label: `${THEME_ICONS[th]} ${t(`theme.${th}`)}`,
        badge: th,
        keywords: `theme color ${th} ${t(`theme.${th}`)}`,
        run: async () => {
          applyTheme(th);
          if (state.snapshot?.settings?.paths?.sidebar) {
            state.snapshot.settings.paths.sidebar.theme = th;
          }
          showToast(t('toast.themeChanged', { theme: t(`theme.${th}`) }), 1600);
          try { await apiPost('/api/settings', { paths: { sidebar: { theme: th } } }); } catch {}
        },
      });
    }

    // 12 Target Languages
    for (const lang of getTargetPresets()) {
      items.push({
        id: `tlang-${lang.code}`,
        group: t('cmd.group.targetLang'),
        label: `→ ${lang.nativeLabel} (${lang.englishName || lang.code})`,
        badge: lang.code,
        keywords: `target language translate ${lang.code} ${lang.nativeLabel} ${lang.englishName || ''}`,
        run: async () => {
          applyLocale('auto', lang.code);
          if (state.snapshot?.settings) {
            state.snapshot.settings.targetLanguage = lang.code;
            state.snapshot.settings.uiLanguage = 'auto';
            state.lastRenderedKey = '';
            renderHeader(state.snapshot);
            renderSteps(state.snapshot);
          }
          if (state.drawerOpen && state.draft) {
            state.draft.targetLanguage = lang.code;
            state.draft.uiLanguage = 'auto';
            renderSettingsDrawer();
          }
          showToast(t('toast.targetChanged', { lang: lang.nativeLabel }));
          try {
            const res = await apiPost('/api/settings', { targetLanguage: lang.code, uiLanguage: 'auto' });
            if (res.ok && state.snapshot) {
              state.snapshot.settings = res.settings;
              state.lastRenderedKey = '';
              await pollOnce();
            }
          } catch (err) {
            showToast(t('toast.saveFailed', { error: err.message }), 3000);
          }
        },
      });
    }

    // 5 UI Languages + Auto
    for (const ui of I18N.UI_LANGUAGE_OPTIONS) {
      items.push({
        id: `uilang-${ui.code}`,
        group: t('cmd.group.uiLang'),
        label: `🌐 ${ui.code === 'auto' ? t('set.uiLangAuto') : ui.nativeLabel}`,
        badge: ui.code,
        keywords: `ui interface language locale ${ui.code} ${ui.nativeLabel}`,
        run: async () => {
          applyLocale(ui.code, state.snapshot?.settings?.targetLanguage || state.targetLangPref);
          if (state.snapshot) {
            state.snapshot.settings.uiLanguage = ui.code;
            renderHeader(state.snapshot);
            renderSteps(state.snapshot);
          }
          await apiPost('/api/settings', { uiLanguage: ui.code });
          showToast(t('toast.uiLangChanged'));
        },
      });
    }

    return items;
  }

  function fuzzyMatch(text, query) {
    if (!query) return true;
    const hay = text.toLowerCase();
    const needle = query.toLowerCase();
    if (hay.includes(needle)) return true;
    let hi = 0;
    for (let ni = 0; ni < needle.length; ni++) {
      hi = hay.indexOf(needle[ni], hi);
      if (hi < 0) return false;
      hi += 1;
    }
    return true;
  }

  function renderCommandPaletteList() {
    const all = buildCommandItems();
    const q = state.cmdQuery.trim();
    const filtered = all.filter((it) => fuzzyMatch(`${it.label} ${it.badge} ${it.keywords} ${it.group}`, q));
    state.cmdFilteredItems = filtered;
    if (state.cmdSelectedIdx >= filtered.length) state.cmdSelectedIdx = Math.max(0, filtered.length - 1);

    if (filtered.length === 0) {
      cmdList.innerHTML = `<div class="cmd-empty">${escapeHtml(t('cmd.empty'))}</div>`;
      return;
    }

    let html = '';
    let lastGroup = '';
    filtered.forEach((it, idx) => {
      if (it.group !== lastGroup) {
        lastGroup = it.group;
        html += `<div class="cmd-group-title">${escapeHtml(it.group)}</div>`;
      }
      const sel = idx === state.cmdSelectedIdx ? ' is-selected' : '';
      html += `
        <button type="button" class="cmd-item${sel}" role="option" aria-selected="${idx === state.cmdSelectedIdx ? 'true' : 'false'}" data-cmd-idx="${idx}">
          <span class="cmd-item-left">${escapeHtml(it.label)}</span>
          <span class="cmd-item-badge">${escapeHtml(it.badge)}</span>
        </button>
      `;
    });
    cmdList.innerHTML = html;
    const activeEl = cmdList.querySelector('.cmd-item.is-selected');
    if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
  }

  function openCommandPalette() {
    shortcutsPopover?.classList.add('hidden');
    state.cmdPaletteOpen = true;
    state.cmdQuery = '';
    state.cmdSelectedIdx = 0;
    if (cmdInput) cmdInput.value = '';
    cmdBackdrop?.classList.remove('hidden');
    commandPalette?.classList.remove('hidden');
    renderCommandPaletteList();
    setTimeout(() => cmdInput?.focus(), 10);
  }

  function closeCommandPalette() {
    state.cmdPaletteOpen = false;
    cmdBackdrop?.classList.add('hidden');
    commandPalette?.classList.add('hidden');
  }

  function executeCommandAt(idx) {
    const item = state.cmdFilteredItems[idx];
    if (!item) return;
    closeCommandPalette();
    try { item.run(); } catch {}
  }

  // ---------- Settings Drawer Rendering (5 Clean Sections) ----------
  function markDirty(val = true) {
    state.dirty = val;
    dirtyBadge.classList.toggle('hidden', !val);
  }

  function renderSettingsDrawer() {
    const d = state.draft;
    if (!d) return;
    const sb = d.paths?.sidebar || {};
    const readiness = state.snapshot?.providerReadiness || {};
    const cacheStats = state.snapshot?.cacheStats || { entries: 0, bytes: 0 };
    const testJob = state.snapshot?.testJob || null;

    const targetPresets = getTargetPresets();
    const isCustomTarget = !targetPresets.some((p) => p.code === d.targetLanguage);
    const targetOptionsHtml = [
      ...targetPresets.map((p) => (
        `<option value="${escapeHtml(p.code)}"${!isCustomTarget && d.targetLanguage === p.code ? ' selected' : ''}>${escapeHtml(p.nativeLabel)} (${escapeHtml(p.code)})</option>`
      )),
      `<option value="__custom__"${isCustomTarget ? ' selected' : ''}>${escapeHtml(t('set.customLangOpt'))}</option>`,
    ].join('');

    const sourcePresets = getSourcePresets();
    const isCustomSource = !sourcePresets.some((p) => p.code === d.sourceLanguage);
    const sourceOptionsHtml = [
      ...sourcePresets.map((p) => (
        `<option value="${escapeHtml(p.code)}"${!isCustomSource && d.sourceLanguage === p.code ? ' selected' : ''}>${escapeHtml(p.code === 'auto' ? t('set.sourceAuto') : `${p.nativeLabel} (${p.code})`)}</option>`
      )),
      `<option value="__custom__"${isCustomSource ? ' selected' : ''}>${escapeHtml(t('set.customLangOpt'))}</option>`,
    ].join('');

    const uiLangOptionsHtml = I18N.UI_LANGUAGE_OPTIONS.map((o) => (
      `<option value="${escapeHtml(o.code)}"${(d.uiLanguage || 'auto') === o.code ? ' selected' : ''}>${escapeHtml(o.code === 'auto' ? t('set.uiLangAuto') : o.nativeLabel)}</option>`
    )).join('');

    const providerOptions = (selected) => [
      ['bing', getLocalizedProviderLabel('bing')],
      ['google', getLocalizedProviderLabel('google')],
      ['deepseek', getLocalizedProviderLabel('deepseek')],
      ['openai-compat', getLocalizedProviderLabel('openai-compat', d.provider.openaiCompat.label)],
    ]
      .map(([id, label]) => `<option value="${id}"${selected === id ? ' selected' : ''}>${escapeHtml(label)}</option>`)
      .join('');

    const fallbackRows = (d.provider.fallbackOrder || []).map((pid, idx, arr) => {
      const info = readiness[pid] || { label: pid, ready: false, detail: '' };
      const locLabel = getLocalizedProviderLabel(pid, pid === 'openai-compat' ? d.provider.openaiCompat.label : info.label);
      const readyTip = info.ready ? t('eng.ready') : t('eng.noKey');
      return `
        <div class="fallback-item">
          <div class="fallback-left">
            <span class="ready-dot ${info.ready ? 'ok' : 'warn'}" title="${escapeHtml(readyTip)}"></span>
            <span><strong>#${idx + 1}</strong> ${escapeHtml(locLabel)}</span>
          </div>
          <div class="fallback-btns">
            <button type="button" class="card-btn" data-fb-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="card-btn" data-fb-move="down" data-idx="${idx}" ${idx === arr.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="card-btn accent" data-test-provider="${pid}">${escapeHtml(t('eng.test'))}</button>
          </div>
        </div>
      `;
    }).join('');

    let testHtml = '';
    if (testJob) {
      const testProviderLabel = getLocalizedProviderLabel(
        testJob.provider,
        testJob.provider === 'openai-compat' ? d.provider.openaiCompat.label : '',
      );
      if (testJob.status === 'running') {
        testHtml = `<div class="test-result">⏳ ${escapeHtml(t('eng.testRunning', { provider: testProviderLabel }))}</div>`;
      } else if (testJob.status === 'ok') {
        testHtml = `<div class="test-result ok">✓ ${escapeHtml(t('eng.testOk', { provider: testProviderLabel, ms: testJob.latencyMs }))}<br/>${escapeHtml(t('eng.testSample', { sample: testJob.sampleOutput }))}</div>`;
      } else {
        testHtml = `<div class="test-result error">✕ ${escapeHtml(t('eng.testErr', { provider: testProviderLabel, ms: testJob.latencyMs, error: testJob.error }))}</div>`;
      }
    }

    const dsMeta = state.snapshot?.settings?.provider?.deepseek || {};
    const oaMeta = state.snapshot?.settings?.provider?.openaiCompat || {};
    const dsKeyPlaceholder = dsMeta.hasStoredKey
      ? t('eng.keySaved', { masked: dsMeta.apiKeyMasked })
      : (dsMeta.hasEnvKey ? t('eng.keyEnv') : 'sk-...');
    const oaKeyPlaceholder = oaMeta.hasStoredKey
      ? t('eng.keySaved', { masked: oaMeta.apiKeyMasked })
      : (oaMeta.hasEnvKey ? t('eng.keyEnv') : 'sk-...');

    settingsBody.innerHTML = `
      <!-- 1. Language & Style -->
      <section>
        <div class="sec-heading">${escapeHtml(t('sec.langStyle'))}</div>
        <div class="path-card">
          <div class="path-card-opts plain">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.uiLang'))}</span>
              <select class="sel" data-bind="uiLanguage">${uiLangOptionsHtml}</select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.targetLang'))}</span>
              <select class="sel" id="targetLangPresetSel" data-custom-select="targetLanguage">${targetOptionsHtml}</select>
            </div>
            <div class="field-row ${isCustomTarget ? '' : 'hidden'}" id="customTargetLangRow">
              <span class="field-hint">BCP-47</span>
              <input class="inp" style="width:160px" type="text" id="customTargetLangInput"
                placeholder="${escapeHtml(t('set.customLangPlaceholder'))}"
                value="${escapeHtml(d.targetLanguage || '')}" />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.sourceLang'))}</span>
              <select class="sel" id="sourceLangPresetSel" data-custom-select="sourceLanguage">${sourceOptionsHtml}</select>
            </div>
            <div class="field-row ${isCustomSource ? '' : 'hidden'}" id="customSourceLangRow">
              <span class="field-hint">BCP-47</span>
              <input class="inp" style="width:160px" type="text" id="customSourceLangInput"
                placeholder="${escapeHtml(t('set.customLangPlaceholder'))}"
                value="${escapeHtml(d.sourceLanguage || 'auto')}" />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.skipIfTarget'))}</span>
              <input type="checkbox" data-bind="skipIfTargetLang" ${d.skipIfTargetLang ? 'checked' : ''} />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.translationStyle'))}</span>
              <select class="sel" data-bind="translationStyle">
                <option value="literal" ${(d.translationStyle || 'literal') === 'literal' ? 'selected' : ''}>${escapeHtml(t('set.style.literal'))}</option>
                <option value="fluent" ${d.translationStyle === 'fluent' ? 'selected' : ''}>${escapeHtml(t('set.style.fluent'))}</option>
                <option value="concise" ${d.translationStyle === 'concise' ? 'selected' : ''}>${escapeHtml(t('set.style.concise'))}</option>
              </select>
            </div>
            <div class="field-col">
              <span class="field-label">${escapeHtml(t('set.glossary'))}</span>
              <textarea class="txt" style="min-height:52px" data-bind="glossaryTerms" placeholder="${escapeHtml(t('set.glossaryPlaceholder'))}">${escapeHtml(d.glossaryTerms || '')}</textarea>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Reading & Appearance -->
      <section>
        <div class="sec-heading">${escapeHtml(t('sec.appearance'))}</div>
        <div class="path-card">
          <div class="path-card-opts plain">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.theme'))}</span>
              <select class="sel" data-bind="paths.sidebar.theme">
                <option value="auto" ${(sb.theme || 'auto') === 'auto' ? 'selected' : ''}>${escapeHtml(t('set.theme.auto'))}</option>
                <option value="dark" ${sb.theme === 'dark' ? 'selected' : ''}>${escapeHtml(t('set.theme.dark'))}</option>
                <option value="light" ${sb.theme === 'light' ? 'selected' : ''}>${escapeHtml(t('set.theme.light'))}</option>
                <option value="sepia" ${sb.theme === 'sepia' ? 'selected' : ''}>${escapeHtml(t('set.theme.sepia'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.fontScale'))}</span>
              <select class="sel" data-bind="paths.sidebar.fontScale">
                <option value="compact" ${sb.fontScale === 'compact' ? 'selected' : ''}>${escapeHtml(t('set.font.compact'))}</option>
                <option value="comfortable" ${(sb.fontScale || 'comfortable') === 'comfortable' ? 'selected' : ''}>${escapeHtml(t('set.font.comfortable'))}</option>
                <option value="relaxed" ${sb.fontScale === 'relaxed' ? 'selected' : ''}>${escapeHtml(t('set.font.relaxed'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.bilingualLayout'))}</span>
              <select class="sel" data-bind="paths.sidebar.bilingualLayout">
                <option value="stacked" ${(sb.bilingualLayout || 'stacked') === 'stacked' ? 'selected' : ''}>${escapeHtml(t('set.layout.stacked'))}</option>
                <option value="side_by_side" ${sb.bilingualLayout === 'side_by_side' ? 'selected' : ''}>${escapeHtml(t('set.layout.sideBySide'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.defaultView'))}</span>
              <select class="sel" data-bind="paths.sidebar.viewMode">
                <option value="translated" ${sb.viewMode === 'translated' ? 'selected' : ''}>${escapeHtml(t('set.view.translated'))}</option>
                <option value="bilingual" ${sb.viewMode === 'bilingual' ? 'selected' : ''}>${escapeHtml(t('set.view.bilingual'))}</option>
                <option value="original" ${sb.viewMode === 'original' ? 'selected' : ''}>${escapeHtml(t('set.view.original'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.autoCollapse'))}</span>
              <input class="inp inp-sm" type="number" min="0" max="8000" step="100" data-bind-num="paths.sidebar.autoCollapseChars" value="${Number(sb.autoCollapseChars) || 0}" />
            </div>
            <div class="field-row">
              <span class="field-label" title="${escapeHtml(t('set.maxRetainedStepsHint'))}">${escapeHtml(t('set.maxRetainedSteps'))}</span>
              <input class="inp inp-sm" type="number" min="0" max="10000" step="50" data-bind-num="paths.sidebar.maxRetainedSteps" value="${Number(sb.maxRetainedSteps) || 0}" />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.followScroll'))}</span>
              <div style="display:flex;gap:10px;align-items:center">
                <label class="field-hint"><input type="checkbox" data-bind="paths.sidebar.followLatest" ${sb.followLatest ? 'checked' : ''} /> ${escapeHtml(t('set.follow'))}</label>
                <label class="field-hint"><input type="checkbox" data-bind="paths.sidebar.autoScroll" ${sb.autoScroll ? 'checked' : ''} /> ${escapeHtml(t('set.autoScroll'))}</label>
              </div>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('set.showMeta'))}</span>
              <input type="checkbox" data-bind="paths.sidebar.showMeta" ${sb.showMeta ? 'checked' : ''} />
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Stackable Output Paths -->
      <section>
        <div class="sec-heading">${escapeHtml(t('sec.paths'))}</div>

        <div class="path-card ${sb.enabled ? 'enabled' : ''}">
          <div class="path-card-head">
            <div>
              <div class="path-card-title">${escapeHtml(t('path1.title'))}</div>
              <div class="path-card-desc">${escapeHtml(t('path1.desc'))}</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="paths.sidebar.enabled" ${sb.enabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="path-card-opts">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path1.autoTranslate'))}</span>
              <input type="checkbox" data-bind="paths.sidebar.autoTranslate" ${sb.autoTranslate ? 'checked' : ''} />
            </div>
          </div>
        </div>

        <div class="path-card ${d.paths.inlinePostInvocation.enabled ? 'enabled' : ''}">
          <div class="path-card-head">
            <div>
              <div class="path-card-title">${escapeHtml(t('path2.title'))}</div>
              <div class="path-card-desc">${escapeHtml(t('path2.desc'))}</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="paths.inlinePostInvocation.enabled" ${d.paths.inlinePostInvocation.enabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="path-card-opts">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path2.format'))}</span>
              <select class="sel" data-bind="paths.inlinePostInvocation.format">
                <option value="quote" ${d.paths.inlinePostInvocation.format === 'quote' ? 'selected' : ''}>${escapeHtml(t('fmt.quote'))}</option>
                <option value="bilingual" ${d.paths.inlinePostInvocation.format === 'bilingual' ? 'selected' : ''}>${escapeHtml(t('fmt.bilingual'))}</option>
                <option value="compact" ${d.paths.inlinePostInvocation.format === 'compact' ? 'selected' : ''}>${escapeHtml(t('fmt.compact'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path2.skipTools'))}</span>
              <input type="checkbox" data-bind="paths.inlinePostInvocation.skipToolSteps" ${d.paths.inlinePostInvocation.skipToolSteps ? 'checked' : ''} />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path2.timeoutMin'))}</span>
              <div style="display:flex;gap:6px">
                <input class="inp inp-sm" type="number" min="1500" max="20000" step="500" data-bind-num="paths.inlinePostInvocation.timeoutMs" value="${d.paths.inlinePostInvocation.timeoutMs}" />
                <input class="inp inp-sm" style="width:68px" type="number" min="0" max="500" data-bind-num="paths.inlinePostInvocation.minChars" value="${d.paths.inlinePostInvocation.minChars}" />
              </div>
            </div>
          </div>
        </div>

        <div class="path-card ${d.paths.inlineTurnEnd.enabled ? 'enabled' : ''}">
          <div class="path-card-head">
            <div>
              <div class="path-card-title">${escapeHtml(t('path3.title'))}</div>
              <div class="path-card-desc">${escapeHtml(t('path3.desc'))}</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="paths.inlineTurnEnd.enabled" ${d.paths.inlineTurnEnd.enabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="path-card-opts">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path3.scope'))}</span>
              <select class="sel" data-bind="paths.inlineTurnEnd.mode">
                <option value="all_turn" ${d.paths.inlineTurnEnd.mode === 'all_turn' ? 'selected' : ''}>${escapeHtml(t('path3.scopeAll'))}</option>
                <option value="latest" ${d.paths.inlineTurnEnd.mode === 'latest' ? 'selected' : ''}>${escapeHtml(t('path3.scopeLatest'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path3.format'))}</span>
              <select class="sel" data-bind="paths.inlineTurnEnd.format">
                <option value="quote" ${d.paths.inlineTurnEnd.format === 'quote' ? 'selected' : ''}>${escapeHtml(t('fmt.quote'))}</option>
                <option value="bilingual" ${d.paths.inlineTurnEnd.format === 'bilingual' ? 'selected' : ''}>${escapeHtml(t('fmt.bilingual'))}</option>
                <option value="compact" ${d.paths.inlineTurnEnd.format === 'compact' ? 'selected' : ''}>${escapeHtml(t('fmt.compact'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path3.dedupe'))}</span>
              <input type="checkbox" data-bind="paths.inlineTurnEnd.dedupeWithStepInline" ${d.paths.inlineTurnEnd.dedupeWithStepInline ? 'checked' : ''} />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path3.timeout'))}</span>
              <input class="inp inp-sm" type="number" min="2000" max="25000" step="500" data-bind-num="paths.inlineTurnEnd.timeoutMs" value="${d.paths.inlineTurnEnd.timeoutMs}" />
            </div>
          </div>
        </div>

        <div class="path-card ${d.paths.markdownExport.enabled ? 'enabled' : ''}">
          <div class="path-card-head">
            <div>
              <div class="path-card-title">${escapeHtml(t('path4.title'))}</div>
              <div class="path-card-desc">${escapeHtml(t('path4.desc'))}</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="paths.markdownExport.enabled" ${d.paths.markdownExport.enabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="path-card-opts">
            <div class="field-col">
              <span class="field-label">${escapeHtml(t('path4.outDir'))}</span>
              <input class="inp inp-full" type="text" placeholder="${escapeHtml(t('path4.outDirPlaceholder'))}" data-bind="paths.markdownExport.outputDir" value="${escapeHtml(d.paths.markdownExport.outputDir || '')}" />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('path4.includeOriginal'))}</span>
              <input type="checkbox" data-bind="paths.markdownExport.includeOriginal" ${d.paths.markdownExport.includeOriginal ? 'checked' : ''} />
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Translation Engines & Fallback -->
      <section>
        <div class="sec-heading">${escapeHtml(t('sec.engines'))}</div>
        <div class="path-card">
          <div class="path-card-opts plain">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.mode'))}</span>
              <select class="sel" data-bind="provider.mode">
                <option value="fallback_chain" ${d.provider.mode === 'fallback_chain' ? 'selected' : ''}>${escapeHtml(t('eng.mode.fallback'))}</option>
                <option value="primary_only" ${d.provider.mode === 'primary_only' ? 'selected' : ''}>${escapeHtml(t('eng.mode.primary'))}</option>
                <option value="dual_compare" ${d.provider.mode === 'dual_compare' ? 'selected' : ''}>${escapeHtml(t('eng.mode.dual'))}</option>
              </select>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.primary'))}</span>
              <select class="sel" data-bind="provider.primary">${providerOptions(d.provider.primary)}</select>
            </div>
            ${d.provider.mode === 'dual_compare' ? `
              <div class="field-row">
                <span class="field-label">${escapeHtml(t('eng.secondary'))}</span>
                <select class="sel" data-bind="provider.secondary">${providerOptions(d.provider.secondary)}</select>
              </div>
            ` : ''}
            <div class="field-col">
              <span class="field-label">${escapeHtml(t('eng.priority'))}</span>
              <div class="fallback-list">${fallbackRows}</div>
              ${testHtml}
            </div>
          </div>
        </div>

        <details class="provider-details">
          <summary>${escapeHtml(t('eng.dsTitle'))} ${readiness.deepseek?.ready ? escapeHtml(t('eng.ready')) : escapeHtml(t('eng.noKey'))}</summary>
          <div class="path-card-opts plain">
            <div class="field-col">
              <span class="field-label">Base URL</span>
              <input class="inp inp-full" type="text" data-bind="provider.deepseek.baseUrl" value="${escapeHtml(d.provider.deepseek.baseUrl)}" />
            </div>
            <div class="field-row">
              <span class="field-label">Model</span>
              <input class="inp" style="width:180px" type="text" data-bind="provider.deepseek.model" value="${escapeHtml(d.provider.deepseek.model)}" />
            </div>
            <div class="field-col">
              <span class="field-label">${escapeHtml(t('eng.apiKeyHintDs', { env: d.provider.deepseek.apiKeyEnv }))}</span>
              <div style="display:flex;gap:6px">
                <input class="inp inp-full" type="password" autocomplete="off" id="dsApiKeyInput"
                  placeholder="${escapeHtml(dsKeyPlaceholder)}"
                  value="${escapeHtml(state.pendingApiKeys.deepseek)}" />
                ${dsMeta.hasStoredKey ? `<button type="button" class="card-btn danger" data-clear-key="deepseek">${escapeHtml(t('eng.keyClear'))}</button>` : ''}
              </div>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.envMaxTokens'))}</span>
              <div style="display:flex;gap:6px">
                <input class="inp" style="width:130px" type="text" data-bind="provider.deepseek.apiKeyEnv" value="${escapeHtml(d.provider.deepseek.apiKeyEnv)}" />
                <input class="inp inp-sm" style="width:72px" type="number" min="256" max="16384" data-bind-num="provider.deepseek.maxTokens" value="${d.provider.deepseek.maxTokens}" />
              </div>
            </div>
          </div>
        </details>

        <details class="provider-details">
          <summary>${escapeHtml(t('eng.oaTitle'))} ${readiness['openai-compat']?.ready ? escapeHtml(t('eng.ready')) : ''}</summary>
          <div class="path-card-opts plain">
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.displayName'))}</span>
              <input class="inp" style="width:180px" type="text" data-bind="provider.openaiCompat.label" value="${escapeHtml(d.provider.openaiCompat.label)}" />
            </div>
            <div class="field-col">
              <span class="field-label">Base URL (e.g. http://127.0.0.1:11434/v1)</span>
              <input class="inp inp-full" type="text" data-bind="provider.openaiCompat.baseUrl" value="${escapeHtml(d.provider.openaiCompat.baseUrl)}" />
            </div>
            <div class="field-row">
              <span class="field-label">Model</span>
              <input class="inp" style="width:180px" type="text" data-bind="provider.openaiCompat.model" value="${escapeHtml(d.provider.openaiCompat.model)}" />
            </div>
            <div class="field-col">
              <span class="field-label">${escapeHtml(t('eng.apiKeyHintOa'))}</span>
              <div style="display:flex;gap:6px">
                <input class="inp inp-full" type="password" autocomplete="off" id="oaApiKeyInput"
                  placeholder="${escapeHtml(oaKeyPlaceholder)}"
                  value="${escapeHtml(state.pendingApiKeys.openaiCompat)}" />
                ${oaMeta.hasStoredKey ? `<button type="button" class="card-btn danger" data-clear-key="openaiCompat">${escapeHtml(t('eng.keyClear'))}</button>` : ''}
              </div>
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.envMaxTokens'))}</span>
              <div style="display:flex;gap:6px">
                <input class="inp" style="width:130px" type="text" data-bind="provider.openaiCompat.apiKeyEnv" value="${escapeHtml(d.provider.openaiCompat.apiKeyEnv)}" />
                <input class="inp inp-sm" style="width:72px" type="number" min="256" max="16384" data-bind-num="provider.openaiCompat.maxTokens" value="${d.provider.openaiCompat.maxTokens}" />
              </div>
            </div>
          </div>
        </details>

        <details class="provider-details">
          <summary>${escapeHtml(t('eng.advTitle'))}</summary>
          <div class="path-card-opts plain">
            <div class="field-col">
              <span class="field-label">Bing Edge Endpoint</span>
              <input class="inp inp-full" type="text" data-bind="provider.bingEndpoint" value="${escapeHtml(d.provider.bingEndpoint)}" />
            </div>
            <div class="field-col">
              <span class="field-label">Google Translate Endpoint</span>
              <input class="inp inp-full" type="text" data-bind="provider.googleEndpoint" value="${escapeHtml(d.provider.googleEndpoint)}" />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.maxChars'))}</span>
              <input class="inp inp-sm" type="number" min="500" max="12000" step="500" data-bind-num="maxTextChars" value="${d.maxTextChars}" />
            </div>
            <div class="field-row">
              <span class="field-label">${escapeHtml(t('eng.timeouts'))}</span>
              <div style="display:flex;gap:6px">
                <input class="inp inp-sm" type="number" min="2000" max="60000" step="1000" data-bind-num="timeoutMs" value="${d.timeoutMs}" />
                <input class="inp inp-sm" type="number" min="5000" max="120000" step="1000" data-bind-num="llmTimeoutMs" value="${d.llmTimeoutMs}" />
              </div>
            </div>
            <div class="field-col">
              <div class="field-row">
                <span class="field-label">${escapeHtml(t('eng.customPrompt'))}</span>
                <button type="button" class="card-btn" data-reset-prompt="1">${escapeHtml(t('eng.resetPrompt'))}</button>
              </div>
              <textarea class="txt" data-bind="provider.customPrompt">${escapeHtml(d.provider.customPrompt)}</textarea>
            </div>
          </div>
        </details>
      </section>

      <!-- 5. History, Cache & Reset -->
      <section>
        <div class="sec-heading">${escapeHtml(t('sec.cacheReset'))}</div>
        <div class="path-card">
          <div class="field-col">
            <div class="field-label">${escapeHtml(t('history.stats', {
              visible: state.snapshot?.steps?.length || 0,
              hidden: state.snapshot?.historyInfo?.hiddenByClearCount || 0,
              archives: state.snapshot?.historyInfo?.exportArchiveCount || 0,
            }))}</div>
            <div class="field-hint">${escapeHtml(t('history.sectionHint'))}</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;margin-bottom:12px;flex-wrap:wrap">
            <button type="button" class="btn-secondary" data-clear-history="current">${escapeHtml(t('history.clearCurrentBtn'))}</button>
            ${(state.snapshot?.historyInfo?.hiddenByClearCount || 0) > 0
              ? `<button type="button" class="btn-secondary" data-restore-history="1">${escapeHtml(t('history.restoreHistoryBtn', { count: state.snapshot.historyInfo.hiddenByClearCount }))}</button>`
              : ''}
            <button type="button" class="btn-danger" data-clear-history="all">${escapeHtml(t('history.clearAllBtn'))}</button>
          </div>
          <div class="field-col">
            <div class="field-label">${escapeHtml(t('cache.stats', { entries: cacheStats.entries || 0, kb: Math.max(1, Math.round((cacheStats.bytes || 0) / 1024)) }))}</div>
            <div class="field-hint">${escapeHtml(t('cache.hint'))}</div>
            <div class="field-hint">${escapeHtml(t('cache.resetHint'))}</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
            <button type="button" class="btn-secondary" data-clear-cache="1">${escapeHtml(t('cache.clearBtn'))}</button>
            <button type="button" class="btn-danger" data-reset-all="1">${escapeHtml(t('cache.resetBtn'))}</button>
          </div>
        </div>
      </section>
    `;
  }

  function setByPath(obj, dotPath, value) {
    const parts = dotPath.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  async function openSettings() {
    shortcutsPopover?.classList.add('hidden');
    closeCommandPalette();
    try {
      const res = await apiGet('/api/settings');
      state.draft = structuredClone(res.settings);
      state.defaultPrompt = res.defaultPrompt || '';
      state.dataDir = res.dataDir || '';
    } catch {
      if (state.snapshot?.settings) state.draft = structuredClone(state.snapshot.settings);
    }
    state.pendingApiKeys = { deepseek: '', openaiCompat: '', clearDeepseek: false, clearOpenaiCompat: false };
    markDirty(false);
    state.drawerOpen = true;
    settingsBackdrop.classList.remove('hidden');
    settingsDrawer.classList.remove('hidden');
    renderSettingsDrawer();
  }

  function closeSettings() {
    state.drawerOpen = false;
    settingsBackdrop.classList.add('hidden');
    settingsDrawer.classList.add('hidden');
  }

  async function saveDraftSettings() {
    if (!state.draft) return;
    const payload = structuredClone(state.draft);
    if (state.pendingApiKeys.clearDeepseek) {
      payload.provider.deepseek.clearApiKey = true;
    } else if (state.pendingApiKeys.deepseek.trim()) {
      payload.provider.deepseek.apiKey = state.pendingApiKeys.deepseek.trim();
    }
    if (state.pendingApiKeys.clearOpenaiCompat) {
      payload.provider.openaiCompat.clearApiKey = true;
    } else if (state.pendingApiKeys.openaiCompat.trim()) {
      payload.provider.openaiCompat.apiKey = state.pendingApiKeys.openaiCompat.trim();
    }

    try {
      const res = await apiPost('/api/settings', payload);
      if (!res.ok) throw new Error(res.error || 'Save failed');
      state.draft = structuredClone(res.settings);
      state.pendingApiKeys = { deepseek: '', openaiCompat: '', clearDeepseek: false, clearOpenaiCompat: false };
      state.globalViewOverride = null;
      state.lastRenderedKey = '';
      markDirty(false);
      applyLocale(res.settings.uiLanguage || 'auto', res.settings.targetLanguage || 'zh-Hans');
      applyTheme(res.settings.paths?.sidebar?.theme || 'sepia');
      applyFontScale(res.settings.paths?.sidebar?.fontScale || 'comfortable');
      showToast(t('toast.saved'));
      await pollOnce();
      if (state.drawerOpen) renderSettingsDrawer();
    } catch (err) {
      showToast(t('toast.saveFailed', { error: err.message }), 3200);
    }
  }

  // ---------- Event Wiring ----------
  quickTargetLangSelect?.addEventListener('change', async () => {
    const nextLang = quickTargetLangSelect.value;
    if (!nextLang) return;
    // Optimistically flip UI language in lockstep with target language immediately
    applyLocale('auto', nextLang);
    if (state.snapshot?.settings) {
      state.snapshot.settings.targetLanguage = nextLang;
      state.snapshot.settings.uiLanguage = 'auto';
      state.lastRenderedKey = '';
      renderHeader(state.snapshot);
      renderSteps(state.snapshot);
    }
    if (state.drawerOpen && state.draft) {
      state.draft.targetLanguage = nextLang;
      state.draft.uiLanguage = 'auto';
      renderSettingsDrawer();
    }
    showToast(t('toast.targetChanged', { lang: I18N.getTargetLangLabel(nextLang) }));
    try {
      const res = await apiPost('/api/settings', { targetLanguage: nextLang, uiLanguage: 'auto' });
      if (res.ok) {
        if (state.snapshot) state.snapshot.settings = res.settings;
        state.lastRenderedKey = '';
        await pollOnce();
      }
    } catch (err) {
      showToast(t('toast.saveFailed', { error: err.message }), 3000);
    }
  });

  quickUiLangSelect?.addEventListener('change', async () => {
    const nextUi = quickUiLangSelect.value || 'auto';
    applyLocale(nextUi, state.snapshot?.settings?.targetLanguage || state.targetLangPref);
    if (state.snapshot) {
      state.snapshot.settings.uiLanguage = nextUi;
      renderHeader(state.snapshot);
      renderSteps(state.snapshot);
    }
    if (state.drawerOpen && state.draft) {
      state.draft.uiLanguage = nextUi;
      renderSettingsDrawer();
    }
    try {
      await apiPost('/api/settings', { uiLanguage: nextUi });
      showToast(t('toast.uiLangChanged'));
    } catch (err) {
      showToast(t('toast.saveFailed', { error: err.message }), 3000);
    }
  });

  quickThemeBtn?.addEventListener('click', async () => {
    const idx = THEME_CYCLE.indexOf(state.themePref);
    const nextTheme = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    applyTheme(nextTheme);
    if (state.snapshot?.settings?.paths?.sidebar) {
      state.snapshot.settings.paths.sidebar.theme = nextTheme;
    }
    if (state.drawerOpen && state.draft?.paths?.sidebar) {
      state.draft.paths.sidebar.theme = nextTheme;
      renderSettingsDrawer();
    }
    showToast(t('toast.themeChanged', { theme: t(`theme.${nextTheme}`) }), 1600);
    try {
      await apiPost('/api/settings', { paths: { sidebar: { theme: nextTheme } } });
    } catch {}
  });

  toggleToolsBtn?.addEventListener('click', () => {
    setToolsDrawerOpen(!state.toolsDrawerOpen);
    if (state.toolsDrawerOpen) setTimeout(() => searchInput?.focus(), 60);
  });

  openCmdPaletteBtn?.addEventListener('click', openCommandPalette);
  cmdBackdrop?.addEventListener('click', closeCommandPalette);
  exitZenBtn?.addEventListener('click', () => setZenMode(false));

  cmdInput?.addEventListener('input', () => {
    state.cmdQuery = cmdInput.value;
    state.cmdSelectedIdx = 0;
    renderCommandPaletteList();
  });

  cmdInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (state.cmdFilteredItems.length > 0) {
        state.cmdSelectedIdx = (state.cmdSelectedIdx + 1) % state.cmdFilteredItems.length;
        renderCommandPaletteList();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (state.cmdFilteredItems.length > 0) {
        state.cmdSelectedIdx = (state.cmdSelectedIdx - 1 + state.cmdFilteredItems.length) % state.cmdFilteredItems.length;
        renderCommandPaletteList();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeCommandAt(state.cmdSelectedIdx);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeCommandPalette();
    }
  });

  cmdList?.addEventListener('click', (e) => {
    const item = e.target.closest('[data-cmd-idx]');
    if (!item) return;
    executeCommandAt(Number(item.dataset.cmdIdx));
  });

  openSettingsBtn.addEventListener('click', openSettings);
  closeSettingsBtn.addEventListener('click', closeSettings);
  settingsBackdrop.addEventListener('click', closeSettings);
  discardSettingsBtn.addEventListener('click', closeSettings);
  saveSettingsBtn.addEventListener('click', saveDraftSettings);

  activePathsRow.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-settings]')) openSettings();
  });

  globalViewSeg.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.globalViewOverride = btn.dataset.view;
    state.cardViewOverrides.clear();
    if (state.snapshot) {
      renderHeader(state.snapshot);
      renderSteps(state.snapshot);
    }
  });

  convSelect.addEventListener('change', () => {
    state.pinnedConvId = convSelect.value || '';
    state.cardViewOverrides.clear();
    state.collapsedOverrides.clear();
    state.activeKbStepIdx = null;
    state.userScrolledUp = false;
    state.unseenNewSteps = 0;
    state.lastStepCount = 0;
    state.lastRenderedKey = '';
    updateJumpPill();
    pollOnce();
  });

  searchInput.addEventListener('input', () => {
    state.searchQuery = searchInput.value;
    updateToolsDrawerUI();
    if (state.snapshot) renderSteps(state.snapshot);
  });

  filterBar?.addEventListener('click', (e) => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;
    state.filterMode = pill.dataset.filter || 'all';
    state.lastRenderedKey = '';
    updateToolsDrawerUI();
    if (state.snapshot) renderSteps(state.snapshot);
  });

  foldAllBtn?.addEventListener('click', () => {
    state.allFolded = !state.allFolded;
    state.collapsedOverrides.clear();
    updateFoldAllButton();
    state.lastRenderedKey = '';
    if (state.snapshot) renderSteps(state.snapshot);
  });

  shortcutsHelpBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    shortcutsPopover?.classList.toggle('hidden');
  });

  document.addEventListener('click', (e) => {
    if (shortcutsPopover && !shortcutsPopover.classList.contains('hidden')) {
      if (!e.target.closest('.shortcuts-anchor')) shortcutsPopover.classList.add('hidden');
    }
    if (!e.target.closest('.card-more-wrap')) {
      for (const m of stepsList.querySelectorAll('.card-more-menu:not(.hidden)')) {
        m.classList.add('hidden');
      }
    }
  });

  feedContainer.addEventListener('scroll', () => {
    const near = isNearBottom();
    state.userScrolledUp = !near;
    if (near && state.unseenNewSteps > 0) state.unseenNewSteps = 0;
    updateJumpPill();
  }, { passive: true });

  jumpLatestPill?.addEventListener('click', () => {
    state.userScrolledUp = false;
    state.unseenNewSteps = 0;
    updateJumpPill();
    feedContainer.scrollTo({ top: feedContainer.scrollHeight, behavior: 'smooth' });
  });

  translateAllBtn.addEventListener('click', async () => {
    const convId = state.pinnedConvId || state.snapshot?.conversationId || getHostConvId();
    try {
      const res = await apiPost('/api/translate', {
        conversationId: convId,
        pinned: Boolean(state.pinnedConvId),
        all: true,
        force: false,
      });
      showToast(res.queued > 0 ? t('toast.queued', { count: res.queued }) : t('toast.allDone'));
      pollOnce();
    } catch (err) {
      showToast(t('toast.triggerFailed', { error: err.message }));
    }
  });

  async function clearCurrentCanvasHistory() {
    const convId = state.pinnedConvId || state.snapshot?.conversationId || getHostConvId();
    try {
      const res = await apiPost('/api/history/clear', {
        scope: 'current',
        conversationId: convId,
        pinned: Boolean(state.pinnedConvId),
      });
      if (!res.ok) throw new Error(res.error || 'Failed');
      state.lastRenderedKey = '';
      state.lastStepCount = 0;
      showToast(t('toast.historyClearedCurrent', { count: res.hiddenCount || 0 }), 3000);
      await pollOnce();
      if (state.drawerOpen) renderSettingsDrawer();
    } catch (err) {
      showToast(t('toast.historyClearFailed', { error: err.message }));
    }
  }

  async function restoreCanvasHistory() {
    const convId = state.pinnedConvId || state.snapshot?.conversationId || getHostConvId();
    try {
      const res = await apiPost('/api/history/restore', {
        conversationId: convId,
        pinned: Boolean(state.pinnedConvId),
      });
      if (!res.ok) throw new Error(res.error || 'Failed');
      state.lastRenderedKey = '';
      showToast(t('toast.historyRestored'));
      await pollOnce();
      if (state.drawerOpen) renderSettingsDrawer();
    } catch (err) {
      showToast(t('toast.historyClearFailed', { error: err.message }));
    }
  }

  async function clearAllHistoryAndCache() {
    const convId = state.pinnedConvId || state.snapshot?.conversationId || getHostConvId();
    try {
      const res = await apiPost('/api/history/clear', {
        scope: 'all',
        conversationId: convId,
        pinned: Boolean(state.pinnedConvId),
        clearCache: true,
        clearExports: true,
      });
      if (!res.ok) throw new Error(res.error || 'Failed');
      state.lastRenderedKey = '';
      state.lastStepCount = 0;
      showToast(t('toast.historyClearedAll', {
        convs: res.clearedActiveConvs || 0,
        exports: res.removedExports || 0,
        cache: res.clearedCache || 0,
      }), 3400);
      await pollOnce();
      if (state.drawerOpen) renderSettingsDrawer();
    } catch (err) {
      showToast(t('toast.historyClearFailed', { error: err.message }));
    }
  }

  clearHistoryBtn?.addEventListener('click', () => clearCurrentCanvasHistory());

  exportNowBtn.addEventListener('click', async () => {
    const convId = state.pinnedConvId || state.snapshot?.conversationId || getHostConvId();
    try {
      const res = await apiPost('/api/export', { conversationId: convId, pinned: Boolean(state.pinnedConvId) });
      if (res.ok) showToast(t('toast.exported', { count: res.count, path: res.path }), 3200);
      else showToast(res.error || t('toast.exportFailed', { error: '' }));
    } catch (err) {
      showToast(t('toast.exportFailed', { error: err.message }));
    }
  });

  function buildCopyTextForStep(st, cardView) {
    if (!st) return '';
    if (cardView === 'original') return st.original || '';
    if (st.secondary && cardView !== 'original') {
      const pLabel = getLocalizedProviderLabel(st.primary?.provider, st.primary?.providerLabel) || t('card.primarySource');
      const sLabel = getLocalizedProviderLabel(st.secondary?.provider, st.secondary?.providerLabel) || t('card.secondarySource');
      return `[${pLabel}]\n${st.primary?.text || st.original || ''}\n\n[${sLabel}]\n${st.secondary?.text || ''}`.trim();
    }
    if (cardView === 'bilingual') {
      const segs = Array.isArray(st.primary?.segments) && st.primary.segments.length > 0
        ? st.primary.segments
        : [{ original: st.original || '', translated: st.primary?.text || '' }];
      return segs
        .map((seg) => `${seg.translated || ''}\n> ${(seg.original || '').replace(/\n/g, '\n> ')}`)
        .join('\n\n')
        .trim();
    }
    return st.primary?.text || st.original || '';
  }

  stepsList.addEventListener('click', async (e) => {
    const enableBtn = e.target.closest('[data-action="enable-sidebar"]');
    if (enableBtn) {
      await apiPost('/api/settings', { paths: { sidebar: { enabled: true } } });
      showToast(t('toast.sidebarEnabled'));
      pollOnce();
      return;
    }

    const restoreBtn = e.target.closest('[data-action="restore-history"]');
    if (restoreBtn) {
      await restoreCanvasHistory();
      return;
    }

    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const stepIdx = Number(btn.dataset.step);
    const convId = state.pinnedConvId || state.snapshot?.conversationId || getHostConvId();

    if (act === 'more-toggle') {
      e.stopPropagation();
      const wrap = btn.closest('.card-more-wrap');
      const menu = wrap?.querySelector('.card-more-menu');
      const isHidden = menu?.classList.contains('hidden');
      for (const m of stepsList.querySelectorAll('.card-more-menu:not(.hidden)')) m.classList.add('hidden');
      if (menu && isHidden) menu.classList.remove('hidden');
      btn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      return;
    }

    // Close any open overflow menu on item click
    const parentMenu = btn.closest('.card-more-menu');
    if (parentMenu) parentMenu.classList.add('hidden');

    if (act === 'star') {
      toggleStar(stepIdx);
      return;
    }
    if (act === 'collapse') {
      const currentlyCollapsed = btn.dataset.collapsed === '1';
      state.collapsedOverrides.set(stepIdx, !currentlyCollapsed);
      if (state.snapshot) renderSteps(state.snapshot);
      return;
    }
    if (act === 'expand-full') {
      state.collapsedOverrides.set(stepIdx, false);
      if (state.snapshot) renderSteps(state.snapshot);
      return;
    }
    if (act === 'cycle-view') {
      state.cardViewOverrides.set(stepIdx, btn.dataset.next);
      if (state.snapshot) renderSteps(state.snapshot);
      return;
    }
    if (act === 'copy') {
      const st = state.snapshot?.steps?.find((x) => x.stepIdx === stepIdx);
      const effectiveGlobal = state.globalViewOverride || state.snapshot?.settings?.paths?.sidebar?.viewMode || 'translated';
      const cardView = state.cardViewOverrides.get(stepIdx) || effectiveGlobal;
      const txt = buildCopyTextForStep(st, cardView);
      try {
        await navigator.clipboard.writeText(txt);
        if (btn.classList.contains('card-btn')) {
          const origLabel = btn.textContent;
          btn.textContent = `✓ ${t('card.act.copied')}`;
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = origLabel;
            btn.classList.remove('copied');
          }, 1400);
        }
        showToast(t('toast.copied', { step: stepIdx }));
      } catch {
        showToast(t('toast.copyFailed'));
      }
      return;
    }
    if (act === 'translate' || act === 'retry' || act === 'retranslate') {
      try {
        await apiPost('/api/translate', {
          conversationId: convId,
          pinned: Boolean(state.pinnedConvId),
          stepIdx,
          bypassCache: act === 'retranslate',
          force: true,
        });
        showToast(
          act === 'retranslate'
            ? t('toast.retranslating', { step: stepIdx })
            : t('toast.translating', { step: stepIdx }),
        );
        pollOnce();
      } catch (err) {
        showToast(t('toast.reqFailed', { error: err.message }));
      }
    }
  });

  // ---------- Keyboard Shortcuts (incl. Ctrl+K / Cmd+K & z Zen Mode) ----------
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.cmdPaletteOpen) closeCommandPalette();
      else openCommandPalette();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const tag = (document.activeElement?.tagName || '').toUpperCase();
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable;

    if (e.key === 'Escape') {
      if (state.cmdPaletteOpen) { closeCommandPalette(); return; }
      if (state.drawerOpen) { closeSettings(); return; }
      if (shortcutsPopover && !shortcutsPopover.classList.contains('hidden')) {
        shortcutsPopover.classList.add('hidden');
        return;
      }
      if (searchInput && searchInput.value) {
        searchInput.value = '';
        state.searchQuery = '';
        updateToolsDrawerUI();
        if (state.snapshot) renderSteps(state.snapshot);
        searchInput.blur();
        return;
      }
      if (state.zenMode) { setZenMode(false); return; }
      if (document.activeElement && document.activeElement !== document.body) {
        document.activeElement.blur();
      }
      return;
    }

    if (isTyping || state.drawerOpen || state.cmdPaletteOpen) return;

    if (e.key === '/') {
      e.preventDefault();
      if (state.zenMode) setZenMode(false, false);
      setToolsDrawerOpen(true);
      setTimeout(() => {
        searchInput?.focus();
        searchInput?.select();
      }, 40);
      return;
    }

    if (e.key === 'z' || e.key === 'Z') {
      e.preventDefault();
      setZenMode(!state.zenMode);
      return;
    }

    if (e.key === '?') {
      e.preventDefault();
      if (!state.toolsDrawerOpen) setToolsDrawerOpen(true);
      shortcutsPopover?.classList.toggle('hidden');
      return;
    }

    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const viewMap = { 1: 'translated', 2: 'bilingual', 3: 'original' };
      state.globalViewOverride = viewMap[e.key];
      state.cardViewOverrides.clear();
      if (state.snapshot) {
        renderHeader(state.snapshot);
        renderSteps(state.snapshot);
      }
      return;
    }

    if (e.key === 'j' || e.key === 'k') {
      const cards = [...stepsList.querySelectorAll('.step-card')];
      if (cards.length === 0) return;
      e.preventDefault();
      const stepIds = cards.map((c) => Number(c.dataset.step));
      let curIdx = stepIds.indexOf(state.activeKbStepIdx);
      if (e.key === 'j') {
        curIdx = curIdx < 0 ? 0 : Math.min(cards.length - 1, curIdx + 1);
      } else {
        curIdx = curIdx < 0 ? cards.length - 1 : Math.max(0, curIdx - 1);
      }
      state.activeKbStepIdx = stepIds[curIdx];
      for (const c of cards) {
        c.classList.toggle('kb-active', Number(c.dataset.step) === state.activeKbStepIdx);
      }
      cards[curIdx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  // ---------- Settings Drawer Input/Change/Click Wiring ----------
  settingsBody.addEventListener('input', (e) => {
    if (!state.draft) return;
    const tEl = e.target;
    if (tEl.id === 'dsApiKeyInput') {
      state.pendingApiKeys.deepseek = tEl.value;
      state.pendingApiKeys.clearDeepseek = false;
      markDirty(true);
      return;
    }
    if (tEl.id === 'oaApiKeyInput') {
      state.pendingApiKeys.openaiCompat = tEl.value;
      state.pendingApiKeys.clearOpenaiCompat = false;
      markDirty(true);
      return;
    }
    if (tEl.id === 'customTargetLangInput') {
      state.draft.targetLanguage = tEl.value.trim() || 'zh-Hans';
      markDirty(true);
      return;
    }
    if (tEl.id === 'customSourceLangInput') {
      state.draft.sourceLanguage = tEl.value.trim() || 'auto';
      markDirty(true);
      return;
    }
    if (tEl.dataset.bindNum) {
      setByPath(state.draft, tEl.dataset.bindNum, Number(tEl.value));
      markDirty(true);
      return;
    }
    if (tEl.dataset.bind && tEl.type !== 'checkbox' && tEl.tagName !== 'SELECT') {
      setByPath(state.draft, tEl.dataset.bind, tEl.value);
      markDirty(true);
    }
  });

  settingsBody.addEventListener('change', (e) => {
    if (!state.draft) return;
    const tEl = e.target;

    if (tEl.dataset.customSelect === 'targetLanguage') {
      const row = document.getElementById('customTargetLangRow');
      const inp = document.getElementById('customTargetLangInput');
      if (tEl.value === '__custom__') {
        row?.classList.remove('hidden');
        inp?.focus();
      } else {
        row?.classList.add('hidden');
        state.draft.targetLanguage = tEl.value;
        if (inp) inp.value = tEl.value;
        markDirty(true);
        if (!state.draft.uiLanguage || state.draft.uiLanguage === 'auto') {
          applyLocale('auto', tEl.value);
          renderSettingsDrawer();
        }
      }
      return;
    }

    if (tEl.dataset.customSelect === 'sourceLanguage') {
      const row = document.getElementById('customSourceLangRow');
      const inp = document.getElementById('customSourceLangInput');
      if (tEl.value === '__custom__') {
        row?.classList.remove('hidden');
        inp?.focus();
      } else {
        row?.classList.add('hidden');
        state.draft.sourceLanguage = tEl.value;
        if (inp) inp.value = tEl.value;
        markDirty(true);
      }
      return;
    }

    if (!tEl.dataset.bind) return;
    const val = tEl.type === 'checkbox' ? tEl.checked : tEl.value;
    setByPath(state.draft, tEl.dataset.bind, val);
    markDirty(true);

    if (tEl.dataset.bind === 'paths.sidebar.theme') applyTheme(val);
    if (tEl.dataset.bind === 'paths.sidebar.fontScale') applyFontScale(val);
    if (tEl.dataset.bind === 'uiLanguage') {
      applyLocale(val, state.draft.targetLanguage || state.targetLangPref);
      renderSettingsDrawer();
      return;
    }

    if (tEl.dataset.bind.endsWith('.enabled') || tEl.dataset.bind === 'provider.mode') {
      renderSettingsDrawer();
    }
  });

  settingsBody.addEventListener('click', async (e) => {
    const moveBtn = e.target.closest('[data-fb-move]');
    if (moveBtn && state.draft) {
      const idx = Number(moveBtn.dataset.idx);
      const dir = moveBtn.dataset.fbMove === 'up' ? -1 : 1;
      const arr = [...(state.draft.provider.fallbackOrder || [])];
      const target = idx + dir;
      if (target >= 0 && target < arr.length) {
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        state.draft.provider.fallbackOrder = arr;
        markDirty(true);
        renderSettingsDrawer();
      }
      return;
    }

    const testBtn = e.target.closest('[data-test-provider]');
    if (testBtn) {
      const pid = testBtn.dataset.testProvider;
      if (state.dirty) await saveDraftSettings();
      try {
        await apiPost('/api/test-provider', { provider: pid });
        showToast(t('toast.testing', { provider: getLocalizedProviderLabel(pid, pid === 'openai-compat' ? state.draft?.provider?.openaiCompat?.label : '') }));
        await pollOnce();
        renderSettingsDrawer();
      } catch (err) {
        showToast(t('toast.testStartFailed', { error: err.message }));
      }
      return;
    }

    const clearKeyBtn = e.target.closest('[data-clear-key]');
    if (clearKeyBtn) {
      const which = clearKeyBtn.dataset.clearKey;
      if (which === 'deepseek') {
        state.pendingApiKeys.deepseek = '';
        state.pendingApiKeys.clearDeepseek = true;
      } else {
        state.pendingApiKeys.openaiCompat = '';
        state.pendingApiKeys.clearOpenaiCompat = true;
      }
      markDirty(true);
      showToast(t('toast.keyMarkedClear'));
      return;
    }

    if (e.target.closest('[data-reset-prompt]')) {
      if (state.draft && state.defaultPrompt) {
        state.draft.provider.customPrompt = state.defaultPrompt;
        markDirty(true);
        renderSettingsDrawer();
      }
      return;
    }

    const clearHistBtn = e.target.closest('[data-clear-history]');
    if (clearHistBtn) {
      const scope = clearHistBtn.dataset.clearHistory === 'all' ? 'all' : 'current';
      if (scope === 'all') await clearAllHistoryAndCache();
      else await clearCurrentCanvasHistory();
      return;
    }

    if (e.target.closest('[data-restore-history]')) {
      await restoreCanvasHistory();
      return;
    }

    if (e.target.closest('[data-clear-cache]')) {
      const res = await apiPost('/api/cache/clear', {});
      showToast(t('toast.cacheCleared', { count: res.removed || 0 }));
      await pollOnce();
      if (state.drawerOpen) renderSettingsDrawer();
      return;
    }

    if (e.target.closest('[data-reset-all]')) {
      const res = await apiPost('/api/settings/reset', {});
      if (res.ok) {
        state.draft = structuredClone(res.settings);
        state.pendingApiKeys = { deepseek: '', openaiCompat: '', clearDeepseek: false, clearOpenaiCompat: false };
        state.globalViewOverride = null;
        state.lastRenderedKey = '';
        markDirty(false);
        applyLocale(res.settings.uiLanguage || 'auto', res.settings.targetLanguage || 'zh-Hans');
        applyTheme(res.settings.paths?.sidebar?.theme || 'sepia');
        applyFontScale(res.settings.paths?.sidebar?.fontScale || 'comfortable');
        showToast(t('toast.resetDone'));
        await pollOnce();
        renderSettingsDrawer();
      }
    }
  });

  // ---------- Polling Loop ----------
  let pollTimer = null;
  let polling = false;

  async function pollOnce() {
    if (polling) return;
    polling = true;
    try {
      const params = new URLSearchParams();
      const targetConv = state.pinnedConvId || getHostConvId();
      if (targetConv) params.set('conversationId', targetConv);
      if (state.pinnedConvId) params.set('pinned', '1');
      const snap = await apiGet(`/api/state?${params.toString()}`);
      const prevTestStatus = state.snapshot?.testJob?.status;
      state.snapshot = snap;
      renderHeader(snap);
      renderSteps(snap);
      if (state.drawerOpen && snap.testJob && snap.testJob.status !== prevTestStatus) {
        if (!state.dirty) state.draft = structuredClone(snap.settings);
        renderSettingsDrawer();
      }
    } catch {
      // transient network / sidecar reload
    } finally {
      polling = false;
    }
  }

  function scheduleNextPoll() {
    clearTimeout(pollTimer);
    const hidden = document.visibilityState === 'hidden';
    const busy =
      (state.snapshot?.queueStats?.active || 0) > 0 ||
      (state.snapshot?.queueStats?.queued || 0) > 0 ||
      state.snapshot?.agentStatus === 'running' ||
      state.snapshot?.testJob?.status === 'running';
    const delay = hidden ? POLL_HIDDEN_MS : (busy ? POLL_FAST_MS : POLL_IDLE_MS);
    pollTimer = setTimeout(async () => {
      await pollOnce();
      scheduleNextPoll();
    }, delay);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      pollOnce().then(scheduleNextPoll);
    }
  });

  applyStaticTranslations();
  updateToolsDrawerUI();
  pollOnce().then(scheduleNextPoll);
})();
