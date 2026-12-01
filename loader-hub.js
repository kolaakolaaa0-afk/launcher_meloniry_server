(() => {
    'use strict';

    const DEFAULT_BUILD_ID = 1;
    const REQUEST_TIMEOUT_MS = 6000;

    const SITE_CONFIG = {
        loaderName: 'RADMIR BUILD HUB',
        kicker: 'Build installer',
        autoHideMs: 3500,
        builds: [
            { id: 1, name: 'MANSORY PACK v1', url: 'https://raw.githubusercontent.com/kolaakolaaa0-afk/launcher_meloniry_server/refs/heads/main/shaurma.js' },
            { id: 2, name: 'Drift / Handling Pack', url: 'https://example.com/build-2.js' },
            { id: 3, name: 'HUD & Interface Pack', url: 'https://example.com/build-3.js' },
            { id: 4, name: 'Media / Recording Pack', url: 'https://example.com/build-4.js' },
            { id: 5, name: 'Performance / Lite Pack', url: 'https://example.com/build-5.js' }
        ]
    };

    const FONT_STACK = '"Noto Sans", "Roboto", "Segoe UI", "Arial", sans-serif';

    let ui = null;
    let hideTimer = null;
    let activeController = null;
    let activeScript = null;
    let activeTimer = null;
    let loadSeq = 0;

    function ensureCharsetAndFont() {
        const head = document.head || document.documentElement;
        if (!head) return;

        if (!document.querySelector('meta[charset]')) {
            const meta = document.createElement('meta');
            meta.setAttribute('charset', 'utf-8');
            head.prepend(meta);
        }

        if (!document.getElementById('radmir-hub-font')) {
            const link = document.createElement('link');
            link.id = 'radmir-hub-font';
            link.rel = 'stylesheet';
            link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&subset=cyrillic&display=swap';
            head.appendChild(link);
        }
    }

    function resolveLoaderName() {
        const fromAsi = typeof window.RADMIR_LOADER_NAME === 'string' ? window.RADMIR_LOADER_NAME.trim() : '';
        const fromSite = typeof SITE_CONFIG.loaderName === 'string' ? SITE_CONFIG.loaderName.trim() : '';
        return fromAsi || fromSite || 'RADMIR BUILD HUB';
    }

    function resolveBuildName(item) {
        const fromAsi = typeof window.RADMIR_BUILD_NAME === 'string' ? window.RADMIR_BUILD_NAME.trim() : '';
        const fromSite = item && typeof item.name === 'string' ? item.name.trim() : '';
        return fromAsi || fromSite || 'Сборка';
    }

    function ensureUi() {
        ensureCharsetAndFont();
        if (!document.body) return null;
        if (ui && document.body.contains(ui.root)) {
            ui.titleEl.textContent = resolveLoaderName();
            return ui;
        }

        if (!document.getElementById('radmir-hub-style')) {
            const style = document.createElement('style');
            style.id = 'radmir-hub-style';
            style.textContent = `
                #radmir-hub-ui {
                    position: fixed !important;
                    right: 24px !important;
                    bottom: 24px !important;
                    width: min(390px, calc(100vw - 32px)) !important;
                    color: #f1f3f4 !important;
                    background: #111315 !important;
                    border: 1px solid #2b3035 !important;
                    border-radius: 13px !important;
                    box-shadow: 0 18px 55px rgba(0, 0, 0, 0.72) !important;
                    overflow: hidden !important;
                    z-index: 2147483647 !important;
                    opacity: 1 !important;
                    transform: translateY(0) scale(1) !important;
                    transform-origin: bottom right !important;
                    font-family: ${FONT_STACK} !important;
                    font-size: 12px !important;
                    line-height: 1.35 !important;
                    transition: opacity .22s ease, transform .22s ease !important;
                }

                #radmir-hub-ui,
                #radmir-hub-ui *,
                #radmir-hub-ui *::before,
                #radmir-hub-ui *::after {
                    box-sizing: border-box !important;
                    font-family: ${FONT_STACK} !important;
                }

                #radmir-hub-ui.is-hidden {
                    opacity: 0 !important;
                    transform: translateY(9px) scale(.985) !important;
                    pointer-events: none !important;
                }

                #radmir-hub-ui .rh-top {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: space-between !important;
                    gap: 14px !important;
                    padding: 15px 17px 13px !important;
                    background: #16191d !important;
                    border-bottom: 1px solid #2b3035 !important;
                }

                #radmir-hub-ui .rh-brand {
                    display: flex !important;
                    align-items: center !important;
                    gap: 10px !important;
                    min-width: 0 !important;
                }

                #radmir-hub-ui .rh-mark {
                    width: 30px !important;
                    height: 30px !important;
                    flex: 0 0 30px !important;
                    display: grid !important;
                    place-items: center !important;
                    border-radius: 8px !important;
                    background: #2b2119 !important;
                    color: #f28b32 !important;
                    font-size: 15px !important;
                    font-weight: 800 !important;
                }

                #radmir-hub-ui .rh-brand-copy {
                    min-width: 0 !important;
                }

                #radmir-hub-ui .rh-kicker {
                    color: #9aa2aa !important;
                    font-size: 9px !important;
                    font-weight: 700 !important;
                    letter-spacing: 1.2px !important;
                    text-transform: uppercase !important;
                }

                #radmir-hub-ui .rh-loader-title {
                    margin-top: 2px !important;
                    color: #f1f3f4 !important;
                    font-size: 12px !important;
                    font-weight: 700 !important;
                    white-space: nowrap !important;
                    overflow: hidden !important;
                    text-overflow: ellipsis !important;
                }

                #radmir-hub-ui .rh-content {
                    padding: 17px 18px 15px !important;
                    background: #111315 !important;
                }

                #radmir-hub-ui .rh-build-label {
                    margin-bottom: 6px !important;
                    color: #9aa2aa !important;
                    font-size: 10px !important;
                    font-weight: 700 !important;
                    letter-spacing: .8px !important;
                    text-transform: uppercase !important;
                }

                #radmir-hub-ui .rh-build-name {
                    color: #ffffff !important;
                    font-size: 18px !important;
                    font-weight: 700 !important;
                    white-space: nowrap !important;
                    overflow: hidden !important;
                    text-overflow: ellipsis !important;
                }

                #radmir-hub-ui .rh-status-line {
                    display: flex !important;
                    align-items: center !important;
                    gap: 8px !important;
                    margin-top: 12px !important;
                }

                #radmir-hub-ui .rh-status-dot {
                    width: 7px !important;
                    height: 7px !important;
                    flex: 0 0 7px !important;
                    border-radius: 50% !important;
                    background: #e5ad55 !important;
                }

                #radmir-hub-ui .rh-status-dot.is-ok {
                    background: #55c58a !important;
                }

                #radmir-hub-ui .rh-status-dot.is-error {
                    background: #ef6666 !important;
                }

                #radmir-hub-ui .rh-status {
                    color: #d6dce0 !important;
                    font-size: 12px !important;
                    white-space: nowrap !important;
                    overflow: hidden !important;
                    text-overflow: ellipsis !important;
                }

                #radmir-hub-ui .rh-progress-area {
                    margin-top: 16px !important;
                }

                #radmir-hub-ui .rh-progress-meta {
                    display: flex !important;
                    justify-content: space-between !important;
                    align-items: center !important;
                    margin-bottom: 7px !important;
                    color: #9aa2aa !important;
                    font-size: 10px !important;
                    font-weight: 700 !important;
                }

                #radmir-hub-ui .rh-percent {
                    color: #ffffff !important;
                    font-size: 11px !important;
                    font-weight: 700 !important;
                }

                #radmir-hub-ui .rh-track {
                    position: relative !important;
                    height: 5px !important;
                    border-radius: 10px !important;
                    background: #2a2f33 !important;
                    overflow: hidden !important;
                }

                #radmir-hub-ui .rh-fill {
                    width: 0% !important;
                    height: 100% !important;
                    background: #f28b32 !important;
                    transition: width .25s ease !important;
                }

                #radmir-hub-ui .rh-footer {
                    display: flex !important;
                    justify-content: space-between !important;
                    align-items: center !important;
                    gap: 12px !important;
                    margin-top: 15px !important;
                    padding-top: 11px !important;
                    border-top: 1px solid #2b3035 !important;
                }

                #radmir-hub-ui .rh-script-state {
                    display: flex !important;
                    align-items: center !important;
                    gap: 7px !important;
                    color: #c2c9cf !important;
                    font-size: 10.5px !important;
                    min-width: 0 !important;
                }

                #radmir-hub-ui .rh-script-icon {
                    width: 16px !important;
                    height: 16px !important;
                    flex: 0 0 16px !important;
                    display: grid !important;
                    place-items: center !important;
                    border-radius: 50% !important;
                    border: 1px solid #485057 !important;
                    font-size: 9px !important;
                    font-weight: 800 !important;
                    color: #d6dce0 !important;
                }

                #radmir-hub-ui .rh-script-state.is-ok .rh-script-icon {
                    color: #55c58a !important;
                    border-color: #55c58a !important;
                }

                #radmir-hub-ui .rh-script-state.is-error .rh-script-icon {
                    color: #ef6666 !important;
                    border-color: #ef6666 !important;
                }

                #radmir-hub-ui .rh-script-text {
                    white-space: nowrap !important;
                    overflow: hidden !important;
                    text-overflow: ellipsis !important;
                }

                #radmir-hub-ui .rh-build-id {
                    color: #8b949c !important;
                    font-size: 10px !important;
                    white-space: nowrap !important;
                }
            `;
            (document.head || document.documentElement).appendChild(style);
        }

        const root = document.createElement('section');
        root.id = 'radmir-hub-ui';

        const title = resolveLoaderName();
        root.innerHTML = `
            <header class="rh-top">
                <div class="rh-brand">
                    <div class="rh-mark">${(title.charAt(0) || 'R').toUpperCase()}</div>
                    <div class="rh-brand-copy">
                        <div class="rh-kicker">${SITE_CONFIG.kicker}</div>
                        <div class="rh-loader-title" id="rh-title"></div>
                    </div>
                </div>
            </header>

            <main class="rh-content">
                <div class="rh-build-label">Текущая сборка</div>
                <div class="rh-build-name" id="rh-build-name">Ожидание</div>

                <div class="rh-status-line">
                    <span class="rh-status-dot" id="rh-status-dot"></span>
                    <span class="rh-status" id="rh-status">Загрузка...</span>
                </div>

                <div class="rh-progress-area">
                    <div class="rh-progress-meta">
                        <span>ЗАГРУЗКА</span>
                        <span class="rh-percent" id="rh-percent">0%</span>
                    </div>
                    <div class="rh-track">
                        <div class="rh-fill" id="rh-fill"></div>
                    </div>
                </div>

                <footer class="rh-footer">
                    <div class="rh-script-state" id="rh-script-state">
                        <span class="rh-script-icon" id="rh-script-icon">JS</span>
                        <span class="rh-script-text" id="rh-script-text">Загрузка...</span>
                    </div>
                    <span class="rh-build-id" id="rh-build-id"></span>
                </footer>
            </main>
        `;

        document.body.appendChild(root);

        ui = {
            root,
            titleEl: root.querySelector('#rh-title'),
            buildName: root.querySelector('#rh-build-name'),
            status: root.querySelector('#rh-status'),
            statusDot: root.querySelector('#rh-status-dot'),
            fill: root.querySelector('#rh-fill'),
            percent: root.querySelector('#rh-percent'),
            scriptState: root.querySelector('#rh-script-state'),
            scriptIcon: root.querySelector('#rh-script-icon'),
            scriptText: root.querySelector('#rh-script-text'),
            buildId: root.querySelector('#rh-build-id')
        };

        ui.titleEl.textContent = title;
        return ui;
    }

    function show() {
        const box = ensureUi();
        if (!box) return;
        clearTimeout(hideTimer);
        box.root.classList.remove('is-hidden');
    }

    function hide() {
        clearTimeout(hideTimer);
        if (ui) ui.root.classList.add('is-hidden');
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
        box.status.textContent = statusText;
        box.scriptText.textContent = footerText;

        box.statusDot.className = 'rh-status-dot';
        box.scriptState.className = 'rh-script-state';
        box.scriptIcon.textContent = mode === 'ok' ? '✓' : mode === 'err' ? '!' : 'JS';

        if (mode === 'ok') {
            box.statusDot.classList.add('is-ok');
            box.scriptState.classList.add('is-ok');
        } else if (mode === 'err') {
            box.statusDot.classList.add('is-error');
            box.scriptState.classList.add('is-error');
        }

        if (typeof pct === 'number') setProgress(pct);
    }

    function cleanup() {
        clearTimeout(activeTimer);
        activeTimer = null;

        if (activeController) {
            try { activeController.abort(); } catch (_) {}
            activeController = null;
        }

        if (activeScript) {
            activeScript.onload = null;
            activeScript.onerror = null;
            activeScript.remove();
            activeScript = null;
        }

        document.querySelectorAll('script[data-radmir-active-build="1"]').forEach((el) => el.remove());
    }

    function runCode(code) {
        // eslint-disable-next-line no-new-func
        const fn = new Function(code);
        fn();
    }

    function loadViaScriptTag(url, seq) {
        return new Promise((resolve, reject) => {
            const target = document.head || document.body || document.documentElement;
            if (!target) {
                reject(new Error('Нет DOM'));
                return;
            }

            const script = document.createElement('script');
            script.src = url;
            script.async = false;
            script.dataset.radmirActiveBuild = '1';
            activeScript = script;

            const timer = setTimeout(() => {
                if (seq !== loadSeq) return;
                reject(new Error('Таймаут <script>'));
            }, REQUEST_TIMEOUT_MS);

            script.onload = () => {
                clearTimeout(timer);
                if (seq !== loadSeq) return;
                resolve();
            };

            script.onerror = () => {
                clearTimeout(timer);
                if (seq !== loadSeq) return;
                reject(new Error('Ошибка сети/скрипта'));
            };

            target.appendChild(script);
        });
    }

    async function loadById(id) {
        const seq = ++loadSeq;
        cleanup();

        const item = SITE_CONFIG.builds.find((b) => Number(b.id) === Number(id));
        const box = ensureUi();

        if (!item) {
            if (box) {
                box.buildName.textContent = resolveBuildName(null);
                box.buildId.textContent = `ID ${id}`;
                setState('Невозможно подгрузить', 'Сборка не найдена', 'err', 0);
            }
            scheduleHide(true);
            return;
        }

        if (box) {
            box.buildName.textContent = resolveBuildName(item);
            box.buildId.textContent = `ID ${item.id}`;
            setState('Загрузка...', 'Запрос файла...', 'info', 25);
        }

        const cleanUrl = typeof item.url === 'string' ? item.url.trim() : '';
        if (!cleanUrl) {
            setTimeout(() => {
                if (seq === loadSeq) {
                    setState('Готово', 'Готово', 'ok', 100);
                    scheduleHide(false);
                }
            }, 250);
            return;
        }

        const sep = cleanUrl.includes('?') ? '&' : '?';
        const requestUrl = `${cleanUrl}${sep}t=${Date.now()}`;

        try {
            if (typeof fetch === 'function') {
                const controller = typeof AbortController === 'function' ? new AbortController() : null;
                activeController = controller;

                const fetchPromise = fetch(requestUrl, {
                    cache: 'no-store',
                    signal: controller ? controller.signal : undefined
                });

                const res = await Promise.race([
                    fetchPromise,
                    new Promise((_, reject) => {
                        activeTimer = setTimeout(() => reject(new Error('Таймаут запроса')), REQUEST_TIMEOUT_MS);
                    })
                ]);

                clearTimeout(activeTimer);
                activeTimer = null;

                if (seq !== loadSeq) return;
                if (!res || !res.ok) {
                    throw new Error(`HTTP ${res ? res.status : 0}`);
                }

                setProgress(70);
                setState('Загрузка...', 'Выполнение скрипта...', 'info', 85);

                const code = await res.text();
                if (seq !== loadSeq) return;
                if (!code || !code.trim()) {
                    throw new Error('Пустой файл сборки');
                }

                runCode(code);
                if (seq !== loadSeq) return;

                setState('Готово', 'Готово', 'ok', 100);
                scheduleHide(false);
                return;
            }
        } catch (fetchErr) {
            clearTimeout(activeTimer);
            activeTimer = null;
            if (seq !== loadSeq) return;

            setProgress(60);
            setState('Загрузка...', 'Резервный подгруз...', 'info', 60);

            try {
                await loadViaScriptTag(requestUrl, seq);
                if (seq !== loadSeq) return;
                setState('Готово', 'Готово', 'ok', 100);
                scheduleHide(false);
                return;
            } catch (scriptErr) {
                if (seq !== loadSeq) return;
                const reason = scriptErr?.message || fetchErr?.message || 'Невозможно подгрузить';
                setState('Невозможно подгрузить', reason, 'err', 0);
                scheduleHide(true);
                return;
            }
        }
    }

    window.RadmirBuildHub = { config: SITE_CONFIG, loadById, show, hide };

    const start = () => {
        ensureUi();
        loadById(window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
