(() => {
    const DEFAULT_BUILD_ID = 1;

    const BUILDS = [
        { id: 1, name: 'Build #1', url: '' },
        { id: 2, name: 'Build #2', url: 'https://example.com/build-2.js' },
        { id: 3, name: 'Build #3', url: 'https://example.com/build-3.js' },
        { id: 4, name: 'Build #4', url: 'https://example.com/build-4.js' },
        { id: 5, name: 'Build #5', url: 'https://example.com/build-5.js' }
    ];

    const AUTO_HIDE_MS = 2600;
    let ui = null;
    let hideTimer = null;

    function ensureUi() {
        if (ui && document.body?.contains(ui.root)) return ui;

        if (!document.getElementById('rm-hub-css')) {
            const style = document.createElement('style');
            style.id = 'rm-hub-css';
            style.textContent = `
                #rm-hub-box {
                    position: fixed;
                    right: 18px;
                    bottom: 18px;
                    min-width: 220px;
                    max-width: 300px;
                    padding: 11px 14px;
                    border-radius: 12px;
                    background: rgba(15, 16, 19, 0.82);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border: 1px solid rgba(255, 159, 67, 0.35);
                    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
                    color: #f4f4f5;
                    font-family: Segoe UI, system-ui, sans-serif;
                    font-size: 13px;
                    z-index: 2147483647;
                    transition: opacity 0.25s ease, transform 0.25s ease;
                }
                #rm-hub-box.is-hide {
                    opacity: 0;
                    transform: translateY(8px);
                    pointer-events: none;
                }
                .rm-hub-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-bottom: 8px;
                }
                .rm-hub-title {
                    font-weight: 600;
                    color: #ff9f43;
                    letter-spacing: 0.2px;
                }
                .rm-hub-status {
                    font-size: 12.5px;
                    color: #e4e4e7;
                }
                .rm-hub-status.is-ok { color: #4ade80; }
                .rm-hub-status.is-err { color: #f87171; font-weight: 600; }
                .rm-hub-bar {
                    height: 3px;
                    border-radius: 99px;
                    background: rgba(255, 255, 255, 0.08);
                    overflow: hidden;
                    margin-top: 8px;
                }
                .rm-hub-fill {
                    height: 100%;
                    width: 0%;
                    background: linear-gradient(90deg, #ff8c00, #ff9f43);
                    transition: width 0.25s ease;
                }
            `;
            (document.head || document.documentElement).appendChild(style);
        }

        const root = document.createElement('div');
        root.id = 'rm-hub-box';
        root.innerHTML = `
            <div class="rm-hub-top">
                <span class="rm-hub-title" id="rm-hub-name">RADMIR</span>
            </div>
            <div class="rm-hub-status" id="rm-hub-status">Загрузка...</div>
            <div class="rm-hub-bar"><div class="rm-hub-fill" id="rm-hub-fill"></div></div>
        `;

        (document.body || document.documentElement).appendChild(root);

        ui = {
            root,
            nameEl: root.querySelector('#rm-hub-name'),
            statusEl: root.querySelector('#rm-hub-status'),
            fillEl: root.querySelector('#rm-hub-fill')
        };
        return ui;
    }

    function setState(title, text, mode, pct) {
        const box = ensureUi();
        clearTimeout(hideTimer);
        box.root.classList.remove('is-hide');

        if (title) box.nameEl.textContent = title;
        box.statusEl.textContent = text;
        box.statusEl.className = 'rm-hub-status' + (mode ? ` is-${mode}` : '');
        if (typeof pct === 'number') {
            box.fillEl.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        }
    }

    function autoHide(delay = AUTO_HIDE_MS) {
        clearTimeout(hideTimer);
        if (delay <= 0) return;
        hideTimer = setTimeout(() => {
            ui?.root.classList.add('is-hide');
        }, delay);
    }

    function loadById(id) {
        const item = BUILDS.find((b) => Number(b.id) === Number(id));
        if (!item) {
            setState('RADMIR', 'Невозможно подгрузить', 'err', 100);
            return;
        }

        setState(item.name, 'Загрузка...', '', 35);

        document.querySelectorAll('script[data-rm-build="1"]').forEach((el) => el.remove());

        const url = typeof item.url === 'string' ? item.url.trim() : '';
        if (!url) {
            setTimeout(() => {
                setState(item.name, 'Готово', 'ok', 100);
                autoHide();
            }, 300);
            return;
        }

        const sep = url.includes('?') ? '&' : '?';
        const s = document.createElement('script');
        s.src = `${url}${sep}v=${Date.now()}`;
        s.async = false;
        s.dataset.rmBuild = '1';

        s.onload = () => {
            setState(item.name, 'Готово', 'ok', 100);
            autoHide();
        };

        s.onerror = () => {
            setState(item.name, 'Невозможно подгрузить', 'err', 100);
        };

        (document.head || document.documentElement).appendChild(s);
        setState(item.name, 'Загрузка...', '', 70);
    }

    window.RadmirBuildHub = { builds: BUILDS, loadById };

    const run = () => {
        ensureUi();
        loadById(window.RADMIR_SELECTED_BUILD_ID ?? DEFAULT_BUILD_ID);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
    } else {
        run();
    }
})();
