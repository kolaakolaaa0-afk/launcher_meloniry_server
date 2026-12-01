(() => {
    'use strict';

    const DEFAULT_BUILD_ID = 1;
    const LOADER_TITLE = 'RADMIR BUILD HUB';

    const BUILDS = [
        { id: 1, name: 'Сборка #1 (без ссылки1)', url: '' },
        { id: 2, name: 'Build #2', url: 'https://example.com/build-2.js' },
        { id: 3, name: 'Build #3', url: 'https://example.com/build-3.js' },
        { id: 4, name: 'Build #4', url: 'https://example.com/build-4.js' },
        { id: 5, name: 'Build #5', url: 'https://example.com/build-5.js' }
    ];

    const AUTO_HIDE_MS = 3500;

    let ui = null;
    let hideTimer = null;
    let activeScript = null;

    function ensureCharset() {
        if (!document.querySelector('meta[charset]')) {
            const meta = document.createElement('meta');
            meta.setAttribute('charset', 'UTF-8');
            (document.head || document.documentElement).prepend(meta);
        }
    }

    function getAsiLoaderTitle() {
        const val = typeof window.RADMIR_LOADER_NAME === 'string' ? window.RADMIR_LOADER_NAME.trim() : '';
        return val || LOADER_TITLE;
    }

    function getAsiBuildName(fallbackName) {
        const val = typeof window.RADMIR_BUILD_NAME === 'string' ? window.RADMIR_BUILD_NAME.trim() : '';
        return val || fallbackName;
    }

    function ensureUi() {
        ensureCharset();

        if (ui && document.body?.contains(ui.root)) return ui;

        if (!document.getElementById('radmir-hub-style')) {
            const style = document.createElement('style');
            style.id = 'radmir-hub-style';

            style.textContent = `
                #radmir-hub-ui {
                    --rh-bg: #111315;
                    --rh-line: #2b3035;
                    --rh-text: #f1f3f4;
                    --rh-muted: #9aa2aa;
                    --rh-accent: #f28b32;
                    --rh-green: #55c58a;
                    --rh-red: #ef6666;
                    --rh-amber: #e5ad55;

                    position: fixed;
                    right: 24px;
                    bottom: 24px;
                    width: min(390px, calc(100vw - 32px));
                    color: var(--rh-text);
                    background: var(--rh-bg);
                    border: 1px solid var(--rh-line);
                    border-radius: 13px;
                    box-shadow: 0 18px 55px rgba(0, 0, 0, .55);
                    overflow: hidden;
                    z-index: 2147483647;
                    opacity: 1;
                    transform: translateY(0) scale(1);
                    transform-origin: bottom right;
                    font-family: Inter, "Segoe UI", Arial, sans-serif;
                    font-size: 12px;
                    -webkit-font-smoothing: antialiased;
                    transition: opacity .22s ease, transform .22s ease;
                    animation: rh-enter .32s cubic-bezier(.2, .75, .25, 1) both;
                }

                #radmir-hub-ui *,
                #radmir-hub-ui *::before,
                #radmir-hub-ui *::after {
                    box-sizing: border-box;
                }

                #radmir-hub-ui.is-hidden {
                    opacity: 0;
                    transform: translateY(9px) scale(.985);
                    pointer-events: none;
                }

                @keyframes rh-enter {
                    from {
                        opacity: 0;
                        transform: translateY(12px) scale(.985);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                #radmir-hub-ui .rh-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 14px;
                    padding: 16px 17px 14px;
                    background: #14171a;
                    border-bottom: 1px solid var(--rh-line);
                }

                #radmir-hub-ui .rh-brand {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-width: 0;
                }

                #radmir-hub-ui .rh-mark {
                    width: 30px;
                    height: 30px;
                    flex: 0 0 30px;
                    display: grid;
                    place-items: center;
                    border-radius: 8px;
                    background: #2b2119;
                    color: var(--rh-accent);
                    font-size: 15px;
                    font-weight: 800;
                    letter-spacing: -.8px;
                }

                #radmir-hub-ui .rh-brand-copy {
                    min-width: 0;
                }

                #radmir-hub-ui .rh-kicker {
                    color: var(--rh-muted);
                    font-size: 9px;
                    font-weight: 750;
                    letter-spacing: 1.25px;
                    line-height: 1.2;
                    text-transform: uppercase;
                }

                #radmir-hub-ui .rh-loader-title {
                    margin-top: 3px;
                    overflow: hidden;
                    color: #f1f3f4;
                    font-size: 12px;
                    font-weight: 650;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                #radmir-hub-ui .rh-close {
                    width: 28px;
                    height: 28px;
                    flex: 0 0 28px;
                    display: grid;
                    place-items: center;
                    padding: 0;
                    border: 1px solid transparent;
                    border-radius: 7px;
                    background: transparent;
                    color: #8b949c;
                    font: 20px/1 Arial, sans-serif;
                    cursor: pointer;
                    transition: color .15s ease, background .15s ease, border-color .15s ease;
                }

                #radmir-hub-ui .rh-close:hover {
                    color: var(--rh-text);
                    background: #252a2e;
                    border-color: #343a40;
                }

                #radmir-hub-ui .rh-content {
                    padding: 18px 18px 16px;
                    background: #111315;
                }

                #radmir-hub-ui .rh-build-label {
                    margin-bottom: 6px;
                    color: var(--rh-muted);
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: .9px;
                    text-transform: uppercase;
                }

                #radmir-hub-ui .rh-build-name {
                    overflow: hidden;
                    color: var(--rh-text);
                    font-size: 18px;
                    font-weight: 680;
                    letter-spacing: -.45px;
                    line-height: 1.25;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                #radmir-hub-ui .rh-status-line {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-top: 13px;
                    min-height: 18px;
                }

                #radmir-hub-ui .rh-status-dot {
                    width: 7px;
                    height: 7px;
                    flex: 0 0 7px;
                    border-radius: 50%;
                    background: var(--rh-amber);
                    box-shadow: 0 0 0 3px rgba(229, 173, 85, .14);
                }

                #radmir-hub-ui .rh-status-dot.is-loading {
                    animation: rh-pulse 1.25s ease-in-out infinite;
                }

                #radmir-hub-ui .rh-status-dot.is-ok {
                    background: var(--rh-green);
                    box-shadow: 0 0 0 3px rgba(85, 197, 138, .14);
                }

                #radmir-hub-ui .rh-status-dot.is-error {
                    background: var(--rh-red);
                    box-shadow: 0 0 0 3px rgba(239, 102, 102, .14);
                }

                @keyframes rh-pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: .38; }
                }

                #radmir-hub-ui .rh-status {
                    min-width: 0;
                    overflow: hidden;
                    color: #d0d5d9;
                    font-size: 12px;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    transition: color .18s ease;
                }

                #radmir-hub-ui .rh-progress-area {
                    margin-top: 18px;
                }

                #radmir-hub-ui .rh-progress-meta {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 8px;
                    color: var(--rh-muted);
                    font-size: 10px;
                    font-weight: 650;
                    letter-spacing: .25px;
                }

                #radmir-hub-ui .rh-percent {
                    color: #e6eaed;
                    font-variant-numeric: tabular-nums;
                    font-size: 11px;
                    font-weight: 700;
                }

                #radmir-hub-ui .rh-track {
                    position: relative;
                    height: 5px;
                    overflow: hidden;
                    border-radius: 10px;
                    background: #2a2f33;
                }

                #radmir-hub-ui .rh-fill {
                    width: 0;
                    height: 100%;
                    border-radius: inherit;
                    background: var(--rh-accent);
                    transition: width .3s ease;
                }

                #radmir-hub-ui .rh-track.is-indeterminate .rh-fill {
                    position: absolute;
                    width: 34%;
                    animation: rh-indeterminate 1.25s ease-in-out infinite;
                }

                @keyframes rh-indeterminate {
                    from { transform: translateX(-110%); }
                    to { transform: translateX(310%); }
                }

                #radmir-hub-ui .rh-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    margin-top: 16px;
                    padding-top: 12px;
                    border-top: 1px solid var(--rh-line);
                }

                #radmir-hub-ui .rh-script-state {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    min-width: 0;
                    color: #b4bcc2;
                    font-size: 10.5px;
                }

                #radmir-hub-ui .rh-script-icon {
                    display: grid;
                    width: 16px;
                    height: 16px;
                    flex: 0 0 16px;
                    place-items: center;
                    border: 1px solid #485057;
                    border-radius: 50%;
                    color: #c8cfd4;
                    font-size: 9px;
                    font-weight: 800;
                }

                #radmir-hub-ui .rh-script-state.is-ok .rh-script-icon {
                    color: var(--rh-green);
                    border-color: rgba(85, 197, 138, .65);
                }

                #radmir-hub-ui .rh-script-state.is-error .rh-script-icon {
                    color: var(--rh-red);
                    border-color: rgba(239, 102, 102, .65);
                }

                #radmir-hub-ui .rh-script-text {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                #radmir-hub-ui .rh-build-id {
                    color: #7c858d;
                    font-size: 10px;
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }

                @media (max-width: 480px) {
                    #radmir-hub-ui {
                        right: 12px;
                        bottom: 12px;
                        width: calc(100vw - 24px);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    #radmir-hub-ui *,
                    #radmir-hub-ui *::before,
                    #radmir-hub-ui *::after {
                        animation-duration: .01ms !important;
                        animation-iteration-count: 1 !important;
                        transition-duration: .01ms !important;
                    }
                }
            `;

            (document.head || document.documentElement).appendChild(style);
        }

        const root = document.createElement('section');
        root.id = 'radmir-hub-ui';
        root.setAttribute('role', 'status');
        root.setAttribute('aria-live', 'polite');

        root.innerHTML = `
            <header class="rh-top">
                <div class="rh-brand">
                    <div class="rh-mark" aria-hidden="true">R</div>
                    <div class="rh-brand-copy">
                        <div class="rh-kicker">Build installer</div>
                        <div class="rh-loader-title" id="rh-title"></div>
                    </div>
                </div>
                <button class="rh-close" id="rh-close" type="button"
                    title="Скрыть" aria-label="Скрыть интерфейс">×</button>
            </header>

            <main class="rh-content">
                <div class="rh-build-label">Текущая сборка</div>
                <div class="rh-build-name" id="rh-build-name">Ожидание</div>

                <div class="rh-status-line">
                    <span class="rh-status-dot" id="rh-status-dot"></span>
                    <span class="rh-status" id="rh-status">Ожидание загрузки</span>
                </div>

                <div class="rh-progress-area">
                    <div class="rh-progress-meta">
                        <span>ЗАГРУЗКА</span>
                        <span class="rh-percent" id="rh-percent">—</span>
                    </div>
                    <div class="rh-track" id="rh-track" role="progressbar"
                        aria-label="Загрузка сборки" aria-valuemin="0" aria-valuemax="100">
                        <div class="rh-fill" id="rh-fill"></div>
                    </div>
                </div>

                <footer class="rh-footer">
                    <div class="rh-script-state" id="rh-script-state">
                        <span class="rh-script-icon" id="rh-script-icon">JS</span>
                        <span class="rh-script-text" id="rh-script-text">Скрипт не загружен</span>
                    </div>
                    <span class="rh-build-id" id="rh-build-id"></span>
                </footer>
            </main>
        `;

        (document.body || document.documentElement).appendChild(root);

        const initialTitle = getAsiLoaderTitle();
        ui = {
            root,
            markEl: root.querySelector('.rh-mark'),
            titleEl: root.querySelector('#rh-title'),
            buildName: root.querySelector('#rh-build-name'),
            status: root.querySelector('#rh-status'),
            statusDot: root.querySelector('#rh-status-dot'),
            track: root.querySelector('#rh-track'),
            fill: root.querySelector('#rh-fill'),
            percent: root.querySelector('#rh-percent'),
            scriptState: root.querySelector('#rh-script-state'),
            scriptIcon: root.querySelector('#rh-script-icon'),
            scriptText: root.querySelector('#rh-script-text'),
            buildId: root.querySelector('#rh-build-id')
        };

        ui.titleEl.textContent = initialTitle;
        ui.markEl.textContent = initialTitle.charAt(0).toUpperCase() || 'R';
        root.querySelector('#rh-close').addEventListener('click', hide);

        return ui;
    }

    function show() {
        const box = ensureUi();
        clearTimeout(hideTimer);
        box.root.classList.remove('is-hidden');
    }

    function hide() {
        clearTimeout(hideTimer);
        if (ui) ui.root.classList.add('is-hidden');
    }

    function scheduleHide(keepOpen) {
        clearTimeout(hideTimer);

        if (keepOpen || AUTO_HIDE_MS <= 0) return;

        hideTimer = setTimeout(hide, AUTO_HIDE_MS);
    }

    function setStatus(message, type = 'info') {
        const box = ensureUi();

        show();
        box.status.textContent = String(message ?? '');
        box.statusDot.className = 'rh-status-dot';

        if (type === 'ok') {
            box.statusDot.classList.add('is-ok');
        } else if (type === 'err') {
            box.statusDot.classList.add('is-error');
        } else if (type === 'loading' || type === 'info') {
            box.statusDot.classList.add('is-loading');
        }
    }

    function setScriptState(message, type = 'info') {
        const box = ensureUi();

        box.scriptText.textContent = String(message ?? '');
        box.scriptState.className = 'rh-script-state';
        box.scriptIcon.textContent = type === 'ok' ? '✓' : type === 'err' ? '!' : 'JS';

        if (type === 'ok') {
            box.scriptState.classList.add('is-ok');
        } else if (type === 'err') {
            box.scriptState.classList.add('is-error');
        }
    }

    function setProgress(percent) {
        const box = ensureUi();
        const value = Math.max(0, Math.min(100, Number(percent) || 0));

        box.track.classList.remove('is-indeterminate');
        box.fill.style.width = `${value}%`;
        box.percent.textContent = `${Math.round(value)}%`;
        box.track.setAttribute('aria-valuenow', String(Math.round(value)));
    }

    function setIndeterminate() {
        const box = ensureUi();

        box.track.classList.add('is-indeterminate');
        box.fill.style.width = '';
        box.percent.textContent = '…';
        box.track.removeAttribute('aria-valuenow');
    }

    function pushStatus(message, type = 'info') {
        setStatus(message, type);
    }

    function loadById(buildId) {
        const targetId = Number(buildId);
        const item = BUILDS.find((build) => Number(build.id) === targetId);

        show();
        clearTimeout(hideTimer);

        if (activeScript) {
            activeScript.onload = null;
            activeScript.onerror = null;
            activeScript.remove();
            activeScript = null;
        }

        document.querySelectorAll('script[data-radmir-active-build="1"]')
            .forEach((element) => element.remove());

        if (!item) {
            const box = ensureUi();

            box.buildName.textContent = getAsiBuildName('Неизвестная сборка');
            box.buildId.textContent = '';
            setProgress(0);
            setStatus('Невозможно подгрузить', 'err');
            setScriptState('Скрипт не загружен', 'err');
            scheduleHide(true);
            return;
        }

        const box = ensureUi();
        const resolvedName = getAsiBuildName(item.name);

        box.buildName.textContent = resolvedName;
        box.buildId.textContent = `ID ${item.id}`;

        setProgress(0);
        setStatus('Подготовка загрузки', 'loading');
        setScriptState('Ожидание скрипта');

        const cleanUrl = typeof item.url === 'string' ? item.url.trim() : '';

        if (!cleanUrl) {
            setStatus('Ссылка не задана', 'err');
            setScriptState('Скрипт не загружен', 'err');
            scheduleHide(true);
            return;
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(cleanUrl, document.baseURI);

            if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                throw new Error('Unsupported URL protocol');
            }
        } catch (error) {
            setStatus('Некорректная ссылка', 'err');
            setScriptState('Ошибка адреса', 'err');
            scheduleHide(true);
            return;
        }

        setStatus('Загрузка скрипта', 'loading');
        setScriptState('Скрипт загружается');
        setIndeterminate();

        const separator = cleanUrl.includes('?') ? '&' : '?';
        const script = document.createElement('script');

        script.src = `${cleanUrl}${separator}t=${Date.now()}`;
        script.async = false;
        script.dataset.radmirActiveBuild = '1';
        activeScript = script;

        script.onload = () => {
            if (activeScript !== script) return;

            activeScript = null;
            setProgress(100);
            setStatus('Сборка загружена', 'ok');
            setScriptState('Скрипт загружен', 'ok');
            scheduleHide(false);
        };

        script.onerror = () => {
            if (activeScript !== script) return;

            activeScript = null;
            setProgress(0);
            setStatus('Невозможно подгрузить', 'err');
            setScriptState('Ошибка загрузки скрипта', 'err');
            scheduleHide(true);
        };

        (document.head || document.documentElement).appendChild(script);
    }

    window.RadmirBuildHub = {
        builds: BUILDS,
        loadById,
        status: pushStatus,
        setTitle: (name) => {
            const box = ensureUi();
            const clean = String(name ?? '').trim() || LOADER_TITLE;
            box.titleEl.textContent = clean;
            box.markEl.textContent = clean.charAt(0).toUpperCase() || 'R';
        },
        setBuildName: (name) => {
            ensureUi().buildName.textContent = String(name ?? '');
        },
        hide,
        show
    };

    const start = () => {
        const box = ensureUi();
        const title = getAsiLoaderTitle();
        box.titleEl.textContent = title;
        box.markEl.textContent = title.charAt(0).toUpperCase() || 'R';

        const selectedId = window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID;
        loadById(selectedId);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
