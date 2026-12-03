// ==UserScript==
// @name Google AI Studio 增强&美化 (Markdown优化/对话目录/侧边栏重排)
// @namespace github.com/Duoduo23333333
// @version 1.2.1
// @description 1. 明确区分User/Model背景；2. 对话内目录，快速跳转到前某句，支持快捷删除该节点及之后所有回复；3. Markdown 全面优化（解决了原版排版/可读性差的问题：间距、字重、颜色调整；代码块内应用编程字体）；4. 右侧边栏重构，常用功能卡片化并置顶；5. 适配输入框与设置面板，节省页面空间；6. 自动跳过 Google 重定向声明页。
// @author Duoduo23333333
// @homepageURL https://github.com/zz-angyang/Google-AI-Studio-Enhanced
// @supportURL https://github.com/zz-angyang/Google-AI-Studio-Enhanced/issues
// @license MIT
// @grant GM_addStyle
// @run-at document-start
// @match https://aistudio.google.com/prompts*
// @match https://aistudio.google.com/app/prompts*
// @match https://www.google.com/url*
// @match https://google.com/url*
// @downloadURL https://raw.githubusercontent.com/zz-angyang/Google-AI-Studio-Enhanced/main/google-ai-studio-enhanced.user.js
// @updateURL https://raw.githubusercontent.com/zz-angyang/Google-AI-Studio-Enhanced/main/google-ai-studio-enhanced.user.js
// ==/UserScript==

