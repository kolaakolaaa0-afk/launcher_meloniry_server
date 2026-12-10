(() => {
    'use strict';

    if (window.__radmirBuildHubLoaded) return;
    window.__radmirBuildHubLoaded = true;

    const DEFAULT_BUILD_ID = 1;
    const NOTICE_MESSAGE = 'Вышло обновление сборки обратитесь к создатилю сборки либо ТГК workbymasnory';

    const SITE_CONFIG = {
        loaderName: 'SBORKA HUB',
        kicker: 'Загрузка сборки',
        autoHideMs: 0,
        builds: []
    };

    const FONT_STACK = '"Noto Sans", "Roboto", "Segoe UI", "Arial", sans-serif';

    let ui = null;
    let hideTimer = null;
    let hideFinishTimer = null;
    let currentBuildId = Number(window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID);
    let startedOnce = false;

    function resolveBuildName() {
        const fromAsi = typeof window.RADMIR_BUILD_NAME === 'string' ? window.RADMIR_BUILD_NAME.trim() : '';
        return fromAsi || `ID ${currentBuildId}`;
    }

    function resolveToastTitle() {
        return `Сборка ${resolveBuildName()}`;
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
                @keyframes wbm-loading-rh-toast-enter {
                    from { opacity: 0; transform: translateX(24px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes wbm-loading-rh-toast-exit {
                    from { opacity: 1; transform: translateX(0); }
                    to { opacity: 0; transform: translateX(24px); }
                }
                @media (prefers-reduced-motion: reduce) {
                    #wbm-loading-radmir-hub-ui, #wbm-loading-radmir-hub-ui * {
                        animation-duration: .01ms !important;
                        transition-duration: .01ms !important;
                    }
                }
                #wbm-loading-radmir-hub-ui {
                    position: fixed !important;
                    right: 18px !important;
                    bottom: 18px !important;
                    width: min(345px, calc(100vw - 36px)) !important;
                    color: #222b33 !important;
                    background: #fff !important;
                    border: 1px solid #e4e9ef !important;
                    border-left: 4px solid #d84a4a !important;
                    border-radius: 10px !important;
                    box-shadow: 0 8px 26px rgba(17, 30, 45, .24) !important;
                    overflow: hidden !important;
                    z-index: 2147483647 !important;
                    opacity: 1;
                    transform: translateX(0);
                    font-family: ${FONT_STACK} !important;
                    font-size: 12px !important;
                    line-height: 1.35 !important;
                    pointer-events: none !important;
                    animation: wbm-loading-rh-toast-enter .3s ease-out backwards !important;
                }
                #wbm-loading-radmir-hub-ui,
                #wbm-loading-radmir-hub-ui *,
                #wbm-loading-radmir-hub-ui *::before,
                #wbm-loading-radmir-hub-ui *::after {
                    box-sizing: border-box !important;
                    font-family: ${FONT_STACK} !important;
                }
                #wbm-loading-radmir-hub-ui.wbm-loading-is-hidden {
                    opacity: 0;
                    pointer-events: none !important;
                    animation: wbm-loading-rh-toast-exit .45s ease-in forwards !important;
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
                    height: auto !important;
                    line-height: 1.35 !important;
                    text-shadow: none !important;
                    text-transform: none !important;
                    font-style: normal !important;
                    transform: none !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-loader-title {
                    display: block !important;
                    margin: 0 !important;
                    color: #252a2e !important;
                    font-size: 12px !important;
                    font-weight: 700 !important;
                    white-space: normal !important;
                    overflow-wrap: anywhere !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-author {
                    display: block !important;
                    margin-top: 2px !important;
                    color: #74818d !important;
                    font-size: 10px !important;
                    font-weight: 600 !important;
                    letter-spacing: .2px !important;
                }
                #wbm-loading-radmir-hub-ui .wbm-loading-rh-status {
                    display: block !important;
                    margin-top: 3px !important;
                    color: #252a2e !important;
                    font-size: 11px !important;
                    font-weight: 600 !important;
                    white-space: normal !important;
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
                    width: 100% !important;
                    height: 100% !important;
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
        root.className = 'wbm-loading-is-error';
        root.setAttribute('role', 'status');
        root.setAttribute('aria-live', 'polite');
        root.innerHTML = `
            <div class="wbm-loading-rh-toast">
                <span class="wbm-loading-rh-status-dot" id="wbm-loading-rh-status-dot"></span>
                <div class="wbm-loading-rh-toast-copy">
                    <div class="wbm-loading-rh-loader-title" id="wbm-loading-rh-title"></div>
                    <span class="wbm-loading-rh-author">By Work Mansory</span>
                    <span class="wbm-loading-rh-status" id="wbm-loading-rh-status"></span>
                    <div class="wbm-loading-rh-progress-area">
                        <div class="wbm-loading-rh-track"><div class="wbm-loading-rh-fill" id="wbm-loading-rh-fill"></div></div>
                    </div>
                </div>
            </div>
            <div class="wbm-loading-rh-details" aria-hidden="true">
                <span id="wbm-loading-rh-build-name"></span>
                <span id="wbm-loading-rh-percent"></span>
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
            fill: root.querySelector('#wbm-loading-rh-fill'),
            percent: root.querySelector('#wbm-loading-rh-percent'),
            scriptIcon: root.querySelector('#wbm-loading-rh-script-icon'),
            scriptText: root.querySelector('#wbm-loading-rh-script-text'),
            buildId: root.querySelector('#wbm-loading-rh-build-id')
        };

        return ui;
    }

    function showUpdateNotice() {
        const box = ensureUi();
        if (!box) return;

        clearTimeout(hideTimer);
        clearTimeout(hideFinishTimer);

        box.root.style.removeProperty('display');
        box.root.removeAttribute('aria-hidden');
        box.root.classList.remove('wbm-loading-is-hidden');
        box.root.classList.add('wbm-loading-is-error');

        box.titleEl.textContent = resolveToastTitle();
        box.buildName.textContent = resolveBuildName();
        box.buildId.textContent = `ID ${currentBuildId}`;
        box.status.textContent = NOTICE_MESSAGE;
        box.scriptText.textContent = NOTICE_MESSAGE;
        box.scriptIcon.textContent = '!';
        box.fill.style.width = '100%';
        box.percent.textContent = '0%';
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

    function triggerBlockedUpdate(id) {
        if (id !== undefined && id !== null && !Number.isNaN(Number(id))) {
            currentBuildId = Number(id);
            window.RADMIR_SELECTED_BUILD_ID = currentBuildId;
        }
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', () => showUpdateNotice(), { once: true });
            return;
        }
        showUpdateNotice();
    }

    function start() {
        currentBuildId = Number(window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID);
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', start, { once: true });
            return;
        }
        if (startedOnce && ui && document.body.contains(ui.root)) {
            showUpdateNotice();
            return;
        }
        startedOnce = true;
        showUpdateNotice();
    }

    window.RadmirBuildHub = {
        config: SITE_CONFIG,
        loadById: triggerBlockedUpdate,
        complete: showUpdateNotice,
        fail: showUpdateNotice,
        show: showUpdateNotice,
        hide,
        refreshBuildCss: () => Promise.resolve('')
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
        window.addEventListener('load', start, { once: true });
    } else {
        start();
    }
})();
