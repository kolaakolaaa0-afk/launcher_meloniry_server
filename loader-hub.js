(() => {
    const DEFAULT_BUILD_ID = 1;

    const BUILDS = [
        {
            id: 1,
            name: 'Сборка #1 (без ссылки)',
            url: '' // Пустая ссылка — подгруз и вывод статуса на экран всё равно идут
        },
        {
            id: 2,
            name: 'Drift / Handling Pack',
            url: 'https://example.com/radmir-pack/builds/build-2.js'
        },
        {
            id: 3,
            name: 'HUD & Interface Pack',
            url: 'https://example.com/radmir-pack/builds/build-3.js'
        },
        {
            id: 4,
            name: 'Media / Recording Pack',
            url: 'https://example.com/radmir-pack/builds/build-4.js'
        },
        {
            id: 5,
            name: 'Performance / Lite Pack',
            url: 'https://example.com/radmir-pack/builds/build-5.js'
        }
    ];

    const AUTO_HIDE_MS = 4000;
    let ui = null;
    let hideTimer = null;

    function ensureUi() {
        if (ui && document.body?.contains(ui.root)) return ui;

        if (!document.getElementById('radmir-hub-style')) {
            const style = document.createElement('style');
            style.id = 'radmir-hub-style';
            style.textContent = `
                #radmir-hub-ui {
                    position: fixed;
                    right: 18px;
                    bottom: 18px;
                    width: 360px;
                    max-width: calc(100vw - 36px);
                    background: rgba(16, 17, 20, 0.94);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 140, 0, 0.55);
                    border-radius: 10px;
                    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
                    color: #f3f4f6;
                    font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
                    font-size: 12.5px;
                    z-index: 2147483647;
                    overflow: hidden;
                    transition: opacity 0.25s ease, transform 0.25s ease;
                }
                #radmir-hub-ui.is-hidden {
                    opacity: 0;
                    transform: translateY(10px);
                    pointer-events: none;
                }
                .rh-head {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 9px 12px;
                    background: rgba(255, 140, 0, 0.14);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    font-weight: 700;
                    color: #ff9f43;
                }
                .rh-close {
                    background: none;
                    border: none;
                    color: #94a3b8;
                    font-size: 16px;
                    line-height: 1;
                    cursor: pointer;
                }
                .rh-close:hover { color: #fff; }
                .rh-bar-wrap {
                    height: 3px;
                    background: rgba(255, 255, 255, 0.08);
                }
                .rh-bar {
                    height: 100%;
                    width: 0%;
                    background: linear-gradient(90deg, #ff8c00, #ff9f43);
                    transition: width 0.25s ease;
                }
                .rh-log {
                    padding: 8px 12px 10px;
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    max-height: 185px;
                    overflow-y: auto;
                }
                .rh-row {
                    display: flex;
                    gap: 7px;
                    align-items: flex-start;
                    line-height: 1.35;
                    word-break: break-word;
                }
                .rh-icon { font-weight: 700; flex: 0 0 auto; }
                .rh-ok .rh-icon { color: #22c55e; }
                .rh-err .rh-icon { color: #ef4444; }
                .rh-info .rh-icon { color: #ff9f43; }
                .rh-err .rh-msg { color: #fca5a5; }
            `;
            (document.head || document.documentElement).appendChild(style);
        }

        const root = document.createElement('div');
        root.id = 'radmir-hub-ui';
        root.innerHTML = `
            <div class="rh-head">
                <span>RADMIR BUILD HUB</span>
                <button class="rh-close" id="rh-close" title="Скрыть">×</button>
            </div>
            <div class="rh-bar-wrap"><div class="rh-bar" id="rh-bar"></div></div>
            <div class="rh-log" id="rh-log"></div>
        `;

        (document.body || document.documentElement).appendChild(root);
        root.querySelector('#rh-close').addEventListener('click', () => {
            root.classList.add('is-hidden');
        });

        ui = {
            root,
            log: root.querySelector('#rh-log'),
            bar: root.querySelector('#rh-bar')
        };
        return ui;
    }

    function show() {
        const box = ensureUi();
        clearTimeout(hideTimer);
        box.root.classList.remove('is-hidden');
    }

    function scheduleHide(keepOpen) {
        clearTimeout(hideTimer);
        if (keepOpen || AUTO_HIDE_MS <= 0) return;
        hideTimer = setTimeout(() => {
            ui?.root.classList.add('is-hidden');
        }, AUTO_HIDE_MS);
    }

    function pushStatus(msg, type = 'info') {
        const box = ensureUi();
        show();

        const row = document.createElement('div');
        row.className = `rh-row rh-${type}`;

        const icon = type === 'ok' ? '✓' : type === 'err' ? '✕' : '•';
        row.innerHTML = `<span class="rh-icon">${icon}</span><span class="rh-msg"></span>`;
        row.querySelector('.rh-msg').textContent = msg;

        box.log.appendChild(row);
        while (box.log.children.length > 7) {
            box.log.firstElementChild.remove();
        }
        box.log.scrollTop = box.log.scrollHeight;
    }

    function setProgress(pct) {
        const box = ensureUi();
        box.bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    }

    function loadById(buildId) {
        const targetId = Number(buildId);
        const item = BUILDS.find((b) => Number(b.id) === targetId);

        if (!item) {
            setProgress(0);
            pushStatus(`Сборка с id=${buildId} не найдена в списке`, 'err');
            scheduleHide(true);
            return;
        }

        setProgress(25);
        pushStatus(`Загрузка сборки [#${item.id}] ${item.name}...`, 'info');

        document.querySelectorAll('script[data-radmir-active-build="1"]').forEach((el) => el.remove());

        const cleanUrl = typeof item.url === 'string' ? item.url.trim() : '';

        // Если ссылка пустая — всё равно идём по сценарию подгруза и выводим статусы на экран
        if (!cleanUrl) {
            setProgress(65);
            pushStatus(`Ссылка не задана — выполняю локальный/пустой подгруз "${item.name}"`, 'info');

            setTimeout(() => {
                setProgress(100);
                pushStatus(`Загрузка сборки "${item.name}" завершена (без внешнего URL)`, 'ok');
                scheduleHide(false);
            }, 350);
            return;
        }

        const sep = cleanUrl.includes('?') ? '&' : '?';
        const script = document.createElement('script');
        script.src = `${cleanUrl}${sep}t=${Date.now()}`;
        script.async = false;
        script.dataset.radmirActiveBuild = '1';

        script.onload = () => {
            setProgress(100);
            pushStatus(`Загрузка сборки "${item.name}" завершена`, 'ok');
            scheduleHide(false);
        };

        script.onerror = () => {
            setProgress(100);
            pushStatus(`Ошибка загрузки сборки "${item.name}"`, 'err');
            scheduleHide(true);
        };

        (document.head || document.documentElement).appendChild(script);
        setProgress(65);
    }

    window.RadmirBuildHub = {
        builds: BUILDS,
        loadById,
        status: pushStatus
    };

    const start = () => {
        ensureUi();
        const selectedId = window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID;
        loadById(selectedId);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