(function() {
    // =========================================================================
    // 模块零：自动跳过 Google 重定向声明页 (google.com/url)
    // =========================================================================
    function extractGoogleRedirectUrl(rawHref) {
        try {
            const parsed = new URL(rawHref, location.href);
            if (!/^(www\.)?google\.com$/i.test(parsed.hostname) || parsed.pathname !== "/url") {
                return null;
            }
            const target = parsed.searchParams.get("q") || parsed.searchParams.get("url");
            return target && /^https?:\/\//i.test(target) ? target : null;
        } catch {
            return null;
        }
    }

    if (/^(www\.)?google\.com$/i.test(location.hostname) && location.pathname === "/url") {
        const target = extractGoogleRedirectUrl(location.href);
        if (target) {
            location.replace(target);
        }
        return;
    }

let css = `


    /* ==========================================================================
       0. 核心变量定义: Markdown、UI 颜色等
       ========================================================================== */
    
    /* 默认情况 & 深色模式 */
    body, 
    body.dark-theme {
        /* Markdown 颜色 */
        --my-text-main: #d1d1d1;           /* 正文 颜色浅一些 */
        --my-text-bold: #ffffffe0;         /* 加粗正文 颜色深一些 */
        --my-hr-center: #444444;           /* 分割线中间色 */
        --my-hr-side:   #ffffff08;         /* 分割线边缘色 */
        --my-code-bg:   #333333;           /* 代码块背景 */
        --my-code-text: #e6e6e6;           /* 代码块文字 */
        
        /* 对话框与目录颜色 */
        --my-user-bg: #1E354D;
        --my-user-code-bg: #152638;
        --my-text-color: #FFFFFF;
        --my-unpressed-item-bg: #191919;
        --my-pressed-item-bg: #3879C7;
        --my-hover-item-bg: #274D78;
        --my-border-color: #ffffff30;
        --my-del-btn-color: #d0d8e4;
        --my-del-btn-hover-bg: #dc2626;
        --my-del-btn-hover-color: #ffffff;
        --my-toast-bg: #1f2937;
        --my-toast-border: #374151;

        /* 右侧边栏卡片颜色 */
        --my-card-bg: #222222;
        --my-side-border-color: #262626; 
    }

    /* 浅色模式 */
    body.light-theme {
        /* Markdown 颜色 */
        --my-text-main: #373737;         /* 正文 颜色浅一些 */
        --my-text-bold: #000000;        /* 加粗正文 颜色深一些 */
        --my-hr-center: #d0d0d0;        
        --my-hr-side:   #00000005;      
        --my-code-bg:   #f0f2f4;        
        --my-code-text: #1f1f1f;        

        /* 对话框与目录颜色 */
        --my-user-bg: #eaf3ff;
        --my-user-code-bg: #ddeaff;
        --my-text-color: #000;
        --my-unpressed-item-bg: #F3F3F3;
        --my-pressed-item-bg: #cde4ff;
        --my-hover-item-bg: #e0efff;
        --my-border-color: #0000001c;
        --my-del-btn-color: #4b5563;
        --my-del-btn-hover-bg: #dc2626;
        --my-del-btn-hover-color: #ffffff;
        --my-toast-bg: #ffffff;
        --my-toast-border: #d1d5db;

        /* 右侧边栏卡片颜色 */
        --my-card-bg: #F8F8F7;
        --my-side-border-color: #eeeeec;
    }


    /* ==========================================================================
       模块一：Markdown 正文优化
       ========================================================================== */

    /* 1. 正文基础 & 颜色分层 */
    ms-text-chunk, 
    .markdown-content {
        color: var(--my-text-main) !important;
    }

    /* 段落优化：只动行距和段距，不动字号 */
    ms-text-chunk p, 
    .markdown-content p {
        line-height: 1.65 !important;      /* 行距 */
        margin-bottom: 1.2em !important;   /* 段距 */
        color: var(--my-text-main) !important;
    }

    /* 2. 视觉层级：加粗强化 */
    /* 解决字体加粗可能不明显的问题：通过拉大亮度对比度来区分 */
    ms-text-chunk strong,
    ms-text-chunk b,
    .markdown-content strong,
    .markdown-content b {
        color: var(--my-text-bold) !important; 
        font-weight: 700 !important;        /* 确保最大字重 */
    }

    /* 3. 把刺眼的纯白分割线换成渐变 */
    ms-text-chunk hr, 
    .markdown-content hr {
        height: 1px !important;
        background-image: linear-gradient(to right, var(--my-hr-side), var(--my-hr-center), transparent) !important;
        background-color: transparent !important;
        border: none !important;
        margin: 32px 0 !important; /* 上下间距拉大，视觉上会协调很多 */
        opacity: 0.8;
    }

    /* 4. 有序列表嵌无序列表的时候 互相之间行距差别的微调 */
    ms-text-chunk ul, 
    ms-text-chunk ol {
        margin-bottom: 1em !important;
        margin-top: 1em !important;
        padding-left: 30px !important;
    }

    ms-text-chunk li,
    .markdown-content li {
        margin-bottom: 4px !important; /* 列表项之间保持紧凑 */
        line-height: 1.6 !important;
        color: var(--my-text-main) !important;
    }
	

    /* 修复列表内嵌套P标签导致的双倍间距 */
    /* 强行将列表内的段落设为行内元素，消除块级margin */
    ms-text-chunk li p {
        display: inline !important; 
        margin: 0 !important;
    }

    /* 5. 代码块 */
	/*字体选用主流编程字体*/
    code, pre {
        font-family: 
            'Fira Code', 
            'JetBrains Mono', 
            'Source Code Pro', 
            'Hack',
            'ui-monospace', 
            'SFMono-Regular',
            'Menlo',
            'Monaco',
            'Consolas',
            'Liberation Mono',
            'Courier New',
            monospace !important;
        font-size: 0.95em !important; /* 编程字体通常略显大，稍微收小 */
    }

    /* 行内代码样式，微调 */
    ms-text-chunk :not(pre) > code {
        background-color: var(--my-code-bg) !important;
        color: var(--my-code-text) !important;
        padding: 2px 5px !important;
        border-radius: 4px !important;
    }


    /* ==========================================================================
       模块二：对话区布局调整，给 user / modal 对话样式做出明显区分
       ========================================================================== */

    /* 取消新版用户消息吸顶（position: sticky），避免上一条消息始终置顶 */
    ms-chat-turn,
    .chat-turn-container,
    .chat-turn-container.user,
    .chat-turn-container.user .user-prompt-container,
    .chat-turn-container.user .turn-content {
        position: relative !important;
        top: auto !important;
    }

    /* 移除目录跳转时的平滑滚动动效 */
    ms-autoscroll-container,
    .chat-view-container,
    ms-chat-session,
    ms-scroll-rail {
        scroll-behavior: auto !important;
    }

    /* 给user内容指定颜色，便于区分（消除新版内层深灰气泡造成的双层嵌套） */
    .chat-turn-container.user {
        background-color: var(--my-user-bg) !important;
        border-radius: 12px !important;
    }
    .chat-turn-container.user .user-prompt-container,
    .chat-turn-container.user .turn-content,
    .chat-turn-container.user .turn-content > div,
    .chat-turn-container.user ms-prompt-chunk,
    .chat-turn-container.user ms-prompt-chunk > div,
    .chat-turn-container.user ms-text-chunk {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        border-color: transparent !important;
    }
    
    /* user里的代码块 也需要单独指定颜色 */
    .chat-turn-container.user mat-expansion-panel {
        background-color: var(--my-user-code-bg) !important;
    }
    .chat-turn-container.user mat-expansion-panel-header {
        background-color: var(--my-user-code-bg) !important;
    }

    /* 整个对话区偏左，给右侧目录留出空间 */
    .chat-view-container {
        padding-left: 0 !important;
        padding-right: 240px !important;
        overflow-y: hidden !important;
        overflow-x: hidden !important; /* 防止底部目录标签偶发撑出细小滚动条 */
    }
    /* 新版 ms-scroll-rail 位于 ms-chat-session 内部：外层不留白，仅在正文容器右侧预留目录列宽 */
    .chat-view-container:has(ms-scroll-rail) {
        padding-right: 0 !important;
    }
    ms-chat-session:has(ms-scroll-rail) ms-autoscroll-container {
        padding-right: 232px !important;
        box-sizing: border-box !important;
    }

    /* 整个右侧边栏变窄，少占点空间 */
    .settings-items-wrapper {
        width: 220px !important;
    }
    ms-right-side-panel:has(*),
    ms-run-settings {
        width: 220px !important;
    }


    /* 输入框宽度修复 */
    ms-prompt-input-wrapper > div {
        width: 100% !important;
        max-width: none !important;
    }
    ms-prompt-input-wrapper {
        border-top : 1px solid var(--color-v3-outline-var) !important;
    }

    ms-prompt-box ms-paid-api-key-button{
        display:none !important; /* 去掉输入框里的 API 钥匙图标 */
    }
    ms-prompt-box .prompt-box-container{
        flex-direction: column !important;
        width: 100% !important;
        min-width: 0 !important;
    }
    ms-prompt-box .textarea-row,
    ms-prompt-box .buttons-row,
    ms-prompt-box textarea,
    ms-prompt-box .text-wrapper{
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
    }
    ms-prompt-box .text-wrapper{
        flex: 1 1 auto !important;
        align-items: stretch !important;
    }
    ms-prompt-box .text-wrapper > * {
        width: 100% !important;
        min-width: 0 !important;
    }
    ms-prompt-box {
        max-width: 1790px !important;
        width: calc(100% - 48px) !important;
        margin-left: 16px !important;
        margin-right: 32px !important;
    }
    /* 对话框上面的渐变遮罩的z-index保证最大，让进度条尾端和目录按钮也都能被渐变覆盖 */
    ms-chat-bottom-overlay{
        z-index: 999999999 !important;
    }


    /* 右上角 Get code 和 reset 按钮位置复原 */
    ms-right-side-panel .overlay-header {
        justify-content: flex-end !important;
    }
    ms-right-side-panel .overlay-header > .right {
        width: 100% !important;
        justify-content: flex-end !important;
        margin-left: auto !important;
    }
    /* 把“Run settings”标题去掉 剩下的图标调整一下留白和对齐 */
    ms-right-side-panel .overlay-header > h2 {
        display: none !important;
    }
    ms-right-side-panel ms-get-code-button{
        margin-left: 0 !important;
        margin-right: auto !important;
    }





    /* ==========================================================================
       模块三：右侧边栏 功能重排 美化
       ========================================================================== */
    
    /* 1. 隐藏不常用模块 */
    ms-right-side-panel ms-paid-api-key,
    ms-right-side-panel ms-model-selector .subtitle,
    ms-right-side-panel mat-divider { 
        display: none !important;
    }

    /* 2. 字体微调*/
    ms-right-side-panel span, 
    ms-right-side-panel h3 {
        font-size: 13px !important;
        margin-bottom: 0px !important;
    }
    ms-system-instructions-panel .subtitle {
        font-size: 12px !important;
        line-height: 1.35 !important;
    }

    /* 3. 排序逻辑 */
    ms-right-side-panel .scrollable-area {
        display: flex !important;
        flex-direction: column !important;
        gap: 10px !important; 
    }
    ms-prompt-run-settings {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: wrap !important;
        column-gap: 8px !important;
        align-content: flex-start !important;
    }

    /* 常用设置置顶 */
    ms-prompt-run-settings > .selector-container.field-group { order: -9 !important; }
    .settings-item.settings-model-selector { order: -9 !important; }
    ms-system-instructions-panel           { order: -8 !important; }
    ms-prompt-run-settings > .field-group:has(ms-thinking-level-setting),
    ms-prompt-run-settings > .field-group:has(ms-thinking-budget-setting) { order: -8 !important; }
    ms-thinking-level-setting,
    ms-thinking-budget-setting             { order: -8 !important; }
    ms-prompt-run-settings > .field-group:has(ms-thinking-level-setting),
    ms-prompt-run-settings > .field-group:has(ms-thinking-budget-setting),
    ms-prompt-run-settings > .field-group:has([data-test-id="mediaResolution"]),
    ms-prompt-run-settings > .field-group:has([data-test-id="temperatureSliderContainer"]),
    ms-prompt-run-settings > .field-group:has([data-test-id="codeExecutionTooltip"]),
    ms-prompt-run-settings > .field-group:has([data-test-id="searchAsAToolTooltip"]),
    ms-prompt-run-settings > .field-group:has([data-test-id="browseAsAToolTooltip"]) {
        display: contents !important;
    }
    .settings-item[data-test-id="mediaResolution"] { order: -7 !important; }
    ms-prompt-run-settings > .field-group:has([data-test-id="temperatureSliderContainer"]) { order: -6 !important; }
    .settings-item-column[data-test-id="temperatureSliderContainer"] { order: -6 !important; }
    [data-test-id="searchAsAToolTooltip"] { order: -5 !important; }
    ms-browse-as-a-tool,
    [data-test-id="browseAsAToolTooltip"] { order: -4 !important; }
    [data-test-id="codeExecutionTooltip"] { order: -3 !important; }
    ms-prompt-run-settings > .field-group:has([data-test-id="searchAsAToolTooltip"]) .settings-group-header,
    ms-prompt-run-settings > .field-group:has([data-test-id="browseAsAToolTooltip"]) .settings-group-header,
    ms-prompt-run-settings > .field-group:has([data-test-id="codeExecutionTooltip"]) .settings-group-header { order: -2 !important; }

    /* 其他选项保持 AI Studio 原本顺序，不再整体沉底。 */

    /* 4. 卡片化样式 UI美化 */
    .settings-item-column[data-test-id="temperatureSliderContainer"],
    [data-test-id="codeExecutionTooltip"],
    [data-test-id="searchAsAToolTooltip"],
    [data-test-id="browseAsAToolTooltip"],
    ms-browse-as-a-tool .settings-item {
        background: var(--my-card-bg) !important;
        border: 1px solid var(--my-side-border-color) !important;
        border-radius: 8px !important;
        padding: 12px !important;
        margin-bottom: 8px !important;
        height: 64px !important;
        min-height: 64px !important;
        align-items: center !important;
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: 100% !important;
    }

    ms-prompt-run-settings > .selector-container.field-group,
    ms-system-instructions-panel,
    .settings-item-column[data-test-id="temperatureSliderContainer"],
    [data-test-id="searchAsAToolTooltip"],
    ms-browse-as-a-tool,
    [data-test-id="browseAsAToolTooltip"],
    [data-test-id="codeExecutionTooltip"],
    ms-prompt-run-settings .settings-group-header {
        flex: 0 0 100% !important;
        max-width: 100% !important;
    }

    /* 媒体分辨率展开后与 Thinking 并排 */
    ms-thinking-level-setting,
    ms-thinking-budget-setting {
        flex: 0 0 100% !important;
        width: 100% !important;
        min-width: 0 !important;
    }

    ms-prompt-run-settings:has([data-test-id="mediaResolution"]) ms-thinking-level-setting,
    ms-prompt-run-settings:has([data-test-id="mediaResolution"]) ms-thinking-budget-setting,
    .settings-item[data-test-id="mediaResolution"] {
        flex: 0 0 calc(50% - 4px) !important;
        width: calc(50% - 4px) !important;
        min-width: 0 !important;
    }

    ms-thinking-level-setting .settings-item,
    ms-thinking-budget-setting .settings-item {
        width: 100% !important;
        min-width: 0 !important;
    }

    ms-thinking-level-setting .mat-mdc-form-field,
    ms-thinking-budget-setting .mat-mdc-form-field,
    .settings-item[data-test-id="mediaResolution"] .mat-mdc-form-field {
        width: 100% !important;
        min-width: 0 !important;
    }
    ms-thinking-level-setting .mat-mdc-select-min-line,
    ms-thinking-budget-setting .mat-mdc-select-min-line,
    .settings-item[data-test-id="mediaResolution"] .mat-mdc-select-min-line {
        font-size: 12px !important;
    }

    /* 单独修改一下温度滑块的内边距 */
    .settings-item-column[data-test-id="temperatureSliderContainer"] {
        padding-top: 6px !important;
        padding-bottom: 6px !important;
        height: 72px !important;
        min-height: 72px !important;
        align-items: stretch !important;
        justify-content: flex-start !important;
        margin-top: 0 !important;
    }
    .settings-item-column[data-test-id="temperatureSliderContainer"] .item-input {
        padding-left: 3px !important;
    }
    .settings-item-column[data-test-id="temperatureSliderContainer"] .item-about {
        align-self: flex-start !important;
    }

    /* 5. 文本替换 */
    ms-browse-as-a-tool h3,
    [data-test-id="browseAsAToolTooltip"] h3 {
        font-size: 0 !important;        
        display: flex !important;       
        align-items: center !important; 
        min-height: 20px !important;    
        line-height: 0 !important;
    }
    ms-browse-as-a-tool h3::before,
    [data-test-id="browseAsAToolTooltip"] h3::before {
        content: "URL 浏览" !important;
        white-space: pre-wrap !important; 
        font-size: 13px !important;     
        line-height: 1.4 !important;
        text-align: left !important;
        display: block !important;
    }

    [data-test-id="searchAsAToolTooltip"] h3 {
        font-size: 0 !important;     
        display: flex !important;   
        flex-direction: column !important; 
        align-items: flex-start !important;
        justify-content: center !important;
        min-height: 30px !important;  
        line-height: 0 !important;
    }

    [data-test-id="searchAsAToolTooltip"] h3::before {
        content: "Google 搜索" !important;
        font-size: 13px !important;      
        line-height: 2.7 !important;
        color: inherit !important;  
        display: block !important;
    }

    ms-thinking-level-setting h3,
    ms-thinking-budget-setting h3,
    .settings-item[data-test-id="mediaResolution"] h3 {
        font-size: 0 !important;
        line-height: 0 !important;
    }
    ms-thinking-level-setting h3::before,
    ms-thinking-budget-setting h3::before {
        content: "Thinking" !important;
        font-size: 13px !important;
        line-height: 1.4 !important;
    }
    .settings-item[data-test-id="mediaResolution"] h3::before {
        content: "Media" !important;
        font-size: 13px !important;
        line-height: 1.4 !important;
    }

    [data-test-id="searchAsAToolTooltip"]:has(:is(.mdc-switch--checked, [aria-checked="true"])) h3::before {
        content: "" !important;
        display: none !important;
    }
    [data-test-id="searchAsAToolTooltip"]:has(:is(.mdc-switch--checked, [aria-checked="true"])) h3 {
        min-height: 0 !important;
    }
    [data-test-id="searchAsAToolTooltip"]:has(:is(.mdc-switch--checked, [aria-checked="true"])) .search-source {
        font-size: 0 !important;
        display: flex !important;
        align-items: center !important;
        gap: 5px !important;
    }
    [data-test-id="searchAsAToolTooltip"]:has(:is(.mdc-switch--checked, [aria-checked="true"])) .search-source::before {
        content: "Search:" !important;
        font-size: 12px !important;
        line-height: 1.4 !important;
    }
    [data-test-id="searchAsAToolTooltip"]:has(:is(.mdc-switch--checked, [aria-checked="true"])) .search-source .ms-custom-icon {
        font-size: 13px !important;
    }


    /* ==========================================================================
       模块四：右侧可跳转目录
       ========================================================================== */

    /* 1. 把容器变宽，以便显示文本 */
    ms-prompt-scrollbar {
        overflow: visible !important;
        contain: none !important;
        clip: auto !important;
        
        width: 400px !important; 
        
        margin-left: -350px !important; 
        padding-left: 372px !important; 
        box-sizing: border-box !important;
        
        pointer-events: none !important;
        background: transparent !important;
        box-shadow: none !important;

        /* 确保层级最高 */
        z-index: 9999 !important;
    }
    /* 2. 保持轨道及子项可向外显示 */
    .scrollbar-track {
        overflow: visible !important;
        width: 100% !important;
        pointer-events: none !important;
    }

	
    .prompt-scrollbar-item {
        overflow: visible !important;
        pointer-events: none !important;
        position: absolute !important; 
        right: 0 !important; 
        width: 100% !important;
    }
	

    .prompt-scrollbar-item button,
    ms-prompt-scrollbar button[id^="scrollbar-item-"] {
        pointer-events: auto !important;
        cursor: pointer !important;
        
        position: absolute !important;
        right: 0px !important;
        top: 0 !important;
        
        z-index: 10000 !important;
    }

    /*  ==========================================================================
			5. 显示文字：基于 aria-label 实现纯 CSS 目录
       ========================================================================== */

    .prompt-scrollbar-item button[aria-label]::after,
    ms-prompt-scrollbar .prompt-scrollbar-item[aria-label]::after,
    ms-prompt-scrollbar button[id^="scrollbar-item-"][aria-label]::after {
        content: attr(aria-label);
        position: absolute;
        right: -190px;
        top: 50%;
        transform: translateY(-50%);
        box-sizing: border-box;
        width: 185px;
        background-color: var(--my-unpressed-item-bg);
        color: var(--my-text-color);
        padding: 8px 28px 8px 10px;
        border-radius: 6px;
        font-size: 12px;
        line-height: 1.4;
        text-align: left;
        white-space: normal;
        border: 1px solid var(--my-border-color);

        pointer-events: auto !important;
        cursor: pointer !important;
        
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        z-index: 999990 !important;
    }

    /* 悬停高亮优化 */
    .prompt-scrollbar-item button:hover::after,
    ms-prompt-scrollbar button[id^="scrollbar-item-"]:hover::after {
        background-color: var(--my-hover-item-bg);
        z-index: 999990 !important;
    }

    /* 6. 给当前所处位置的小框 用不同的颜色标出来 (判断标准为aria-pressed="true")  */

    .prompt-scrollbar-item button[aria-pressed="true"]::after,
    ms-prompt-scrollbar button[id^="scrollbar-item-"]:is([aria-pressed="true"], [aria-current="true"], [aria-selected="true"])::after {
        background-color: var(--my-pressed-item-bg) !important; 
        border: 0px !important;
        z-index: 999991 !important;
    }

    /* 目录滚动条 */
    ms-items-scrollbar,
    ms-items-scrollbar .items-scrollbar,
    ms-items-scrollbar .items-scrollbar-track,
    ms-items-scrollbar .items-scrollbar-container {
        overflow: visible !important;
        contain: none !important;
        clip: auto !important;
    }
    ms-items-scrollbar {
        pointer-events: none !important;
        z-index: 9999 !important;
    }
    ms-items-scrollbar button[id^="scrollbar-item-"] {
        pointer-events: auto !important;
        cursor: pointer !important;
        overflow: visible !important;
        position: relative !important;
        z-index: 10000 !important;
    }
    ms-items-scrollbar button[id^="scrollbar-item-"][aria-label]::after {
        content: attr(aria-label);
        position: absolute;
        left: 34px;
        top: 50%;
        transform: translateY(-50%);
        box-sizing: border-box;
        width: 185px;
        background-color: var(--my-unpressed-item-bg);
        color: var(--my-text-color);
        padding: 8px 28px 8px 10px;
        border-radius: 6px;
        font-size: 12px;
        line-height: 1.4;
        text-align: left;
        white-space: normal;
        border: 1px solid var(--my-border-color);
        pointer-events: auto !important;
        cursor: pointer !important;
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        z-index: 999990 !important;
    }
    ms-items-scrollbar button[id^="scrollbar-item-"]:hover::after {
        background-color: var(--my-hover-item-bg);
        z-index: 999990 !important;
    }
    ms-items-scrollbar button[id^="scrollbar-item-"]:is([aria-pressed="true"], [aria-current="true"], [aria-selected="true"])::after {
        background-color: var(--my-pressed-item-bg) !important;
        border: 0px !important;
        z-index: 999991 !important;
    }

    /* 新版 Google AI Studio 目录组件：ms-scroll-rail */
    ms-scroll-rail {
        position: absolute !important;
        inset-inline-start: auto !important;
        inset-inline-end: 10px !important;
        left: auto !important;
        right: 10px !important;
        top: 12px !important;
        bottom: 12px !important;
        width: 216px !important;
        opacity: 1 !important;
        display: flex !important;
        flex-direction: column !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        pointer-events: auto !important;
        background: transparent !important;
        z-index: 9999 !important;
        box-sizing: border-box !important;
        padding: 4px 2px !important;
        scrollbar-width: thin;
        scrollbar-color: var(--my-border-color) transparent;
    }
    ms-scroll-rail::-webkit-scrollbar {
        width: 4px;
    }
    ms-scroll-rail::-webkit-scrollbar-thumb {
        background-color: var(--my-border-color);
        border-radius: 4px;
    }
    ms-scroll-rail .track {
        position: static !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
        width: 100% !important;
        height: auto !important;
        transform: none !important;
        overflow: visible !important;
    }
    ms-scroll-rail button.marker {
        position: relative !important;
        top: auto !important;
        left: auto !important;
        right: auto !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
        background: transparent !important;
        transform: none !important;
        opacity: 1 !important;
        pointer-events: auto !important;
        cursor: pointer !important;
        display: block !important;
    }
    ms-scroll-rail button.marker::before {
        display: none !important;
    }
    ms-scroll-rail button.marker[aria-label]::after {
        content: attr(aria-label);
        display: -webkit-box !important;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        box-sizing: border-box;
        width: 100%;
        background-color: var(--my-unpressed-item-bg);
        color: var(--my-text-color);
        padding: 7px 28px 7px 10px;
        border-radius: 6px;
        font-size: 12px;
        line-height: 1.4;
        text-align: left;
        white-space: normal;
        word-break: break-word;
        border: 1px solid var(--my-border-color);
        visibility: visible !important;
        opacity: 1 !important;
        transition: none !important;
    }
    ms-scroll-rail button.marker[data-bais-label]::after {
        content: attr(data-bais-label);
    }
    ms-scroll-rail button.marker:hover::after {
        background-color: var(--my-hover-item-bg);
    }
    ms-scroll-rail button.marker:is(.is-current, [aria-current]:not([aria-current="false"]), [aria-pressed="true"], [aria-selected="true"])::after {
        background-color: var(--my-pressed-item-bg) !important;
        border-color: transparent !important;
    }
    @media (max-width: 900px) {
        ms-chat-session:has(ms-scroll-rail) ms-autoscroll-container {
            padding-right: 180px !important;
        }
        ms-scroll-rail {
            width: 168px !important;
        }
    }
    @media (max-width: 640px) {
        ms-chat-session:has(ms-scroll-rail) ms-autoscroll-container {
            padding-right: 0 !important;
        }
        ms-scroll-rail {
            display: none !important;
        }
    }

    /* 目录快捷删除按钮 & 进度提示 */
    #bais-toc-del-btn {
        position: fixed;
        display: none;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        padding: 0;
        border: none;
        border-radius: 5px;
        background: transparent;
        color: var(--my-del-btn-color);
        cursor: pointer;
        z-index: 1000001;
        transition: background-color 0.15s ease, color 0.15s ease;
    }
    #bais-toc-del-btn:hover {
        background-color: var(--my-del-btn-hover-bg);
        color: var(--my-del-btn-hover-color);
    }
    #bais-toc-del-btn svg {
        width: 14px;
        height: 14px;
        pointer-events: none;
    }

    #bais-delete-toast {
        position: fixed;
        right: 20px;
        bottom: 20px;
        display: none;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        border-radius: 8px;
        background-color: var(--my-toast-bg);
        color: var(--my-text-color);
        border: 1px solid var(--my-toast-border);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
        font-size: 13px;
        z-index: 1000002;
    }
    #bais-delete-toast .bais-toast-cancel {
        padding: 3px 8px;
        border-radius: 4px;
        border: 1px solid var(--my-border-color);
        background: transparent;
        color: inherit;
        font-size: 12px;
        cursor: pointer;
    }
    #bais-delete-toast .bais-toast-cancel:hover {
        background-color: var(--my-hover-item-bg);
    }
`;
if (typeof GM_addStyle !== "undefined") {
  GM_addStyle(css);
} else {
  const styleNode = document.createElement("style");
  styleNode.appendChild(document.createTextNode(css));
  (document.querySelector("head") || document.documentElement).appendChild(styleNode);
}

    // =========================================================================
    // 模块五：右侧原生目录悬浮快捷删除（删除指定节点及之后所有回复）
    // =========================================================================

    const TOC_BTN_SELECTOR =
        'ms-scroll-rail button.marker[aria-label], ' +
        'ms-items-scrollbar button[id^="scrollbar-item-"][aria-label], ' +
        'ms-prompt-scrollbar button[id^="scrollbar-item-"][aria-label], ' +
        '.prompt-scrollbar-item button[aria-label], ' +
        'ms-prompt-scrollbar .prompt-scrollbar-item[aria-label]';

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    let activeTocBtn = null;
    let hideTimer = null;
    let toastAutoHideTimer = null;
    let isDeleting = false;
    let cancelRequested = false;

    let delBtnEl = null;
    let toastEl = null;
    let toastMsgEl = null;
    let toastCancelBtn = null;

    function ensureOverlayUI() {
        if (!document.body) return false;

        if (!delBtnEl) {
            delBtnEl = document.createElement("button");
            delBtnEl.id = "bais-toc-del-btn";
            delBtnEl.type = "button";
            delBtnEl.title = "删除此节点及之后所有回复";
            delBtnEl.setAttribute("aria-label", "删除此节点及之后所有回复");
            delBtnEl.innerHTML =
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
                'stroke-linecap="round" stroke-linejoin="round">' +
                '<polyline points="3 6 5 6 21 6"></polyline>' +
                '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
                '<path d="M10 11v6"></path><path d="M14 11v6"></path>' +
                '<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>' +
                "</svg>";

            delBtnEl.addEventListener("mouseenter", () => {
                clearTimeout(hideTimer);
            });
            delBtnEl.addEventListener("mouseleave", () => {
                scheduleHideDeleteBtn();
            });
            delBtnEl.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (activeTocBtn) {
                    const targetBtn = activeTocBtn;
                    hideDeleteBtnNow();
                    deleteFromTocButton(targetBtn);
                }
            });
            document.body.appendChild(delBtnEl);
        }

        if (!toastEl) {
            toastEl = document.createElement("div");
            toastEl.id = "bais-delete-toast";

            toastMsgEl = document.createElement("span");
            toastCancelBtn = document.createElement("button");
            toastCancelBtn.type = "button";
            toastCancelBtn.className = "bais-toast-cancel";
            toastCancelBtn.textContent = "取消";
            toastCancelBtn.addEventListener("click", () => {
                cancelRequested = true;
                toastCancelBtn.disabled = true;
                toastMsgEl.textContent = "正在取消...";
            });

            toastEl.appendChild(toastMsgEl);
            toastEl.appendChild(toastCancelBtn);
            document.body.appendChild(toastEl);
        }

        return true;
    }

    function showToast(message, { showCancel = false, autoHideMs = 0 } = {}) {
        if (!ensureOverlayUI()) return;
        clearTimeout(toastAutoHideTimer);
        toastMsgEl.textContent = message;
        toastCancelBtn.disabled = false;
        toastCancelBtn.style.display = showCancel ? "inline-block" : "none";
        toastEl.style.display = "flex";
        if (autoHideMs > 0) {
            toastAutoHideTimer = setTimeout(() => {
                if (toastEl) toastEl.style.display = "none";
            }, autoHideMs);
        }
    }

    function positionDeleteBtnFor(btn) {
        if (!ensureOverlayUI() || !btn || !btn.isConnected) return;
        const rect = btn.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        const isScrollRail = Boolean(btn.closest("ms-scroll-rail"));
        const isItemsScrollbar = Boolean(btn.closest("ms-items-scrollbar"));
        const cardRight = isScrollRail
            ? rect.right
            : isItemsScrollbar
            ? rect.left + 34 + 185
            : rect.right + 190;
        const centerY = rect.top + rect.height / 2;

        delBtnEl.style.left = `${Math.round(cardRight - 26)}px`;
        delBtnEl.style.top = `${Math.round(centerY - 11)}px`;
        delBtnEl.style.display = "flex";
        activeTocBtn = btn;
    }

    function hideDeleteBtnNow() {
        clearTimeout(hideTimer);
        activeTocBtn = null;
        if (delBtnEl) {
            delBtnEl.style.display = "none";
        }
    }

    function scheduleHideDeleteBtn() {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            if (delBtnEl && delBtnEl.matches(":hover")) return;
            if (activeTocBtn && activeTocBtn.matches(":hover")) return;
            hideDeleteBtnNow();
        }, 180);
    }

    function getAllTurns() {
        const turns = Array.from(document.querySelectorAll("ms-chat-turn"));
        if (turns.length > 0) return turns;
        return Array.from(document.querySelectorAll(".chat-turn-container"));
    }

    function normalizeSnippet(text) {
        return (text || "")
            .replace(/^(jump to|user|model)\s*[:：]\s*/i, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function isUserTurn(turn) {
        return (
            turn.matches(".chat-turn-container.user") ||
            Boolean(turn.querySelector(".chat-turn-container.user"))
        );
    }

    function findTurnIndexByMatch(tocBtn, allTurns) {
        if (!allTurns.length) return -1;

        // 1. 通过 scrollbar-item-<id> 匹配对应的 ms-chat-turn（旧版滚动条）
        if (tocBtn.id && tocBtn.id.startsWith("scrollbar-item-")) {
            const idSuffix = tocBtn.id.slice("scrollbar-item-".length);
            if (idSuffix) {
                const directEl = document.getElementById(idSuffix);
                if (directEl) {
                    const turnEl =
                        allTurns.find((t) => t === directEl || t.contains(directEl)) ||
                        directEl.closest("ms-chat-turn, .chat-turn-container");
                    const idx = allTurns.indexOf(turnEl);
                    if (idx !== -1) return idx;
                }
                const byIdIdx = allTurns.findIndex(
                    (t) => t.id === idSuffix || (t.id && t.id.endsWith(idSuffix))
                );
                if (byIdIdx !== -1) return byIdIdx;
            }
        }

        // 2. 通过 aria-label 文本前缀精确匹配已渲染节点（新版 ms-scroll-rail 优先匹配用户节点）
        const snippet = normalizeSnippet(tocBtn.getAttribute("aria-label"));
        const isScrollRail = Boolean(tocBtn.closest("ms-scroll-rail"));
        if (snippet) {
            const needle = snippet.slice(0, 30);
            if (isScrollRail) {
                const userTextIdx = allTurns.findIndex(
                    (t) => isUserTurn(t) && normalizeSnippet(t.textContent).includes(needle)
                );
                if (userTextIdx !== -1) return userTextIdx;
            }
            const textIdx = allTurns.findIndex((t) =>
                normalizeSnippet(t.textContent).includes(needle)
            );
            if (textIdx !== -1) return textIdx;
        }

        // 3. 通过目录项与对话节点的顺序索引匹配
        const allTocBtns = Array.from(document.querySelectorAll(TOC_BTN_SELECTOR));
        const tocIdx = allTocBtns.indexOf(tocBtn);
        if (tocIdx !== -1) {
            if (allTurns.length === allTocBtns.length) {
                return tocIdx;
            }
            const userTurns = allTurns.filter(isUserTurn);
            if (userTurns.length === allTocBtns.length) {
                const idx = allTurns.indexOf(userTurns[tocIdx]);
                if (idx !== -1) return idx;
            }
            if (isScrollRail && tocIdx < userTurns.length) {
                const idx = allTurns.indexOf(userTurns[tocIdx]);
                if (idx !== -1) return idx;
            }
        }

        return -1;
    }

    async function resolveTargetTurnIndex(tocBtn) {
        let allTurns = getAllTurns();
        let idx = findTurnIndexByMatch(tocBtn, allTurns);
        if (idx !== -1) return { allTurns, idx };

        // 若目标节点因虚拟滚动尚未渲染文本，先触发一次原生跳转等待渲染后再匹配
        tocBtn.click();
        await sleep(220);
        allTurns = getAllTurns();
        idx = findTurnIndexByMatch(tocBtn, allTurns);
        if (idx !== -1) return { allTurns, idx };

        // 兜底：跳转后选取最靠近对话区顶部的可见用户节点
        const chatView = document.querySelector(".chat-view-container");
        const topEdge = chatView ? chatView.getBoundingClientRect().top : 0;
        let bestIdx = -1;
        let bestDist = Infinity;
        for (let i = 0; i < allTurns.length; i++) {
            if (!isUserTurn(allTurns[i])) continue;
            const rect = allTurns[i].getBoundingClientRect();
            if (rect.height === 0) continue;
            const dist = Math.abs(rect.top - topEdge);
            if (dist < bestDist) {
                bestDist = dist;
                bestIdx = i;
            }
        }
        return { allTurns, idx: bestIdx };
    }

    function isDeleteMenuButton(btn) {
        const rawText = (btn.textContent || "").trim();
        const lowerText = rawText.toLowerCase();
        if (lowerText.includes("delete all") || rawText.includes("全部删除")) {
            return false;
        }
        const iconEl = btn.querySelector(".material-symbols-outlined, mat-icon");
        const iconName = (iconEl ? iconEl.textContent : "").trim().toLowerCase();
        const labelOnly = iconEl
            ? rawText.replace(iconEl.textContent || "", "").trim()
            : rawText;

        if (/^\s*(delete|删除)\s*$/i.test(labelOnly)) return true;
        if (/\bdelete\b/i.test(labelOnly) || labelOnly.includes("删除")) return true;
        if (
            iconName === "delete" ||
            iconName === "delete_outline" ||
            iconName === "delete_forever"
        ) {
            return true;
        }
        return false;
    }

    function findTurnOptionsButton(turn) {
        const direct = turn.querySelector(
            'ms-chat-turn-options button, button[aria-label*="Open options" i], ' +
            'button[aria-label*="More options" i], button[aria-label*="选项"], ' +
            'button[aria-label*="更多"]'
        );
        if (direct) return direct;

        const optIcon = turn.querySelector("ms-chat-turn-options .material-symbols-outlined");
        if (optIcon) return optIcon.closest("button") || optIcon;

        const buttons = turn.querySelectorAll("button");
        for (const btn of buttons) {
            const iconEl = btn.querySelector(".material-symbols-outlined, mat-icon");
            if (iconEl && iconEl.textContent.trim().toLowerCase() === "more_vert") {
                return btn;
            }
        }
        return null;
    }

    async function waitForTurnOptionsButton(turn, timeoutMs = 800) {
        const container = turn.matches(".chat-turn-container")
            ? turn
            : turn.querySelector(".chat-turn-container");
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
            for (const el of [turn, container]) {
                if (!el) continue;
                el.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
                el.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
            }
            const btn = findTurnOptionsButton(turn);
            if (btn) return btn;
            await sleep(40);
        }
        return null;
    }

    async function waitForDeleteMenuItem(timeoutMs = 800) {
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
            const items = document.querySelectorAll(
                'div.mat-mdc-menu-content button, div[role="menu"] button, [role="menuitem"]'
            );
            for (const item of items) {
                if (isDeleteMenuButton(item)) {
                    return item;
                }
            }
            await sleep(30);
        }
        return null;
    }

    async function waitForTurnRemoval(turn, prevCount, timeoutMs = 1500) {
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
            if (!turn.isConnected) return true;
            if (getAllTurns().length < prevCount) {
                return true;
            }
            await sleep(40);
        }
        return false;
    }

    function dismissOpenMenu() {
        document.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                code: "Escape",
                keyCode: 27,
                bubbles: true,
            })
        );
    }

    async function deleteSingleTurn(turn) {
        if (!turn.isConnected) return true;

        turn.scrollIntoView({ block: "center", behavior: "instant" });
        const optionsBtn = await waitForTurnOptionsButton(turn, 800);
        if (!optionsBtn) return false;

        const prevCount = getAllTurns().length;
        optionsBtn.click();

        const deleteBtn = await waitForDeleteMenuItem(800);
        if (!deleteBtn) {
            dismissOpenMenu();
            return false;
        }

        deleteBtn.click();
        const removed = await waitForTurnRemoval(turn, prevCount, 1500);
        if (!removed) return false;

        await sleep(60);
        return true;
    }

    async function deleteFromTocButton(tocBtn) {
        if (isDeleting) {
            showToast("已有删除任务正在执行，请稍候...", { autoHideMs: 2000 });
            return;
        }

        isDeleting = true;
        cancelRequested = false;

        try {
            const { allTurns, idx } = await resolveTargetTurnIndex(tocBtn);
            if (idx < 0 || idx >= allTurns.length) {
                showToast("未能定位到对应的对话节点，请先点击该目录项跳转后再试。", {
                    autoHideMs: 2500,
                });
                return;
            }

            const turnsToDelete = allTurns.slice(idx);
            if (!turnsToDelete.length) {
                showToast("没有可删除的对话节点。", { autoHideMs: 2000 });
                return;
            }

            const labelText = normalizeSnippet(tocBtn.getAttribute("aria-label"));
            const preview =
                labelText.length > 32 ? `${labelText.slice(0, 32)}...` : labelText || "该节点";

            const confirmed = window.confirm(
                `确定删除“${preview}”及之后的对话吗？\n将删除该节点及其后共 ${turnsToDelete.length} 条对话记录（不可撤销），确定继续吗？`
            );
            if (!confirmed) return;

            const total = turnsToDelete.length;
            let deletedCount = 0;
            let failed = false;

            showToast(`正在删除 0/${total}...`, { showCancel: true });

            // 从后往前删除，避免索引偏移和重排干扰
            for (let i = total - 1; i >= 0; i--) {
                if (cancelRequested) break;
                const turn = turnsToDelete[i];
                if (!turn.isConnected) {
                    deletedCount++;
                    showToast(`正在删除 ${deletedCount}/${total}...`, { showCancel: true });
                    continue;
                }

                const ok = await deleteSingleTurn(turn);
                if (!ok) {
                    failed = true;
                    dismissOpenMenu();
                    break;
                }

                deletedCount++;
                showToast(`正在删除 ${deletedCount}/${total}...`, { showCancel: true });
            }

            if (cancelRequested) {
                showToast(`已取消，已完成删除 ${deletedCount}/${total} 条。`, {
                    autoHideMs: 2500,
                });
            } else if (failed) {
                showToast(
                    `删除中断（已删除 ${deletedCount}/${total} 条），请检查页面菜单状态。`,
                    { autoHideMs: 3000 }
                );
            } else {
                showToast(`已删除 ${deletedCount}/${total} 条对话记录。`, {
                    autoHideMs: 2500,
                });
            }
        } finally {
            isDeleting = false;
            cancelRequested = false;
        }
    }

    function syncScrollRailLabels() {
        const markers = document.querySelectorAll("ms-scroll-rail button.marker[aria-label]");
        for (const btn of markers) {
            const cleaned = normalizeSnippet(btn.getAttribute("aria-label"));
            if (cleaned && btn.getAttribute("data-bais-label") !== cleaned) {
                btn.setAttribute("data-bais-label", cleaned);
            }
        }
    }

    function initTocQuickDelete() {
        syncScrollRailLabels();

        // 轻量同步 ms-scroll-rail 标签，去掉 "Jump to: " 前缀
        let labelSyncTimer = null;
        const scheduleLabelSync = () => {
            clearTimeout(labelSyncTimer);
            labelSyncTimer = setTimeout(syncScrollRailLabels, 80);
        };
        if (document.body) {
            const labelObserver = new MutationObserver((mutations) => {
                for (const m of mutations) {
                    if (
                        m.type === "attributes" &&
                        m.attributeName === "aria-label" &&
                        m.target instanceof Element &&
                        m.target.matches("ms-scroll-rail button.marker")
                    ) {
                        scheduleLabelSync();
                        return;
                    }
                    if (m.type === "childList" && m.addedNodes.length > 0) {
                        if (
                            m.target instanceof Element &&
                            (m.target.matches("ms-scroll-rail, ms-scroll-rail .track") ||
                                m.target.querySelector?.("ms-scroll-rail button.marker"))
                        ) {
                            scheduleLabelSync();
                            return;
                        }
                    }
                }
            });
            labelObserver.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["aria-label"],
            });
        }

        // 阻止 ms-scroll-rail .track 的按 Y 坐标拖动（scrubbing）导致点击错位或点中缝隙乱跳
        for (const evtName of ["pointerdown", "mousedown", "pointermove", "pointerup"]) {
            document.addEventListener(
                evtName,
                (e) => {
                    const target = e.target;
                    if (!(target instanceof Element)) return;
                    if (target.closest("ms-scroll-rail .track")) {
                        e.stopPropagation();
                    }
                },
                true
            );
        }

        // 点击目录项瞬间强制关闭平滑滚动动效（把 smooth 替换为 instant）
        let forceInstantScroll = false;
        let instantResetTimer = null;
        const origScrollIntoView = Element.prototype.scrollIntoView;
        const origScrollTo = Element.prototype.scrollTo;
        if (typeof origScrollIntoView === "function") {
            Element.prototype.scrollIntoView = function (arg) {
                if (forceInstantScroll) {
                    if (arg && typeof arg === "object") {
                        return origScrollIntoView.call(this, { ...arg, behavior: "instant" });
                    }
                    return origScrollIntoView.call(this, {
                        behavior: "instant",
                        block: arg === false ? "end" : "start",
                    });
                }
                return origScrollIntoView.apply(this, arguments);
            };
        }
        if (typeof origScrollTo === "function") {
            Element.prototype.scrollTo = function (arg) {
                if (forceInstantScroll && arg && typeof arg === "object") {
                    return origScrollTo.call(this, { ...arg, behavior: "instant" });
                }
                return origScrollTo.apply(this, arguments);
            };
        }

        // 点击两张卡片之间的缝隙时直接忽略；点击卡片本身后无动效直达并在展开后校正定位
        document.addEventListener(
            "click",
            (e) => {
                const target = e.target;
                if (!(target instanceof Element)) return;
                const track = target.closest("ms-scroll-rail .track");
                if (!track) return;
                const marker = target.closest("ms-scroll-rail button.marker");
                if (!marker) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                }

                forceInstantScroll = true;
                clearTimeout(instantResetTimer);
                instantResetTimer = setTimeout(() => {
                    forceInstantScroll = false;
                }, 150);

                const needle = normalizeSnippet(marker.getAttribute("aria-label")).slice(0, 30);
                const chatView = document.querySelector(".chat-view-container");
                const scrollEl = document.querySelector("ms-autoscroll-container") || chatView;
                const initialScrollTop = scrollEl ? scrollEl.scrollTop : window.scrollY;

                const alignTargetTurn = (allowIndexFallback) => {
                    if (!marker.isConnected) return;
                    const allTurns = getAllTurns();
                    let targetTurn = null;

                    // 优先按真实文本精确匹配已渲染节点（避免虚拟化高度变化导致偏移）
                    if (needle) {
                        targetTurn =
                            allTurns.find(
                                (t) => isUserTurn(t) && normalizeSnippet(t.textContent).includes(needle)
                            ) ||
                            allTurns.find((t) => normalizeSnippet(t.textContent).includes(needle)) ||
                            null;
                    }

                    // 仅在原生点击完全未触发滚动时，才用顺序索引兜底
                    if (!targetTurn && allowIndexFallback) {
                        const curScrollTop = scrollEl ? scrollEl.scrollTop : window.scrollY;
                        const moved = Math.abs(curScrollTop - initialScrollTop) > 5;
                        const isCurrent =
                            marker.classList.contains("is-current") ||
                            (marker.getAttribute("aria-current") &&
                                marker.getAttribute("aria-current") !== "false");
                        if (!moved && !isCurrent) {
                            const idx = findTurnIndexByMatch(marker, allTurns);
                            if (idx !== -1) targetTurn = allTurns[idx];
                        }
                    }

                    if (!targetTurn || !targetTurn.isConnected) return;
                    const topEdge = chatView ? chatView.getBoundingClientRect().top : 0;
                    const rect = targetTurn.getBoundingClientRect();
                    if (rect.top < topEdge - 20 || rect.top > topEdge + 160) {
                        targetTurn.scrollIntoView({ behavior: "instant", block: "start" });
                    }
                };

                setTimeout(() => alignTargetTurn(true), 180);
                setTimeout(() => alignTargetTurn(false), 420);
            },
            true
        );

        document.addEventListener("mouseover", (e) => {
            if (isDeleting) return;
            const target = e.target;
            if (!(target instanceof Element)) return;
            if (delBtnEl && delBtnEl.contains(target)) {
                clearTimeout(hideTimer);
                return;
            }
            const btn = target.closest(TOC_BTN_SELECTOR);
            if (btn) {
                if (btn.matches("ms-scroll-rail button.marker")) {
                    const cleaned = normalizeSnippet(btn.getAttribute("aria-label"));
                    if (cleaned && btn.getAttribute("data-bais-label") !== cleaned) {
                        btn.setAttribute("data-bais-label", cleaned);
                    }
                }
                clearTimeout(hideTimer);
                positionDeleteBtnFor(btn);
            } else if (activeTocBtn) {
                scheduleHideDeleteBtn();
            }
        });

        document.addEventListener("mousemove", (e) => {
            if (isDeleting || !activeTocBtn) return;
            const target = e.target;
            if (!(target instanceof Element)) return;
            if (delBtnEl && delBtnEl.contains(target)) return;
            const btn = target.closest(TOC_BTN_SELECTOR);
            if (btn) {
                clearTimeout(hideTimer);
                if (btn !== activeTocBtn) {
                    positionDeleteBtnFor(btn);
                }
            }
        });

        window.addEventListener("scroll", hideDeleteBtnNow, true);
        window.addEventListener("resize", hideDeleteBtnNow);

        // 在 AI Studio 页内点击或中键打开 google.com/url 外链时直接解包为目标地址
        const unwrapLinkOnEvent = (e) => {
            const target = e.target;
            if (!(target instanceof Element)) return;
            const anchor = target.closest('a[href*="google.com/url"]');
            if (!anchor) return;
            const realUrl = extractGoogleRedirectUrl(anchor.href);
            if (realUrl) {
                anchor.href = realUrl;
            }
        };
        document.addEventListener("click", unwrapLinkOnEvent, true);
        document.addEventListener("auxclick", unwrapLinkOnEvent, true);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initTocQuickDelete, { once: true });
    } else {
        initTocQuickDelete();
    }
})();
