(() => {
    'use strict';
    if (window.__radarMenuLoaded) return;
    window.__radarMenuLoaded = true;

    const defaults = { width: 21, height: 21, shape: 'circle' };
    const shapes = ['circle', 'rounded', 'square'];
    let saved = null;
    let draft = { ...defaults };
    let opened = false;
    let lastSignal = 0;
    let hasState = false;
    let requestId = 0;
    let pendingSave = null;
    let polling = false;
    let errorCount = 0;
    let root;
    let style;
    let toastTimer;

    function setStatus(message, error = false) {
        if (root) {
            const status = root.querySelector('.radar-status');
            status.textContent = message;
            status.classList.toggle('error', error);
            if (error && !opened) {
                let toast = document.getElementById('radar-error');
                if (!toast) {
                    toast = document.createElement('div');
                    toast.id = 'radar-error';
                    toast.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;padding:12px 16px;background:#231b25;color:#ff9b9b;border:1px solid #b25464;border-radius:8px;font:14px "Radar Open Sans", "Hassle Open Sans", sans-serif;pointer-events:none';
                    document.body.appendChild(toast);
                }
                toast.textContent = '[RADAR] ' + message;
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => toast.remove(), 6000);
            }
        }
        if (error) console.error('[RADAR]', message);
    }
    function validSettings(value) {
        return value === null || (value && Number.isFinite(value.width) && value.width >= 10 && value.width <= 35 &&
            Number.isInteger(value.width * 2) && Number.isFinite(value.height) && value.height >= 10 && value.height <= 35 &&
            Number.isInteger(value.height * 2) && shapes.includes(value.shape));
    }
    function applyStyle(settings) {
        if (!settings) {
            if (style) style.remove();
            style = null;
            return;
        }
        const radius = settings.shape === 'circle' ? '50%' : settings.shape === 'rounded' ? '16%' : '0';
        const mapSize = Math.ceil(Math.hypot(settings.width, settings.height) * 100) / 100;
        const nextStyle = document.createElement('style');
        nextStyle.id = 'radar-map-style';
        nextStyle.textContent = `
            .hud-radmir-radar { align-items: flex-end; bottom: 4.68vh; display: flex; height: 25.93vh; justify-content: center; left: 6.58vh; position: absolute; text-align: center; width: 25.93vh; }
            .hud-radmir-radar__radar { align-items: center; display: flex; justify-content: center; position: relative; width: ${settings.width}vh !important; height: ${settings.height}vh !important; }
            .hud-hassle-radar { height: 35.65vh; left: 6.67vh; position: absolute; top: 6.57vh; transform-origin: left top; width: 35.83vh; }
            .hud-radmir-radar__map_hidden, .hud-hassle-radar__map_hidden { opacity: 0; visibility: hidden; }
            .hud-radmir-radar__map, .hud-hassle-radar__map { box-sizing: border-box !important; flex-shrink: 0 !important; width: ${settings.width}vh !important; height: ${settings.height}vh !important; padding: 0 !important; position: relative !important; overflow: hidden !important; border-radius: ${radius} !important; }
            .hud-radmir-radar__map .hud-hassle-map, .hud-hassle-radar__map .hud-hassle-map { align-items: center; display: flex; justify-content: center; position: absolute !important; width: ${mapSize}vh !important; height: ${mapSize}vh !important; left: 50% !important; top: 50% !important; margin-left: -${mapSize / 2}vh !important; margin-top: -${mapSize / 2}vh !important; border-radius: 0 !important; }
            .hud-hassle-map .map-mask, .hud-hassle-map .tiles-container, .hud-hassle-map .gang-zones, .hud-hassle-map .gang-zones__wrapper, .hud-hassle-map .markers-container, .hud-hassle-map .nearby-players-container { align-items: center; display: flex; justify-content: center; position: absolute; }
            .hud-hassle-map .map-mask { height: 100%; overflow: hidden; width: 100%; z-index: 0; }
            .hud-hassle-map .tile { background-size: cover; height: 256px; position: absolute; width: 256px; }
            .hud-hassle-map .route { height: 6144px; position: absolute; width: 6144px; }
            .hud-hassle-map .gang-zones__wrapper { transform: scaleY(-1); }
            .hud-hassle-map .gang-zones__item { opacity: .4; position: absolute; }
            .hud-hassle-map .markers-container, .hud-hassle-map .nearby-players-container { z-index: 99; }
            .hud-hassle-map .marker, .hud-hassle-map .nearby-player { position: absolute; }
            .hud-hassle-map .marker-icon { background-size: cover; height: 32px; width: 32px; }
            .hud-hassle-map .marker-checkpoint { background: #c30202; border: 3px solid #000; height: 18px; left: 50%; position: absolute; top: 50%; transform: translate(-50%, -50%); width: 18px; }
            .hud-hassle-map .nearby-player-icon { background: #000; border: 1px solid #000; height: 15px; opacity: 1; width: 15px; }
            .hud-hassle-map .player-icon { position: relative; z-index: 99; }
            .hud-hassle-map .player-icon img { height: 48px; width: 48px; }
            .hud-radmir-radar__map .hud-hassle-map .map-mask, .hud-hassle-radar__map .hud-hassle-map .map-mask { box-sizing: border-box !important; border: 0 !important; border-radius: 0 !important; }
            .hud-radmir-radar__map .hud-radmir-radar__radar-border, .hud-radmir-radar__radar > .hud-radmir-radar__radar-border_new-year, .hud-hassle-radar__map .hud-hassle-radar__map-new-year-border { display: none !important; }
            .hud-radmir-radar__map::after, .hud-hassle-radar__map::after { content: ''; position: absolute; left: 0; right: 0; top: 0; bottom: 0; border: 3px solid #000; border-radius: inherit; box-sizing: border-box; pointer-events: none; z-index: 100; }
        `;
        document.head.appendChild(nextStyle);
        if (style) style.remove();
        style = nextStyle;
    }
    function visibleMap() {
        const maps = document.querySelectorAll('.hud-radmir-radar__map .hud-hassle-map, .hud-hassle-radar__map .hud-hassle-map');
        for (const map of maps) {
            let node = map;
            let visible = true;
            while (node && node.nodeType === 1) {
                const computed = window.getComputedStyle(node);
                if (computed.display === 'none' || computed.visibility === 'hidden' || parseFloat(computed.opacity) === 0) {
                    visible = false;
                    break;
                }
                node = node.parentElement;
            }
            const rect = map.getBoundingClientRect();
            if (visible && rect.width > 0 && rect.height > 0) return map;
        }
        return null;
    }
    function updateControls() {
        root.querySelector('[data-value="width"]').textContent = draft.width + ' vh';
        root.querySelector('[data-value="height"]').textContent = draft.height + ' vh';
        root.querySelectorAll('[data-shape]').forEach(button => {
            button.classList.toggle('active', button.dataset.shape === draft.shape);
        });
        const preview = root.querySelector('.radar-preview-map');
        preview.style.width = (draft.width / 35 * 170) + 'px';
        preview.style.height = (draft.height / 35 * 170) + 'px';
        preview.style.borderRadius = draft.shape === 'circle' ? '50%' : draft.shape === 'rounded' ? '16%' : '0';
        applyStyle(draft);
    }
    function closeMenu() {
        if (!opened) return;
        if (pendingSave) { setStatus('Дождись завершения сохранения.', true); return; }
        opened = false;
        root.remove();
        applyStyle(saved);
        try { window.setCursorStatus('RadarSettings', false); }
        catch (error) { console.error('[RADAR] Не удалось освободить курсор:', error); }
    }
    function openMenu() {
        if (opened) { closeMenu(); return; }
        if (typeof window.setCursorStatus !== 'function') {
            setStatus('Курсор ещё не готов. Войди на сервер и повтори /radar.', true);
            return;
        }
        if ((typeof window.isOpenedChat === 'function' && window.isOpenedChat()) || window.cursorStatus) {
            setStatus('Сначала закрой чат или другое окно.', true);
            return;
        }
        draft = { ...(saved || defaults) };
        updateControls();
        document.body.appendChild(root);
        try { window.setCursorStatus('RadarSettings', true); }
        catch (error) { root.remove(); applyStyle(saved); setStatus('Не удалось включить курсор: ' + error.message, true); return; }
        opened = true;
        const map = visibleMap();
        setStatus(map ? 'Настрой форму и нажми «Применить».' : 'Игровая HTML-карта скрыта или не найдена. Проверь HUD.', !map);
    }
    function save() {
        if (pendingSave) return;
        if (!hasState) { setStatus('Нет связи с radar.asi. Проверь radar.log.', true); return; }
        if (!visibleMap()) {
            setStatus('Игровая HTML-карта скрыта или не найдена. Настройки не сохранены.', true);
            return;
        }
        const module = typeof loaderModule !== 'undefined' ? loaderModule : window.loaderModule;
        const chat = module && module.game && module.game.chat;
        const send = chat && typeof chat.sendInput === 'function' ? command => chat.sendInput(command) :
            typeof window.sendChatInput === 'function' ? command => window.sendChatInput(command) : null;
        if (!send) { setStatus('Не найден API чата для сохранения. Проверь совместимость клиента.', true); return; }
        requestId = (requestId % 2147483646) + 1;
        const id = requestId;
        pendingSave = { id, settings: { ...draft }, timer: null };
        pendingSave.timer = setTimeout(() => {
            if (pendingSave && pendingSave.id === id) {
                pendingSave = null;
                setStatus('Нет подтверждения от radar.asi. Проверь radar.log.', true);
            }
        }, 5000);
        setStatus('Сохранение в radar-settings.json...');
        try { send(`/radarsave ${id} ${draft.width * 2} ${draft.height * 2} ${shapes.indexOf(draft.shape)}`); }
        catch (error) {
            clearTimeout(pendingSave.timer);
            pendingSave = null;
            setStatus('Не удалось отправить настройки: ' + error.message, true);
        }
    }
    function init() {
        const css = document.createElement('style');
        css.textContent = `
            @font-face { font-family: 'Radar Open Sans'; src: url('./assets/HassleOpenSans-Regular.ttf') format('truetype'); font-style: normal; font-weight: 400; }
            #radar-settings { position:fixed; left:0; right:0; top:0; bottom:0; z-index:2147483646; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.52); font:14px 'Radar Open Sans','Hassle Open Sans',sans-serif; color:#f2f4f8; pointer-events:auto; }
            #radar-settings * { box-sizing:border-box; font-family:'Radar Open Sans','Hassle Open Sans',sans-serif !important; }
            #radar-settings .radar-panel { width:740px; max-width:95vw; max-height:95vh; overflow:auto; border:1px solid #303546; border-radius:14px; background:#12151e; box-shadow:0 20px 70px rgba(0,0,0,.7); display:flex; }
            #radar-settings .radar-main, #radar-settings .radar-side { padding:24px; }
            #radar-settings .radar-main { width:60%; } #radar-settings .radar-side { width:40%; background:#0f121a; border-left:1px solid #282d3c; }
            #radar-settings h2 { margin:0 0 4px; font-size:20px; } #radar-settings .sub { color:#8f96a8; font-size:12px; margin:0 0 25px; }
            #radar-settings .field { margin:0 0 24px; } #radar-settings .field label { display:flex; justify-content:space-between; margin-bottom:12px; } #radar-settings output { color:#a99dfc; }
            #radar-settings .adjust, #radar-settings .shapes { display:flex; }
            #radar-settings .adjust button { width:50%; } #radar-settings .shapes button { width:33.33%; }
            #radar-settings button { font:inherit; cursor:pointer; color:#d8deeb; border:1px solid #31374a; background:#1b202e; border-radius:8px; padding:11px 6px; }
            #radar-settings button:hover { background:#272d40; } #radar-settings button.active { background:#302950; border-color:#8072f4; color:white; }
            #radar-settings .radar-preview { height:195px; display:flex; align-items:center; justify-content:center; border-radius:10px; background:#151924; border:1px solid #292e3c; }
            #radar-settings .radar-preview-map { display:flex; align-items:center; justify-content:center; overflow:hidden; background:linear-gradient(135deg,#455a73,#334152 45%,#294b42 46%,#3f5b50); border:2px solid #9a8eff; transition:width .1s,height .1s,border-radius .1s; }
            #radar-settings .radar-preview-map:after { content:'▲'; color:#fff; font-size:18px; text-shadow:0 1px 5px #000; }
            #radar-settings .caption { color:#8f96a8; margin:0 0 10px; font-size:12px; }
            #radar-settings .radar-status { min-height:50px; color:#8f96a8; font-size:12px; margin:15px 0; } #radar-settings .radar-status.error { color:#ff8585; }
            #radar-settings .actions button { display:block; width:100%; margin-bottom:8px; } #radar-settings .apply { background:#6c5ce7; border-color:#6c5ce7; color:white; } #radar-settings .apply:hover { background:#8072f4; }
        `;
        document.head.appendChild(css);
        root = document.createElement('div');
        root.id = 'radar-settings';
        root.innerHTML = `<div class="radar-panel"><section class="radar-main"><h2>Настройка радара</h2><p class="sub">Команда /radar · Локальный профиль</p>
            <div class="field"><label>Ширина <output data-value="width"></output></label><div class="adjust"><button data-adjust="width" data-step="-1">−</button><button data-adjust="width" data-step="1">+</button></div></div>
            <div class="field"><label>Высота <output data-value="height"></output></label><div class="adjust"><button data-adjust="height" data-step="-1">−</button><button data-adjust="height" data-step="1">+</button></div></div>
            <div class="field"><label>Форма</label><div class="shapes"><button data-shape="circle">Круг</button><button data-shape="rounded">Скруглённый</button><button data-shape="square">Квадрат</button></div></div>
            <button class="reset">По умолчанию</button></section><aside class="radar-side"><p class="caption">ПРЕДПРОСМОТР</p><div class="radar-preview"><div class="radar-preview-map"></div></div><div class="radar-status" role="status"></div><div class="actions"><button class="apply">Применить</button><button class="cancel">Отмена / Закрыть</button></div></aside></div>`;
        root.querySelectorAll('[data-adjust]').forEach(button => button.addEventListener('click', () => {
            const key = button.dataset.adjust;
            draft[key] = Math.max(10, Math.min(35, draft[key] + Number(button.dataset.step) * 0.5));
            updateControls();
        }));
        root.querySelectorAll('[data-shape]').forEach(button => button.addEventListener('click', () => {
            draft.shape = button.dataset.shape; updateControls();
        }));
        root.querySelector('.reset').addEventListener('click', () => { draft = { ...defaults }; updateControls(); });
        root.querySelector('.apply').addEventListener('click', save);
        root.querySelector('.cancel').addEventListener('click', closeMenu);
        document.addEventListener('keydown', event => {
            if (opened && event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeMenu(); }
        }, true);
        applyStyle(saved);
        let pendingTimer = null;
        window.__radarSignal = (value, settings, request, ok) => {
            if (!Number.isInteger(value) || value < 0 || !Number.isInteger(request) || request < 0 || typeof ok !== 'boolean' || !validSettings(settings)) {
                setStatus('Некорректный ответ radar.asi. Проверь radar.log.', true);
                return;
            }
            if (!hasState) {
                hasState = true;
                saved = settings;
                requestId = request;
                lastSignal = value;
                if (!opened) applyStyle(saved);
                return;
            }
            if (pendingSave && request === pendingSave.id) {
                const pending = pendingSave;
                clearTimeout(pending.timer);
                pendingSave = null;
                if (ok && settings && settings.width === pending.settings.width && settings.height === pending.settings.height && settings.shape === pending.settings.shape) {
                    saved = settings;
                    if (opened) closeMenu(); else applyStyle(saved);
                } else setStatus('Не удалось сохранить radar-settings.json. Проверь radar.log.', true);
            }
            if (value === lastSignal) return;
            if (value < lastSignal) {
                lastSignal = value;
                clearTimeout(pendingTimer);
                saved = settings;
                requestId = request;
                if (!opened) applyStyle(saved);
                return;
            }
            lastSignal = value;
            clearTimeout(pendingTimer);
            let attempts = 0;
            function openAfterChat() {
                if (!opened && typeof window.isOpenedChat === 'function' && window.isOpenedChat() && attempts++ < 30) {
                    pendingTimer = setTimeout(openAfterChat, 100);
                } else openMenu();
            }
            openAfterChat();
        };
        function poll() {
            if (polling) return;
            polling = true;
            const script = document.createElement('script');
            let done = false;
            const timer = setTimeout(() => finish(false), 5000);
            function finish(ok) {
                if (done) return;
                done = true;
                clearTimeout(timer);
                script.remove();
                polling = false;
                if (ok) errorCount = 0;
                else if (++errorCount === 1) setStatus('Нет связи с radar.asi: radar-signal.js недоступен.', true);
            }
            script.onload = () => finish(true);
            script.onerror = () => finish(false);
            script.src = './radar-signal.js?t=' + Date.now();
            document.head.appendChild(script);
        }
        poll();
        setInterval(poll, 350);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
