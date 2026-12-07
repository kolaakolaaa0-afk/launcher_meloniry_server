(() => {
    'use strict';
    if (window.__radarMenuLoaded) return;
    window.__radarMenuLoaded = true;

    const defaults = { width: 18, height: 18, shape: 'circle', x: 0, y: 0, border: 3, color: '#000000', enabled: true };
    const shapes = ['circle', 'square', 'rectangle', 'oval'];
    const shapePresets = {
        circle: { width: 18, height: 18, lift: 0 },
        square: { width: 17, height: 17, lift: 0 },
        rectangle: { width: 26, height: 18, lift: 3 },
        oval: { width: 26, height: 22, lift: 3 }
    };
    const sliders = {
        width: { min: 10, max: 35, step: 0.5, unit: ' vh' },
        height: { min: 10, max: 35, step: 0.5, unit: ' vh' },
        border: { min: 0, max: 10, step: 1, unit: ' px' }
    };
    function shapeRadius(shape) {
        return shape === 'circle' || shape === 'oval' ? '50%' : '12%';
    }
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
    let finishMoving = null;
    let syncPalette = null;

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
            Number.isInteger(value.height * 2) && shapes.includes(value.shape) &&
            ((value.shape !== 'circle' && value.shape !== 'square') || value.width === value.height) &&
            Number.isInteger(value.x) && value.x >= -50 && value.x <= 50 && Number.isInteger(value.y) && value.y >= -50 && value.y <= 50 &&
            Number.isInteger(value.border) && value.border >= 0 && value.border <= 10 && /^#[0-9a-f]{6}$/.test(value.color) && typeof value.enabled === 'boolean');
    }
    function applyStyle(settings) {
        if (!settings) {
            if (style) style.remove();
            style = null;
            return;
        }
        const radius = shapeRadius(settings.shape);
        const mapSize = Math.ceil(Math.hypot(settings.width, settings.height) * 100) / 100;
        const nextStyle = document.createElement('style');
        nextStyle.id = 'radar-map-style';
        nextStyle.textContent = `
            .hud-radmir-radar { align-items: flex-end; bottom: 4.68vh; display: flex; height: 25.93vh; justify-content: center; left: 6.58vh; position: absolute; text-align: center; width: 25.93vh; }
            .hud-radmir-radar__radar { align-items: center; display: flex; justify-content: center; position: relative; width: ${settings.width}vh !important; height: ${settings.height}vh !important; }
            .hud-hassle-radar { height: 35.65vh; left: 6.67vh; position: absolute; top: 6.57vh; transform-origin: left top; width: 35.83vh; }
            .hud-radmir-radar { left: ${9.045 + settings.x}vh !important; bottom: ${4.68 + settings.y}vh !important; width: ${settings.width}vh !important; }
            .hud-hassle-radar { left: ${6.67 + settings.x}vh !important; top: ${6.57 - settings.y}vh !important; }
            ${settings.enabled ? '' : '.hud-radmir-radar, .hud-hassle-radar { visibility: hidden !important; }'}
            .hud-radmir-radar__map_hidden, .hud-hassle-radar__map_hidden { opacity: 0; visibility: hidden; }
            .hud-radmir-radar__map, .hud-hassle-radar__map { box-sizing: border-box !important; flex-shrink: 0 !important; width: ${settings.width}vh !important; height: ${settings.height}vh !important; padding: 0 !important; position: relative !important; overflow: hidden !important; border: ${settings.border}px solid ${settings.color} !important; border-radius: ${radius} !important; }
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
        Object.keys(sliders).forEach(key => {
            const config = sliders[key];
            const slider = root.querySelector('[data-slider="' + key + '"]');
            const percent = (draft[key] - config.min) * 100 / (config.max - config.min);
            root.querySelector('[data-value="' + key + '"]').textContent = draft[key] + config.unit;
            slider.querySelector('.slider-fill').style.width = percent + '%';
            slider.querySelector('.slider-thumb').style.left = percent + '%';
            slider.setAttribute('aria-valuenow', draft[key]);
        });
        root.querySelectorAll('[data-shape]').forEach(button => {
            button.classList.toggle('active', button.dataset.shape === draft.shape);
        });
        root.querySelector('.toggle').textContent = draft.enabled ? 'Выключить радар' : 'Включить радар';
        root.querySelector('.color-value').textContent = draft.color.toUpperCase();
        root.querySelector('.color-swatch').style.background = draft.color;
        const preview = root.querySelector('.radar-preview-map');
        preview.style.width = (draft.width / 35 * 150) + 'px';
        preview.style.height = (draft.height / 35 * 150) + 'px';
        preview.style.borderRadius = shapeRadius(draft.shape);
        preview.style.border = draft.border + 'px solid ' + draft.color;
        preview.style.opacity = draft.enabled ? '1' : '0.25';
        applyStyle(draft);
    }
    function closeMenu() {
        if (!opened) return;
        if (pendingSave) { setStatus('Дождись завершения сохранения.', true); return; }
        if (finishMoving) finishMoving();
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
        syncPalette();
        updateControls();
        document.body.appendChild(root);
        try { window.setCursorStatus('RadarSettings', true); }
        catch (error) { root.remove(); applyStyle(saved); setStatus('Не удалось включить курсор: ' + error.message, true); return; }
        opened = true;
        const map = draft.enabled ? visibleMap() : document.querySelector('.hud-radmir-radar__map .hud-hassle-map, .hud-hassle-radar__map .hud-hassle-map');
        setStatus(map ? 'Настрой радар и нажми «Применить».' : 'Игровая HTML-карта не найдена. Проверь HUD.', !map);
    }
    function save() {
        if (pendingSave) return;
        if (!hasState) { setStatus('Нет связи с radar.asi. Проверь radar.log.', true); return; }
        const map = draft.enabled ? visibleMap() : document.querySelector('.hud-radmir-radar__map .hud-hassle-map, .hud-hassle-radar__map .hud-hassle-map');
        if (!map) {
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
        try { send(`/radarsave ${id} ${draft.width * 2} ${draft.height * 2} ${shapes.indexOf(draft.shape)} ${draft.x} ${draft.y} ${draft.border} ${parseInt(draft.color.slice(1), 16)} ${draft.enabled ? 1 : 0}`); }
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
            #radar-settings .field { margin:0 0 12px; } #radar-settings .field label { display:flex; justify-content:space-between; margin-bottom:4px; } #radar-settings output { color:#a99dfc; }
            #radar-settings .slider-row, #radar-settings .shapes, #radar-settings .colors { display:flex; align-items:center; }
            #radar-settings .slider-row button { width:32px; padding:3px; }
            #radar-settings .slider { position:relative; flex:1; height:24px; margin:0 10px; cursor:pointer; }
            #radar-settings .slider-track { position:absolute; left:0; right:0; top:9px; height:6px; background:#34394a; border-radius:3px; }
            #radar-settings .slider-fill { position:absolute; left:0; top:0; height:6px; background:#8072f4; border-radius:3px; }
            #radar-settings .slider-thumb { position:absolute; top:4px; margin-left:-8px; width:16px; height:16px; border-radius:50%; background:#c5bdff; }
            #radar-settings .shapes { flex-wrap:wrap; }
            #radar-settings .shapes button { width:50%; }
            #radar-settings .palette { height:70px; position:relative; cursor:crosshair; background:linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, red); }
            #radar-settings .hue { position:relative; height:18px; margin-top:6px; cursor:crosshair; background:linear-gradient(to right, red, yellow, lime, cyan, blue, magenta, red); }
            #radar-settings .palette-marker, #radar-settings .hue-marker { position:absolute; width:10px; height:10px; margin:-5px 0 0 -5px; border:2px solid white; border-radius:50%; pointer-events:none; }
            #radar-settings .color-swatch { display:inline-block; width:24px; height:18px; border:1px solid #aaa; vertical-align:middle; }
            #radar-settings button { font:inherit; cursor:pointer; color:#d8deeb; border:1px solid #31374a; background:#1b202e; border-radius:8px; padding:7px 4px; }
            #radar-settings button:hover { background:#272d40; } #radar-settings button.active { background:#302950; border-color:#8072f4; color:white; }
            #radar-drag-handle { position:fixed; z-index:2147483646; background:rgba(128,114,244,.18); border:2px dashed #c5bdff; cursor:move; box-sizing:border-box; }
            #radar-drag-done { position:fixed; z-index:2147483647; top:20px; left:40%; width:20%; padding:12px; color:white; background:#302950; border:1px solid #8072f4; cursor:pointer; }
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
        function slider(key, title) {
            const config = sliders[key];
            return `<div class="field"><label>${title}<output data-value="${key}"></output></label><div class="slider-row"><button data-adjust="${key}" data-step="-1">−</button><div class="slider" data-slider="${key}" role="slider" tabindex="0" aria-label="${title}" aria-valuemin="${config.min}" aria-valuemax="${config.max}"><div class="slider-track"><div class="slider-fill"></div></div><div class="slider-thumb"></div></div><button data-adjust="${key}" data-step="1">+</button></div></div>`;
        }
        root.innerHTML = `<div class="radar-panel"><section class="radar-main"><h2>Настройка радара</h2><p class="sub">Команда /radar · Локальный профиль</p>
            ${slider('width', 'Ширина')}${slider('height', 'Высота')}${slider('border', 'Толщина обводки')}
            <div class="field"><label>Форма</label><div class="shapes"><button data-shape="square">Квадратный</button><button data-shape="rectangle">Прямоугольный</button><button data-shape="circle">Круг</button><button data-shape="oval">Овальный</button></div></div>
            <div class="field"><label>Цвет обводки <span><span class="color-swatch"></span> <span class="color-value"></span></span></label><div class="palette"><div class="palette-marker"></div></div><div class="hue"><div class="hue-marker"></div></div></div>
            <button class="reset">По умолчанию</button></section><aside class="radar-side"><p class="caption">ПРЕДПРОСМОТР</p><div class="radar-preview"><div class="radar-preview-map"></div></div><div class="radar-status" role="status"></div><div class="actions"><button class="move">Переместить мышкой</button><button class="toggle"></button><button class="apply">Применить</button><button class="cancel">Отмена / Закрыть</button></div></aside></div>`;
        function adjust(key, delta) {
            const config = sliders[key];
            draft[key] = Math.max(config.min, Math.min(config.max, draft[key] + delta * config.step));
            if ((draft.shape === 'circle' || draft.shape === 'square') && (key === 'width' || key === 'height')) draft[key === 'width' ? 'height' : 'width'] = draft[key];
            updateControls();
        }
        root.querySelectorAll('[data-adjust]').forEach(button => button.addEventListener('click', () => {
            adjust(button.dataset.adjust, Number(button.dataset.step));
        }));
        let dragging = null;
        function moveSlider(event) {
            if (!dragging) return;
            const config = sliders[dragging.dataset.slider];
            const rect = dragging.getBoundingClientRect();
            if (!rect.width) return;
            const fraction = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            const key = dragging.dataset.slider;
            draft[key] = Math.round((config.min + fraction * (config.max - config.min)) / config.step) * config.step;
            if ((draft.shape === 'circle' || draft.shape === 'square') && (key === 'width' || key === 'height')) draft[key === 'width' ? 'height' : 'width'] = draft[key];
            updateControls();
        }
        root.querySelectorAll('[data-slider]').forEach(element => {
            element.addEventListener('mousedown', event => { dragging = element; moveSlider(event); event.preventDefault(); });
            element.addEventListener('keydown', event => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { adjust(element.dataset.slider, -1); event.preventDefault(); }
                if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { adjust(element.dataset.slider, 1); event.preventDefault(); }
            });
        });
        document.addEventListener('mousemove', moveSlider);
        document.addEventListener('mouseup', () => { dragging = null; });
        root.querySelectorAll('[data-shape]').forEach(button => button.addEventListener('click', () => {
            const preset = shapePresets[button.dataset.shape];
            draft.y = Math.max(-50, Math.min(50, draft.y + preset.lift - shapePresets[draft.shape].lift));
            draft.shape = button.dataset.shape;
            draft.width = preset.width;
            draft.height = preset.height;
            updateControls();
        }));
        let hue = 0, saturation = 1, brightness = 1, colorDrag = null;
        const palette = root.querySelector('.palette');
        function showPalette() {
            palette.style.background = 'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(' + hue + ',100%,50%))';
            const marker = root.querySelector('.palette-marker');
            marker.style.left = (saturation * 100) + '%'; marker.style.top = ((1 - brightness) * 100) + '%';
            const hueMarker = root.querySelector('.hue-marker');
            hueMarker.style.left = (hue / 360 * 100) + '%'; hueMarker.style.top = '50%';
        }
        syncPalette = function () {
            const rgb = [1, 3, 5].map(i => parseInt(draft.color.substr(i, 2), 16) / 255);
            const max = Math.max(...rgb), min = Math.min(...rgb), delta = max - min;
            brightness = max; saturation = max ? delta / max : 0;
            if (!delta) hue = 0;
            else if (max === rgb[0]) hue = 60 * (((rgb[1] - rgb[2]) / delta + 6) % 6);
            else if (max === rgb[1]) hue = 60 * ((rgb[2] - rgb[0]) / delta + 2);
            else hue = 60 * ((rgb[0] - rgb[1]) / delta + 4);
            showPalette();
        };
        function selectColor(event) {
            if (!colorDrag) return;
            const rect = colorDrag.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
            if (colorDrag === palette) { saturation = x; brightness = 1 - y; } else hue = x * 360;
            const f = n => { const k = (n + hue / 60) % 6; return brightness - brightness * saturation * Math.max(0, Math.min(k, 4 - k, 1)); };
            draft.color = '#' + [f(5), f(3), f(1)].map(n => Math.round(n * 255).toString(16).padStart(2, '0')).join('');
            showPalette();
            updateControls();
        }
        [palette, root.querySelector('.hue')].forEach(element => element.addEventListener('mousedown', event => { colorDrag = element; selectColor(event); event.preventDefault(); }));
        document.addEventListener('mousemove', selectColor);
        document.addEventListener('mouseup', () => { colorDrag = null; });
        root.querySelector('.toggle').addEventListener('click', () => { draft.enabled = !draft.enabled; updateControls(); });
        let moveHandle = null, moveDone = null, moveOrigin = null, moveTarget = null, moveFrame = null;
        let originalPosition = null;
        function restorePosition() {
            if (!moveTarget || !originalPosition) return;
            Object.keys(originalPosition).forEach(key => {
                const original = originalPosition[key];
                if (original.value) moveTarget.style.setProperty(key, original.value, original.priority);
                else moveTarget.style.removeProperty(key);
            });
            originalPosition = null;
        }
        function flushMovement() {
            moveFrame = null;
            if (!moveOrigin || !moveHandle || !moveTarget) return;
            if (!document.documentElement.contains(moveTarget)) {
                finishMoving(); setStatus('Радар исчез во время перемещения.', true); return;
            }
            const mobile = moveTarget.classList.contains('hud-hassle-radar');
            moveTarget.style.setProperty('left', ((mobile ? 6.67 : 9.045) + draft.x) + 'vh', 'important');
            moveTarget.style.setProperty(mobile ? 'top' : 'bottom', ((mobile ? 6.57 - draft.y : 4.68 + draft.y)) + 'vh', 'important');
            moveHandle.style.left = (moveOrigin.left + (draft.x - moveOrigin.dx) * moveOrigin.pixelsPerVh) + 'px';
            moveHandle.style.top = (moveOrigin.top - (draft.y - moveOrigin.dy) * moveOrigin.pixelsPerVh) + 'px';
        }
        function endMovement() {
            if (moveFrame !== null) { cancelAnimationFrame(moveFrame); flushMovement(); }
            if (!moveOrigin) return;
            restorePosition();
            moveOrigin = null;
            applyStyle(draft);
        }
        finishMoving = function () {
            if (!moveHandle) return;
            endMovement();
            moveHandle.remove(); moveDone.remove(); moveHandle = null; moveDone = null; moveTarget = null;
            root.style.display = ''; updateControls();
        };
        root.querySelector('.move').addEventListener('click', () => {
            const map = draft.enabled && visibleMap();
            if (!map) { setStatus('Включи радар перед перемещением.', true); return; }
            const target = map.closest('.hud-radmir-radar, .hud-hassle-radar');
            if (!target) { setStatus('Контейнер радара не найден.', true); return; }
            moveTarget = target;
            root.style.display = 'none';
            moveHandle = document.createElement('div'); moveHandle.id = 'radar-drag-handle';
            moveDone = document.createElement('button'); moveDone.id = 'radar-drag-done'; moveDone.textContent = 'Готово — вернуться в меню';
            const rect = map.parentElement.getBoundingClientRect();
            moveHandle.style.left = rect.left + 'px'; moveHandle.style.top = rect.top + 'px';
            moveHandle.style.width = rect.width + 'px'; moveHandle.style.height = rect.height + 'px';
            document.body.appendChild(moveHandle); document.body.appendChild(moveDone);
            moveHandle.addEventListener('mousedown', event => {
                const targetRect = moveTarget.getBoundingClientRect();
                const scale = moveTarget.offsetWidth ? targetRect.width / moveTarget.offsetWidth : 1;
                const handleRect = moveHandle.getBoundingClientRect();
                if (!window.innerHeight || !scale) { setStatus('Не удалось определить масштаб радара.', true); return; }
                const vertical = moveTarget.classList.contains('hud-hassle-radar') ? 'top' : 'bottom';
                originalPosition = {};
                ['left', vertical].forEach(key => { originalPosition[key] = { value: moveTarget.style.getPropertyValue(key), priority: moveTarget.style.getPropertyPriority(key) }; });
                moveOrigin = { x: event.clientX, y: event.clientY, dx: draft.x, dy: draft.y, left: handleRect.left, top: handleRect.top, pixelsPerVh: window.innerHeight * scale / 100 };
                event.preventDefault();
            });
            moveDone.addEventListener('click', finishMoving);
        });
        document.addEventListener('mousemove', event => {
            if (!moveOrigin || !moveHandle) return;
            draft.x = Math.max(-50, Math.min(50, Math.round(moveOrigin.dx + (event.clientX - moveOrigin.x) / moveOrigin.pixelsPerVh)));
            draft.y = Math.max(-50, Math.min(50, Math.round(moveOrigin.dy - (event.clientY - moveOrigin.y) / moveOrigin.pixelsPerVh)));
            if (moveFrame === null) moveFrame = requestAnimationFrame(flushMovement);
        });
        document.addEventListener('mouseup', endMovement);
        root.querySelector('.reset').addEventListener('click', () => { draft = { ...defaults }; syncPalette(); updateControls(); });
        root.querySelector('.apply').addEventListener('click', save);
        root.querySelector('.cancel').addEventListener('click', closeMenu);
        document.addEventListener('keydown', event => {
            if (opened && event.key === 'Escape') {
                event.preventDefault(); event.stopImmediatePropagation();
                if (moveHandle) finishMoving(); else closeMenu();
            }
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
                if (ok && settings && Object.keys(defaults).every(key => settings[key] === pending.settings[key])) {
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
