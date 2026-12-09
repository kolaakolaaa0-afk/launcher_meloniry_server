    (() => {
    'use strict';

    if (window.__radmirBuildHubLoaded) return;
    window.__radmirBuildHubLoaded = true;

    const DEFAULT_BUILD_ID = 1;
    const LOAD_TIMEOUT_MS = 12000;

    const SITE_CONFIG = {
        loaderName: 'SBORKA HUB',
        kicker: 'Загрузка сборки',
        autoHideMs: 8000,
        builds: [
            {
                id: 1,
                name: 'MANSORY PACK v1',
                cssMatch: 'hud.css',
                preserveOriginalCss: true,
                cssOverrideUrl: 'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/radmir-old-hud.css',
                urls: [
                    'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/loader-module-hud-assets.js',
                    'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/radmir-old-hud.js'
                ]
            },
            {
                id: 2,
                name: 'Сырная шаурма',
                cssMatch: 'hud.css',
                cssOverrideUrl: 'https://github.com/kolaakolaaa0-afk/shaurma-work-mansory/blob/main/radmir-old-hud.css',
                urls: [
                    'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/image-shaurma-chez.js',
                    'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/radmir-old-hud.js'
                ]
            },
            {
                id: 3,
                name: 'New Year’s vibe',
                cssMatch: 'hud.css',
                cssOverrideUrl: 'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/radmir-old-hud.css',
                urls: [
                    'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/new-year.js',
                    'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/radmir-old-hud.js'
                ]
            },
            {
                id: 4,
                name: 'Media / Recording Pack',
                cssMatch: 'hud.css',
                cssOverrideUrl: 'https://example.com/build-4/hud.css',
                urls: []
            }
        ]
    };

    const FONT_STACK = '"Noto Sans", "Roboto", "Segoe UI", "Arial", sans-serif';
    const stagedAssets = window.RADMIR_ASI_ASSETS;
    if (stagedAssets && window.RADMIR_ASI_BUILD_CONFIG) {
        const config = window.RADMIR_ASI_BUILD_CONFIG;
        SITE_CONFIG.builds = [{
            id: config.id,
            name: config.name,
            cssMatch: config.cssMatch,
            preserveOriginalCss: config.preserveOriginalCss,
            cssOverrideUrl: 'local-hud.css',
            urls: stagedAssets.urls
        }];
    } else if (stagedAssets) {
        const stagedBuild = SITE_CONFIG.builds.find((b) => Number(b.id) === Number(stagedAssets.buildId));
        if (stagedBuild) stagedBuild.urls = stagedAssets.urls;
    }

    let ui = null;
    let hideTimer = null;
    let hideFinishTimer = null;
    let timeoutTimer = null;
    let noticeTimer = null;
    let activeElement = null;
    let activeErrorHandler = null;
    let allowedSources = [];
    let loadSeq = 0;
    let interceptorInstalled = false;
    let currentBuildId = Number(window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID);
    let startedOnce = false;
    let buildStarted = false;

    const cssCacheByBuild = Object.create(null);
    const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;

    function getBuildById(id) {
        return SITE_CONFIG.builds.find((b) => Number(b.id) === Number(id)) || null;
    }

    function getCurrentBuild() {
        return getBuildById(currentBuildId);
    }

    function isTargetCssUrl(url, build) {
        const activeBuild = build || getCurrentBuild();
        if (!activeBuild || !activeBuild.cssOverrideUrl || !url) return false;

        const clean = String(url).split('?')[0].split('#')[0].toLowerCase();
        const match = String(activeBuild.cssMatch || 'hud.css').trim().toLowerCase();
        return Boolean(match) && (clean.endsWith('/' + match) || clean === match);
    }

    function ensureBuildCssEntry(buildId) {
        const key = String(Number(buildId));
        if (!cssCacheByBuild[key]) {
            cssCacheByBuild[key] = { css: '', promise: null };
        }
        return cssCacheByBuild[key];
    }

    function fetchBuildCss(build) {
        if (!build || !build.cssOverrideUrl) return Promise.resolve('');
        const entry = ensureBuildCssEntry(build.id);
        if (entry.css) return Promise.resolve(entry.css);
        if (entry.promise) return entry.promise;
        if (stagedAssets && Number(build.id) === stagedAssets.buildId) {
            if (typeof stagedAssets.css !== 'string' || !stagedAssets.css.trim()) {
                return Promise.reject(new Error('ASI CSS not loaded'));
            }
            entry.css = stagedAssets.css;
            syncReplacedLinksForCurrentBuild();
            return Promise.resolve(entry.css);
        }
        const url = withCacheBust(String(build.cssOverrideUrl).trim());
        let request;
        let timer;
        if (nativeFetch) {
            const controller = typeof AbortController === 'function' ? new AbortController() : null;
            const options = { cache: 'no-store' };
            if (controller) options.signal = controller.signal;
            const timeout = new Promise((resolve, reject) => {
                timer = setTimeout(() => {
                    reject(new Error('CSS timeout'));
                    if (controller) controller.abort();
                }, LOAD_TIMEOUT_MS);
            });
            request = Promise.race([nativeFetch(url, options).then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.text();
            }), timeout]);
        } else if (typeof XMLHttpRequest === 'function') {
            request = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open('GET', url, true);
                xhr.timeout = LOAD_TIMEOUT_MS;
                xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(`HTTP ${xhr.status}`));
                xhr.onerror = () => reject(new Error('CSS network error'));
                xhr.ontimeout = () => reject(new Error('CSS timeout'));
                xhr.onabort = () => reject(new Error('CSS request aborted'));
                xhr.send();
            });
        } else {
            return Promise.reject(new Error('fetch and XMLHttpRequest unavailable'));
        }
        entry.promise = request.then((cssText) => {
            if (!cssText.trim()) throw new Error('Пустой CSS');
            entry.css = cssText;
            if (Number(currentBuildId) === Number(build.id)) {
                syncReplacedLinksForCurrentBuild();
            }
            return cssText;
        }).finally(() => {
            clearTimeout(timer);
            entry.promise = null;
        });

        return entry.promise;
    }

    function applyCurrentBuildCssStyle() {
        const styleId = 'radmir-build-css-override';
        let styleEl = document.getElementById(styleId);
        const build = getCurrentBuild();
        const entry = build && build.cssOverrideUrl ? ensureBuildCssEntry(build.id) : null;
        if (!entry || !entry.css) {
            if (styleEl) styleEl.remove();
            return;
        }

        const head = document.head || document.documentElement;
        if (!head) return;
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = styleId;
            styleEl.dataset.radmirBuildCssOverride = '1';
        }
        styleEl.dataset.buildId = String(build.id);
        if (styleEl.textContent !== entry.css) styleEl.textContent = entry.css;
        if (head.lastElementChild !== styleEl) head.appendChild(styleEl);
    }

    function syncReplacedLinksForCurrentBuild() {
        const build = getCurrentBuild();
        const entry = build && build.cssOverrideUrl ? ensureBuildCssEntry(build.id) : null;
        const ready = Boolean(entry && entry.css && !build.preserveOriginalCss);
        document.querySelectorAll('link[data-radmir-css-replaced="1"]').forEach((linkEl) => {
            if (!ready || !isTargetCssUrl(linkEl.getAttribute('href'), build) ||
                !(linkEl.getAttribute('rel') || '').toLowerCase().split(/\s+/).includes('stylesheet')) {
                linkEl.disabled = linkEl.dataset.radmirWasDisabled === '1';
                delete linkEl.dataset.radmirCssReplaced;
                delete linkEl.dataset.radmirWasDisabled;
            }
        });
        applyCurrentBuildCssStyle();
        if (ready) document.querySelectorAll('link').forEach(hijackLinkElement);
    }

    function hijackLinkElement(linkEl) {
        if (!linkEl || linkEl.tagName !== 'LINK') return;
        const build = getCurrentBuild();
        const entry = build && build.cssOverrideUrl ? ensureBuildCssEntry(build.id) : null;
        const rel = (linkEl.getAttribute('rel') || '').toLowerCase().split(/\s+/);
        const href = linkEl.getAttribute('href') || '';
        if (!entry || !entry.css || build.preserveOriginalCss || !isTargetCssUrl(href, build) ||
            !rel.includes('stylesheet') || rel.includes('alternate')) return;

        if (linkEl.dataset.radmirCssReplaced !== '1') {
            linkEl.dataset.radmirWasDisabled = linkEl.disabled ? '1' : '0';
            linkEl.dataset.radmirCssReplaced = '1';
        }
        linkEl.disabled = true;
        applyCurrentBuildCssStyle();
    }

    function installCssInterceptor() {
        if (interceptorInstalled) return;
        interceptorInstalled = true;

        const rootTarget = document.documentElement || document;
        if (rootTarget && typeof MutationObserver === 'function') {
            const observer = new MutationObserver((mutations) => {
                for (const m of mutations) {
                    if (m.type === 'attributes' && m.target && m.target.tagName === 'LINK') {
                        syncReplacedLinksForCurrentBuild();
                    }
                    for (const node of m.addedNodes) {
                        if (!node || node.nodeType !== 1) continue;
                        if (node.tagName === 'LINK') {
                            hijackLinkElement(node);
                        } else if (typeof node.querySelectorAll === 'function') {
                            node.querySelectorAll('link').forEach(hijackLinkElement);
                        }
                        if (node.parentNode === document.head && node.id !== 'radmir-build-css-override' &&
                            (node.tagName === 'LINK' || node.tagName === 'STYLE')) {
                            applyCurrentBuildCssStyle();
                        }
                    }
                }
            });
            observer.observe(rootTarget, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['href', 'rel']
            });
        }

        if (nativeFetch) {
            window.fetch = async (input, init) => {
                const url = typeof input === 'string' || (typeof URL !== 'undefined' && input instanceof URL) ? String(input) : (input && input.url) || '';
                const method = (init && init.method) || (input && input.method) || 'GET';
                const build = getCurrentBuild();
                if (build && !build.preserveOriginalCss && String(method).toUpperCase() === 'GET' && isTargetCssUrl(url, build)) {
                    const css = await fetchBuildCss(build);
                    return new Response(css, {
                        status: 200,
                        headers: { 'Content-Type': 'text/css; charset=utf-8' }
                    });
                }
                return nativeFetch(input, init);
            };
        }

        const origOpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function (method, url, ...rest) {
            const build = getCurrentBuild();
            if (build && !build.preserveOriginalCss && String(method).toUpperCase() === 'GET' && isTargetCssUrl(String(url), build)) {
                url = withCacheBust(String(build.cssOverrideUrl).trim());
            }
            return origOpen.call(this, method, url, ...rest);
        };
    }

    function ensureCharsetAndFont() {
        const head = document.head || document.documentElement;
        if (!head) return;

        if (!document.querySelector('meta[charset]')) {
            const meta = document.createElement('meta');
            meta.setAttribute('charset', 'utf-8');
            head.prepend(meta);
        }

        if (!document.getElementById('wbm-loading-radmir-hub-font')) {
            const link = document.createElement('link');
            link.id = 'wbm-loading-radmir-hub-font';
            link.rel = 'stylesheet';
            link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&subset=cyrillic&display=swap';
            head.appendChild(link);
        }
    }

    function resolveBuildName(item) {
        const fromSite = item && typeof item.name === 'string' ? item.name.trim() : '';
        const fromAsi = typeof window.RADMIR_BUILD_NAME === 'string' ? window.RADMIR_BUILD_NAME.trim() : '';
        return fromSite || fromAsi || `ID ${currentBuildId}`;
    }

    function resolveToastTitle() {
        return `Сборка ${resolveBuildName(getCurrentBuild())}`;
    }

    function normalizeBuildUrls(item) {
        if (!item) return [];
        const rawList = [];

        if (Array.isArray(item.urls)) {
            rawList.push(...item.urls);
        } else if (typeof item.urls === 'string') {
            rawList.push(item.urls);
        }

        if (typeof item.url === 'string' && item.url.trim()) {
            rawList.push(item.url);
        }

        return rawList
            .map((u) => (typeof u === 'string' ? u.trim() : ''))
            .filter(Boolean);
    }

    function ensureUi() {
        if (!document.body) return null;
        ensureCharsetAndFont();
        const parent = document.body;

        if (ui && parent.contains(ui.root)) {
            ui.titleEl.textContent = resolveToastTitle();
            return ui;
        }

        const head = document.head || document.documentElement;
        if (head && !document.getElementById('wbm-loading-radmir-hub-style')) {
            const style = document.createElement('style');
            style.id = 'wbm-loading-radmir-hub-style';
            style.textContent = `
                @keyframes wbm-loading-enter {
                    from { opacity: 0; transform: translateX(24px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes wbm-loading-exit {
                    from { opacity: 1; transform: translateX(0); }
                    to { opacity: 0; transform: translateX(24px); }
                }
                @media (prefers-reduced-motion: reduce) {
                    #wbm-loading-radmir-hub-ui,
                    #wbm-loading-radmir-hub-ui * {
                        animation-duration: .01ms !important;
                        transition-duration: .01ms !important;
                    }
                }
                #wbm-loading-radmir-hub-ui {
                    position: fixed !important;
                    right: 18px !important;
                    bottom: 18px !important;
                    width: min(345px, calc(100vw - 36px)) !important;
                    box-sizing: border-box !important;
                    background: #fff !important;
                    color: #222b33 !important;
                    border: 1px solid #e4e9ef !important;
                    border-left: 4px solid #168ce2 !important;
                    border-radius: 10px !important;
                    box-shadow: 0 8px 26px rgba(17, 30, 45, .24) !important;
                    pointer-events: none !important;
                    z-index: 2147483647 !important;
                    font: 600 12px ${FONT_STACK} !important;
                    line-height: 1.35 !important;
                    animation: wbm-loading-enter .3s ease-out backwards !important;
                }
                #wbm-loading-radmir-hub-ui,
                #wbm-loading-radmir-hub-ui *,
                #wbm-loading-radmir-hub-ui *::before,
                #wbm-loading-radmir-hub-ui *::after {
                    box-sizing: border-box !important;
                    font-family: ${FONT_STACK} !important;
                }
                #wbm-loading-radmir-hub-ui.wbm-loading-is-ok { border-left-color: #3ba760 !important; }
                #wbm-loading-radmir-hub-ui.wbm-loading-is-error { border-left-color: #d84a4a !important; }
                #wbm-loading-radmir-hub-ui.wbm-loading-is-hidden {
                    animation: wbm-loading-exit .45s ease-in forwards !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-toast {
                    display: flex !important;
                    align-items: center !important;
                    gap: 10px !important;
                    padding: 11px 12px !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-status-dot {
                    width: 23px !important;
                    height: 23px !important;
                    flex: 0 0 23px !important;
                    border-radius: 50% !important;
                    background: #168ce2 !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-status-dot.wbm-loading-is-ok {
                    background: #3ba760 !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-status-dot.wbm-loading-is-error {
                    background: #d84a4a !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-toast-copy {
                    min-width: 0 !important;
                    flex: 1 !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-loader-title,
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-author,
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-status {
                    position: static !important;
                    display: block !important;
                    height: auto !important;
                    line-height: 1.35 !important;
                    text-shadow: none !important;
                    text-transform: none !important;
                    font-style: normal !important;
                    transform: none !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-loader-title {
                    margin: 0 !important;
                    color: #252a2e !important;
                    font-size: 12px !important;
                    font-weight: 700 !important;
                    overflow-wrap: anywhere !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-author {
                    margin-top: 2px !important;
                    color: #74818d !important;
                    font-size: 10px !important;
                    font-weight: 600 !important;
                    letter-spacing: .2px !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-status {
                    margin-top: 3px !important;
                    color: #737d84 !important;
                    font-size: 11px !important;
                    overflow-wrap: anywhere !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-progress-area {
                    width: min(220px, 100%) !important;
                    margin-top: 7px !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-track {
                    width: 100% !important;
                    height: 3px !important;
                    border-radius: 10px !important;
                    background: #e4e9ec !important;
                    overflow: hidden !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-fill {
                    width: 0%;
                    height: 100% !important;
                    background: #168ce2 !important;
                    transition: width .25s ease !important;
                }
                #wbm-loading-radmir-hub-ui.wbm-loading-is-ok .wbm-loading-rh-fill {
                    background: #3ba760 !important;
                }
                #wbm-loading-radmir-hub-ui.wbm-loading-is-error .wbm-loading-rh-fill {
                    background: #d84a4a !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-details,
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-details * {
                    display: none !important;
                }
            `;
            head.appendChild(style);
        }

        const root = document.createElement('section');
        root.id = 'wbm-loading-radmir-hub-ui';

        const title = resolveToastTitle();
        root.setAttribute('role', 'status');
        root.setAttribute('aria-live', 'polite');
        root.innerHTML = `
            <div class="wbm-loading-rh-toast">
                <span class="wbm-loading-rh-status-dot" id="wbm-loading-rh-status-dot"></span>
                <div class="wbm-loading-rh-toast-copy">
                    <div class="wbm-loading-rh-loader-title" id="wbm-loading-rh-title"></div>
                    <span class="wbm-loading-rh-author">By Work Mansory</span>
                    <span class="wbm-loading-rh-status" id="wbm-loading-rh-status">Подготовка сборки...</span>
                    <div class="wbm-loading-rh-progress-area">
                        <div class="wbm-loading-rh-track"><div class="wbm-loading-rh-fill" id="wbm-loading-rh-fill"></div></div>
                    </div>
                </div>
            </div>
            <div class="wbm-loading-rh-details" aria-hidden="true">
                <span id="wbm-loading-rh-build-name"></span><span id="wbm-loading-rh-percent"></span>
                <span id="wbm-loading-rh-script-state"><span id="wbm-loading-rh-script-icon"></span><span id="wbm-loading-rh-script-text"></span></span>
                <span id="wbm-loading-rh-build-id"></span>
            </div>
        `;

        parent.appendChild(root);

        ui = {
            root,
            titleEl: root.querySelector('#wbm-loading-rh-title'),
            buildName: root.querySelector('#wbm-loading-rh-build-name'),
            status: root.querySelector('#wbm-loading-rh-status'),
            statusDot: root.querySelector('#wbm-loading-rh-status-dot'),
            fill: root.querySelector('#wbm-loading-rh-fill'),
            percent: root.querySelector('#wbm-loading-rh-percent'),
            scriptState: root.querySelector('#wbm-loading-rh-script-state'),
            scriptIcon: root.querySelector('#wbm-loading-rh-script-icon'),
            scriptText: root.querySelector('#wbm-loading-rh-script-text'),
            buildId: root.querySelector('#wbm-loading-rh-build-id')
        };

        ui.titleEl.textContent = title;
        return ui;
    }

    function show() {
        const box = ensureUi();
        if (!box) return;
        clearTimeout(hideTimer);
        clearTimeout(hideFinishTimer);
        box.root.style.removeProperty('display');
        box.root.removeAttribute('aria-hidden');
        box.root.classList.remove('wbm-loading-is-hidden');
    }

    function hide() {
        clearTimeout(hideTimer);
        clearTimeout(hideFinishTimer);
        if (!ui) return;
        const root = ui.root;
        root.classList.add('wbm-loading-is-hidden');
        root.setAttribute('aria-hidden', 'true');
        hideFinishTimer = setTimeout(() => {
            root.style.setProperty('display', 'none', 'important');
        }, 500);
    }

    function scheduleHide(keepOpen) {
        clearTimeout(hideTimer);
        if (keepOpen || SITE_CONFIG.autoHideMs <= 0) return;
        hideTimer = setTimeout(hide, SITE_CONFIG.autoHideMs);
    }

    function setProgress(pct) {
        const box = ensureUi();
        if (!box) return;
        const v = Math.max(0, Math.min(100, Number(pct) || 0));
        box.fill.style.width = `${v}%`;
        box.percent.textContent = `${Math.round(v)}%`;
    }

    function setState(statusText, footerText, mode, pct) {
        const box = ensureUi();
        if (!box) return;
        show();
        box.status.textContent = mode === 'err' ? `${statusText}: ${footerText}` : statusText;
        box.scriptText.textContent = footerText;

        box.root.classList.remove('wbm-loading-is-ok', 'wbm-loading-is-error');
        if (mode === 'ok') box.root.classList.add('wbm-loading-is-ok');
        else if (mode === 'err') box.root.classList.add('wbm-loading-is-error');
        box.statusDot.className = 'wbm-loading-rh-status-dot';
        box.scriptState.className = 'wbm-loading-rh-script-state';
        box.scriptIcon.textContent = mode === 'ok' ? '✓' : mode === 'err' ? '!' : 'JS';

        if (mode === 'ok') {
            box.statusDot.classList.add('wbm-loading-is-ok');
            box.scriptState.classList.add('wbm-loading-is-ok');
        } else if (mode === 'err') {
            box.statusDot.classList.add('wbm-loading-is-error');
            box.scriptState.classList.add('wbm-loading-is-error');
        }

        if (typeof pct === 'number') setProgress(pct);
    }

    function clearPending() {
        clearTimeout(timeoutTimer);
        timeoutTimer = null;
        clearTimeout(noticeTimer);
        noticeTimer = null;

        if (activeErrorHandler) {
            window.removeEventListener('error', activeErrorHandler);
            activeErrorHandler = null;
        }

        if (activeElement) {
            activeElement.onload = null;
            activeElement.onerror = null;
            activeElement.remove();
            activeElement = null;
        }

        allowedSources = [];
        document.querySelectorAll('[data-radmir-active-build="1"]').forEach((el) => el.remove());
        document.getElementById('wbm-loading-radmir-hub-notices')?.remove();
    }

    const ASI_LOAD_NOTICES = [
        'Радар — изменить: /radar',
        'Прицелы — изменить: /pricel',
        'Колокольчик — изменить: /bell'
    ];

    function showAsiLoadNotices(seq) {
        if (seq !== loadSeq || window.RADMIR_SELECTED_BUILD_ID == null || !document.body) return;

        clearTimeout(noticeTimer);
        noticeTimer = null;
        document.getElementById('wbm-loading-radmir-hub-notices')?.remove();

        const box = ensureUi();
        if (!box) return;

        const notices = document.createElement('div');
        notices.id = 'wbm-loading-radmir-hub-notices';
        notices.className = 'wbm-loading-notice-stack';
        const mainToast = box.root.getBoundingClientRect();
        notices.style.cssText = [
            'position:fixed',
            `right:${Math.max(0, window.innerWidth - mainToast.right)}px`,
            `bottom:${Math.max(18, window.innerHeight - mainToast.top + 8)}px`,
            'z-index:2147483647',
            'display:flex',
            'flex-direction:column',
            'gap:7px',
            `width:${mainToast.width}px`,
            'pointer-events:none',
            `font:600 12px ${FONT_STACK}`
        ].join(';');

        ASI_LOAD_NOTICES.forEach((message) => {
            const notice = document.createElement('div');
            notice.className = 'wbm-loading-notice';
            notice.textContent = message;
            notice.style.cssText = [
                'box-sizing:border-box',
                'padding:11px 14px',
                'border:1px solid #e4e9ef',
                'border-left:4px solid #3ba760',
                'border-radius:10px',
                'background:#fff',
                'color:#252a2e',
                'box-shadow:0 8px 26px rgba(17,30,45,.24)',
                'line-height:1.35',
                'overflow-wrap:anywhere'
            ].join(';');
            notices.appendChild(notice);
        });

        document.body.appendChild(notices);
        if (SITE_CONFIG.autoHideMs > 0) {
            noticeTimer = setTimeout(() => {
                notices.remove();
                noticeTimer = null;
            }, SITE_CONFIG.autoHideMs);
        }
    }

    function completeLoad(customText) {
        clearTimeout(timeoutTimer);
        timeoutTimer = null;
        if (activeErrorHandler) {
            window.removeEventListener('error', activeErrorHandler);
            activeErrorHandler = null;
        }
        activeElement = null;
        allowedSources = [];
        setState(customText || 'Сборка загружена', customText || 'Готово', 'ok', 100);
        scheduleHide(false);
        showAsiLoadNotices(loadSeq);
    }

    function failLoad(reasonText) {
        ++loadSeq;
        clearPending();
        const msg = reasonText || 'Невозможно подгрузить';
        console.error('[RadmirBuildHub]', msg);
        setState('Ошибка загрузки', msg, 'err', 0);
        scheduleHide(true);
    }

    function resetBuildGuards() {
        if (window.radmirOldHud && typeof window.radmirOldHud.dispose === 'function') {
            window.radmirOldHud.dispose();
        }
        if (buildStarted) {
            document.getElementById('radmir-user-build-css')?.remove();
            delete window.RADMIR_USER_CSS;
            delete window.RADMIR_APPLY_USER_CSS;
        }
        buildStarted = true;
        try {
            delete window.__radmirOldHudLoaded;
            delete window.__shaurmaHudOverrideActive;
        } catch (_) {
            window.__radmirOldHudLoaded = false;
            window.__shaurmaHudOverrideActive = false;
        }
    }

    function withCacheBust(rawUrl) {
        const hashPos = rawUrl.indexOf('#');
        const base = hashPos === -1 ? rawUrl : rawUrl.slice(0, hashPos);
        const hash = hashPos === -1 ? '' : rawUrl.slice(hashPos);
        const sep = base.includes('?') ? '&' : '?';
        return `${base}${sep}t=${Date.now()}${hash}`;
    }

    function loadSingleAsset(rawUrl, index, total, seq, onDone) {
        const cleanUrl = rawUrl.trim();
        const isCss = /\.css(\?|#|$)/i.test(cleanUrl);
        const target = document.head || document.body || document.documentElement;

        if (!target) {
            failLoad('Нет DOM');
            return;
        }

        const finalUrl = withCacheBust(cleanUrl);
        allowedSources.push(cleanUrl, finalUrl);

        const basePct = (index / total) * 100;
        const stepPct = 100 / total;
        const shortLabel = 'Загружаем компоненты сборки...';

        setState(shortLabel, shortLabel, 'info', Math.min(95, basePct + stepPct * 0.35));

        clearTimeout(timeoutTimer);
        let settled = false;
        const localScript = stagedAssets && stagedAssets.urls.includes(cleanUrl);

        if (!isCss && !localScript && nativeFetch) {
            timeoutTimer = setTimeout(() => {
                if (settled || seq !== loadSeq) return;
                settled = true;
                failLoad(`Таймаут (${index + 1}/${total})`);
            }, LOAD_TIMEOUT_MS);
            nativeFetch(finalUrl, { cache: 'no-store' })
                .then((response) => {
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    return response.text();
                })
                .then((source) => {
                    if (settled || seq !== loadSeq) return;
                    if (!source.trim()) throw new Error('Пустой файл');
                    const script = document.createElement('script');
                    script.dataset.radmirActiveBuild = '1';
                    script.textContent = source + '\n//# sourceURL=' + cleanUrl.replace(/[\r\n]/g, '');
                    target.appendChild(script);
                    if (seq !== loadSeq) return;
                    settled = true;
                    clearTimeout(timeoutTimer);
                    setProgress(Math.min(99, ((index + 1) / total) * 100));
                    onDone();
                })
                .catch((error) => {
                    if (settled || seq !== loadSeq) return;
                    settled = true;
                    failLoad(`Ошибка файла ${index + 1}/${total}: ${error.message || error}`);
                });
            return;
        }

        const el = document.createElement(isCss ? 'link' : 'script');
        if (isCss) {
            el.rel = 'stylesheet';
            el.href = finalUrl;
        } else {
            el.src = finalUrl;
            el.async = false;
        }
        el.dataset.radmirActiveBuild = '1';
        activeElement = el;

        timeoutTimer = setTimeout(() => {
            if (settled || seq !== loadSeq) return;
            settled = true;
            failLoad(`Таймаут (${index + 1}/${total})`);
        }, LOAD_TIMEOUT_MS);

        el.onload = () => {
            if (settled || seq !== loadSeq) return;
            settled = true;
            clearTimeout(timeoutTimer);
            setProgress(Math.min(99, ((index + 1) / total) * 100));
            onDone();
        };

        el.onerror = () => {
            if (settled || seq !== loadSeq) return;
            settled = true;
            clearTimeout(timeoutTimer);
            failLoad(`Ошибка файла ${index + 1}/${total}`);
        };

        target.appendChild(el);
    }

    function loadById(id) {
        if (!document.body) {
            currentBuildId = Number(id ?? DEFAULT_BUILD_ID);
            window.RADMIR_SELECTED_BUILD_ID = currentBuildId;
            return;
        }

        const seq = ++loadSeq;
        currentBuildId = Number(id);
        window.RADMIR_SELECTED_BUILD_ID = currentBuildId;

        clearPending();
        resetBuildGuards();
        installCssInterceptor();
        syncReplacedLinksForCurrentBuild();

        const item = getBuildById(id);
        const box = ensureUi();

        if (!item) {
            if (box) {
                box.buildName.textContent = resolveBuildName(null);
                box.buildId.textContent = `ID ${id}`;
            }
            failLoad(`ID ${id} не найден`);
            return;
        }

        const urls = normalizeBuildUrls(item);

        if (box) {
            box.buildName.textContent = resolveBuildName(item);
            box.buildId.textContent = urls.length > 1 ? `ID ${item.id} · ${urls.length} шт.` : `ID ${item.id}`;
            setState('Подготовка сборки...', 'Подготовка файлов...', 'info', urls.length ? 15 : 100);
        }

        const onWindowErr = (event) => {
            if (seq !== loadSeq) return;
            const src = event && event.filename ? String(event.filename) : '';
            const matchesBuild = allowedSources.some((u) => src.includes(u) || u.includes(src));
            if (src && !src.includes('shaurma.js') && !matchesBuild) return;
            const errMsg = event && event.message ? event.message : 'Ошибка в скрипте сборки';
            failLoad(errMsg);
        };
        activeErrorHandler = onWindowErr;
        window.addEventListener('error', onWindowErr);

        const next = (idx) => {
            if (seq !== loadSeq) return;
            if (idx >= urls.length) {
                completeLoad('Сборка успешно загружена');
                return;
            }
            loadSingleAsset(urls[idx], idx, urls.length, seq, () => next(idx + 1));
        };

        if (item.cssOverrideUrl) {
            setState('Загружаем стиль HUD...', 'CSS · загрузка', 'info', 5);
            fetchBuildCss(item).then(() => {
                if (seq === loadSeq) next(0);
            }).catch((err) => {
                if (seq === loadSeq) failLoad(`Ошибка CSS: ${err.message || err}`);
            });
        } else {
            next(0);
        }
    }

    function start() {
        currentBuildId = Number(window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID);
        installCssInterceptor();
        syncReplacedLinksForCurrentBuild();

        if (!document.body) {
            document.addEventListener('DOMContentLoaded', start, { once: true });
            return;
        }

        if (startedOnce && ui && document.body.contains(ui.root) && Number(ui.buildId?.dataset?.activeId) === currentBuildId) {
            return;
        }

        startedOnce = true;
        ensureUi();
        if (ui && ui.buildId) {
            ui.buildId.dataset.activeId = String(currentBuildId);
        }
        loadById(currentBuildId);
    }

    // Ставим перехватчик как можно раньше (даже до DOMContentLoaded)
    installCssInterceptor();

    window.RadmirBuildHub = {
        config: SITE_CONFIG,
        loadById: (id) => {
            currentBuildId = Number(id);
            window.RADMIR_SELECTED_BUILD_ID = currentBuildId;
            if (!document.body) {
                document.addEventListener('DOMContentLoaded', () => loadById(currentBuildId), { once: true });
                return;
            }
            loadById(currentBuildId);
        },
        complete: completeLoad,
        fail: failLoad,
        show,
        hide,
        refreshBuildCss: (buildId = currentBuildId) => {
            const build = getBuildById(buildId);
            if (!build || !build.cssOverrideUrl) return Promise.reject(new Error(`CSS для ID ${buildId} не найден`));
            const entry = ensureBuildCssEntry(build.id);
            entry.css = '';
            if (Number(build.id) === currentBuildId) syncReplacedLinksForCurrentBuild();
            return fetchBuildCss(build);
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
        window.addEventListener('load', start, { once: true });
    } else {
        start();
    }
})();
