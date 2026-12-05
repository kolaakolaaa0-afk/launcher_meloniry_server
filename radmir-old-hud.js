(() => {
    "use strict";

    if (window.__radmirOldHudLoaded) return;
    window.__radmirOldHudLoaded = true;

    const STYLE_ID = "radmir-old-hud-styles";
    const THEME_STYLE_ID = "radmir-interface-theme";
    const HUD_ID = "hud";
    const HUD_SYNC_INTERVAL_MS = 100;
    const assets = window.loaderModuleHudAssets || {};
    const preloadedWeapons = [];
    let lastSnapshot = "";
    let reportedInterfaceError = false;
    let reportedMoneyError = false;
    let reportedChatUnavailable = false;
    let nextChatAttempt = 0;

    function ensureStyleLinkOrFallback() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
            .old-hud .hidden { display: none !important; }
            #hud.old-hud { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 10; transition: opacity 0.25s ease; }
            .old-hud.hidden { display: block !important; opacity: 0; visibility: hidden; }
            body.radmir-old-hud-active #app .hud-radmir-info { display: none !important; }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function applyInterfaceTheme() {
        document.getElementById(THEME_STYLE_ID)?.remove();
        const theme = window.RADMIR_INTERFACE_THEME;
        if (!theme) return;
        let css = "";
        for (const type of ["dialog", "menu"]) {
            const colors = theme[type];
            if (!colors || !colors.enabled) continue;
            if (![colors.background, colors.accent, colors.text].every(value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value))) {
                console.error(`[RadmirOldHud] Invalid ${type} colors.`);
                continue;
            }
            if (type === "dialog") {
                const opacity = colors.opacity === undefined ? 1 : colors.opacity;
                if (typeof opacity !== "number" || !Number.isFinite(opacity) || opacity < 0 || opacity > 1) { console.error("[RadmirOldHud] Invalid dialog opacity."); continue; }
                const rgb = colors.background.match(/[0-9a-f]{2}/gi).map(value => parseInt(value, 16));
                css += `
                    html body #app .modal-container-wrapper { background: rgba(${rgb.join(", ")}, ${opacity}) !important; color: ${colors.text} !important; }
                    html body #app .modal__title, html body #app .window-table__col, html body #app .window-table__col p, html body #app .window-table__item.selected .window-table__col p { color: ${colors.text} !important; }
                    html body #app .window-table__item { background: ${colors.background} !important; color: ${colors.text} !important; }
                    html body #app .window-table__item.selected, html body #app .window-table__item:hover { background: ${colors.accent} !important; color: ${colors.text} !important; }
                `;
            } else if (colors.scope === "player-colors") {
                if (typeof colors.input !== "string" || !/^#[0-9a-f]{6}$/i.test(colors.input)) { console.error("[RadmirOldHud] Invalid player input color."); continue; }
                css += `
                    html body #app .input-field { background: ${colors.input} !important; }
                    html body #app .player-interaction__title, html body .player-interaction__title_active { color: ${colors.text} !important; }
                `;
            } else {
                const input = colors.input === undefined ? colors.background : colors.input;
                const border = colors.border === undefined ? colors.accent : colors.border;
                if (![input, border].every(value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value))) { console.error("[RadmirOldHud] Invalid menu colors."); continue; }
                css += `
                    html body #app .input-field { background: ${input} !important; }
                    html body #app .player-interaction__inner { border-color: ${border} !important; }
                    html body #app .info-card, html body #app .info-card__data { background: ${colors.background} !important; color: ${colors.text} !important; }
                    html body #app .admin-menu__item.active, html body #app .admin-menu__item.active:hover, html body #app .admin-bottom__tabs .tab.active, html body #app .admin-bottom__tabs .tab:hover, html body #app .player-interaction-favorite:hover { background: ${colors.accent} !important; color: ${colors.text} !important; }
                    html body #app .admin-menu__item.active .text, html body #app .admin-menu__item.active:hover .text, html body #app .player-interaction__title, html body .player-interaction__title_active, html body #app .info-card .text { color: ${colors.text} !important; }
                    html body #app .admin-menu__item.active svg { fill: ${colors.text} !important; }
                `;
                if (colors.imageMode === "none") css += `html body #app .player-interaction__inner { background-image: none !important; }`;
                else if (colors.imageMode === "custom") {
                    if (typeof colors.image === "string" && /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(colors.image)) css += `html body #app .player-interaction__inner { background-image: url("${colors.image}") !important; }`;
                    else console.error("[RadmirOldHud] Invalid player menu image.");
                } else if (colors.imageMode !== undefined && colors.imageMode !== "original") console.error("[RadmirOldHud] Invalid player menu image mode.");
            }
        }
        if (theme.inventoryImage) {
            if (typeof theme.inventoryImage === "string" && /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(theme.inventoryImage)) {
                css += `html body #app .inventory-main, html body #app .inventory-extra__container { background-image: url("${theme.inventoryImage}") !important; background-size: cover !important; background-position: center !important; }`;
            } else console.error("[RadmirOldHud] Invalid inventory image.");
        }
        if (!css) return;
        const style = document.createElement("style");
        style.id = THEME_STYLE_ID;
        style.textContent = css;
        (document.head || document.documentElement).appendChild(style);
    }

    function injectMarkup() {
        if (document.getElementById(HUD_ID)) return;

        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
            <div class="old-hud hidden" id="hud">
                <div class="old-top">
                    <div class="old-logo">
                        <img id="serverLogo" src="" alt="Server logo">
                        <div class="old-bonus" id="bonus">x3</div>
                    </div>
                    <div class="old-main">
                        <div class="old-params">
                            <div class="old-money">
                                <img id="cashIcon" src="" alt="">
                                <span id="radmir-old-money">2.000.000</span>
                            </div>
                            <div class="old-params__content">
                                <div class="old-param health">
                                    <img id="healthIcon" class="old-param__icon" src="" alt="">
                                    <div class="old-param__progress">
                                        <div class="old-progress__value" id="hpBar" style="width:100%">
                                            <img id="circleHealth" class="circle" src="" alt="">
                                        </div>
                                    </div>
                                    <span class="old-param__value" id="hpValue">100</span>
                                </div>
                                <div class="old-param armour">
                                    <img id="armourIcon" class="old-param__icon" src="" alt="">
                                    <div class="old-param__progress">
                                        <div class="old-progress__value" id="armourBar" style="width:50%">
                                            <img id="circleArmour" class="circle" src="" alt="">
                                        </div>
                                    </div>
                                    <span class="old-param__value" id="armourValue">50</span>
                                </div>
                                <div class="old-param hunger">
                                    <img id="hungerIcon" class="old-param__icon" src="" alt="">
                                    <div class="old-param__progress">
                                        <div class="old-progress__value" id="hungerBar" style="width:0%">
                                            <img id="circleHunger" class="circle" src="" alt="">
                                        </div>
                                    </div>
                                    <span class="old-param__value" id="hungerValue">0</span>
                                </div>
                                <div class="old-param breath" id="breath">
                                    <img id="breathIcon" class="old-param__icon" src="" alt="">
                                    <div class="old-param__progress">
                                        <div class="old-progress__value" id="breathBar" style="width:99%">
                                            <img id="circleBreath" class="circle" src="" alt="">
                                        </div>
                                    </div>
                                    <span class="old-param__value" id="breathValue">99</span>
                                </div>
                            </div>
                        </div>
                        <div class="old-weapon" id="weapon">
                            <img id="weaponBack" class="old-weapon__back" src="" alt="">
                            <img id="weaponIcon" class="old-weapon__icon" src="" alt="">
                            <div class="old-weapon__ammo">
                                <span class="old-ammo__in-clip" id="ammoClip">1</span>
                                <span class="old-ammo__total" id="ammoTotal">1</span>
                            </div>
                        </div>
                    </div>
                    <div class="old-wanted">
                        <img id="wantedBack" class="old-wanted__back" src="" alt="">
                        <div class="old-wanted__row" id="wantedRow"></div>
                    </div>
                </div>
                <div class="old-radar">
                    <div class="old-zz" id="greenZone">
                        <img id="zoneIcon" class="old-zz__icon" src="" alt="">
                    </div>
                    <div class="old-param__freeze hidden" id="freeze">
                        <img class="old-freeze__icon" id="freezeIcon" src="" alt="">
                        <span class="old-freeze__value" id="freezeValue">100</span>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper.firstElementChild);
    }

    function setImage(id, source) {
        const element = document.getElementById(id);
        if (element && source && element.getAttribute("src") !== source) element.src = source;
    }

    function preloadWeapons() {
        const sources = new Set(Object.values(assets.weapon || {}).filter(source => typeof source === "string" && source));
        for (const source of sources) {
            const image = new Image();
            image.decoding = "async";
            image.onload = () => {
                if (typeof image.decode === "function") {
                    image.decode().catch(error => console.warn("[RadmirOldHud] Failed to decode weapon image:", error));
                }
            };
            image.onerror = () => console.warn("[RadmirOldHud] Failed to preload weapon image.");
            image.src = source;
            preloadedWeapons.push(image);
        }
    }

    function loadAssets() {
        setImage("serverLogo", assets.logo?.[1]);
        setImage("cashIcon", assets.icons?.cash);
        setImage("healthIcon", assets.icons?.health);
        setImage("armourIcon", assets.icons?.armour);
        setImage("hungerIcon", assets.icons?.hunger);
        setImage("breathIcon", assets.icons?.breath);
        setImage("weaponBack", assets.icons?.weapon_back);
        setImage("wantedBack", assets.icons?.wanted_back);
        setImage("zoneIcon", assets.icons?.zone);

        setImage("circleHealth", assets.icons?.circle);
        setImage("circleArmour", assets.icons?.circle);
        setImage("circleHunger", assets.icons?.circle);
        setImage("circleBreath", assets.icons?.circle);

        setImage("weaponIcon", assets.weapon?.["0"]);
        setImage("freezeIcon", assets.icons?.freeze);
    }

    function setStat(type, value) {
        value = Math.max(0, Math.min(100, Number(value)));
        const map = {
            hp: ["hpBar", "hpValue"],
            armour: ["armourBar", "armourValue"],
            hunger: ["hungerBar", "hungerValue"],
            breath: ["breathBar", "breathValue"]
        };

        const pair = map[type];
        if (!pair) return;
        const [bar, label] = pair;
        const barEl = document.getElementById(bar);
        const labelEl = document.getElementById(label);
        if (barEl) barEl.style.width = value + "%";
        if (labelEl) labelEl.textContent = value;
    }

    function setWanted(value) {
        value = Math.max(0, Math.min(6, Number(value)));
        const row = document.getElementById("wantedRow");
        if (!row) return;
        row.innerHTML = "";

        for (let i = 0; i < 6; i++) {
            const img = document.createElement("img");
            img.className = i < value ? "old-wanted__active" : "old-wanted__inactive";
            img.src = i < value
                ? (assets.icons?.active_wanted || "")
                : (assets.icons?.inactive_wanted || "");
            row.appendChild(img);
        }
    }

    function setMoney(value) {
        let digits;
        if (typeof value === "number" && Number.isSafeInteger(value)) {
            digits = String(Math.max(0, value));
        } else if (typeof value === "string") {
            const text = value.trim();
            if (/^\d+$/.test(text)) digits = text;
            else if (/^\d{1,3}(?:[.\s,]\d{3})+$/.test(text)) digits = text.replace(/[.\s,]/g, "");
        }
        if (digits === undefined) {
            if (!reportedMoneyError) console.warn("[RadmirOldHud] Invalid money value:", value);
            reportedMoneyError = true;
            return;
        }
        reportedMoneyError = false;
        digits = digits.replace(/^0+(?=\d)/, "");
        const moneyEl = document.querySelector("#hud.old-hud #radmir-old-money");
        const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        if (moneyEl && moneyEl.textContent !== formatted) moneyEl.textContent = formatted;
    }

    function toggleBonus() {
        document.getElementById("bonus")?.classList.toggle("hidden");
    }

    function toggleGreen() {
        document.getElementById("greenZone")?.classList.toggle("hidden");
    }

    function toggleBreath() {
        document.getElementById("breath")?.classList.toggle("hidden");
    }

    function toggleFreeze() {
        document.getElementById("freeze")?.classList.toggle("hidden");
    }

    function toggleWeapon() {
        document.getElementById("weapon")?.classList.toggle("hidden");
    }

    function toggleHud() {
        document.getElementById("hud")?.classList.toggle("hidden");
    }

    function resetHud() {
        setStat("hp", 100);
        setStat("armour", 50);
        setStat("hunger", 0);
        setStat("breath", 99);
        setWanted(3);
        setMoney(2000000);

        document.getElementById("bonus")?.classList.remove("hidden");
        document.getElementById("greenZone")?.classList.remove("hidden");
        document.getElementById("breath")?.classList.remove("hidden");
        document.getElementById("freeze")?.classList.add("hidden");
        document.getElementById("weapon")?.classList.remove("hidden");
        document.getElementById("hud")?.classList.remove("hidden");
    }

    window.radmirOldHud = {
        loadAssets,
        setStat,
        setWanted,
        setMoney,
        toggleBonus,
        toggleGreen,
        toggleBreath,
        toggleFreeze,
        toggleWeapon,
        toggleHud,
        resetHud,
        dispose() {
            clearInterval(window.__radmirOldHudTimer);
            window.__radmirOldHudTimer = null;
            preloadedWeapons.length = 0;
            document.body.classList.remove("radmir-old-hud-active");
            document.getElementById(HUD_ID)?.remove();
            document.getElementById(STYLE_ID)?.remove();
            document.getElementById(THEME_STYLE_ID)?.remove();
        }
    };

    function setVisible(id, visible) {
        const element = document.getElementById(id);
        if (element) element.classList.toggle("hidden", !visible);
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = String(value);
    }

    function syncHudScaleCommand(info) {
        if (window.RADMIR_PREVIEW) return;
        const connected = window.App?.$store?.getters?.["player/isPlayerConnected"];
        if (connected === false) {
            window.__radmirHudScaleFixSent = false;
            nextChatAttempt = 0;
            return;
        }
        if (!info || (connected !== true && !(info.show && info.showBars))) return;
        if (window.__radmirHudScaleFixSent || Date.now() < nextChatAttempt) return;
        const module = typeof loaderModule !== "undefined" ? loaderModule : window.loaderModule;
        const chat = module?.game?.chat;
        const send = typeof chat?.sendInput === "function"
            ? () => chat.sendInput("/hudscalefix")
            : typeof window.sendChatInput === "function"
                ? () => window.sendChatInput("/hudscalefix")
                : null;
        if (!send) {
            if (!reportedChatUnavailable) console.warn("[RadmirOldHud] Waiting for game chat to send /hudscalefix.");
            reportedChatUnavailable = true;
            return;
        }
        try {
            send();
            window.__radmirHudScaleFixSent = true;
            reportedChatUnavailable = false;
            console.info("[RadmirOldHud] Sent /hudscalefix.");
        } catch (error) {
            console.error("[RadmirOldHud] Failed to send /hudscalefix:", error);
            nextChatAttempt = Date.now() + 5000;
        }
    }

    function syncGameHud() {
        if (window.App?.$store?.getters?.["player/isPlayerConnected"] === false) syncHudScaleCommand(null);
        if (typeof window.interface !== "function") return;
        let gameHud;
        try {
            gameHud = window.interface("Hud");
        } catch (error) {
            if (!reportedInterfaceError) {
                console.warn("[RadmirOldHud] Waiting for game HUD:", error);
                reportedInterfaceError = true;
            }
            document.body.classList.remove("radmir-old-hud-active");
            setVisible(HUD_ID, false);
            lastSnapshot = "";
            return;
        }
        if (!gameHud || !gameHud.info) {
            document.body.classList.remove("radmir-old-hud-active");
            setVisible(HUD_ID, false);
            lastSnapshot = "";
            return;
        }

        const info = gameHud.info;
        setImage("weaponIcon", assets.weapon?.[info.weapon]);
        syncHudScaleCommand(info);
        setMoney(info.money);
        const values = [info.show, info.showBars, info.health, info.armour, info.hunger, info.breath,
            info.money, info.wanted, info.weapon, info.ammoInClip, info.totalAmmo, info.isShowFreeze,
            info.freeze, gameHud.server, gameHud.bonus, gameHud.radar?.greenZone];
        const snapshot = JSON.stringify(values);
        if (snapshot === lastSnapshot && document.body.classList.contains("radmir-old-hud-active")) return;
        lastSnapshot = snapshot;

        setStat("hp", info.health);
        setStat("armour", info.armour);
        setStat("hunger", info.hunger);
        setStat("breath", info.breath);
        setWanted(info.wanted);
        setVisible(HUD_ID, Boolean(info.show));
        setVisible("breath", Number(info.breath) < 99);
        setVisible("freeze", Boolean(info.isShowFreeze));
        setVisible("greenZone", Boolean(gameHud.radar?.greenZone));
        setVisible("bonus", Number(gameHud.bonus) > 1);
        setVisible("weapon", Boolean(info.showBars));
        setText("freezeValue", `${info.freeze}%`);
        setText("ammoClip", info.ammoInClip);
        setText("ammoTotal", info.totalAmmo);
        setText("bonus", `x${gameHud.bonus}`);
        setImage("serverLogo", assets.logo?.[gameHud.server]);
        setImage("weaponIcon", assets.weapon?.[info.weapon]);
        const ammo = document.querySelector("#hud .old-weapon__ammo");
        if (ammo) ammo.classList.toggle("hidden", Number(info.weapon) < 16);
        const bars = document.querySelector("#hud .old-params__content");
        if (bars) bars.classList.toggle("hidden", !info.showBars);
        document.body.classList.add("radmir-old-hud-active");
    }

    function init() {
        ensureStyleLinkOrFallback();
        applyInterfaceTheme();
        injectMarkup();
        preloadWeapons();
        loadAssets();
        if (window.__radmirOldHudTimer) clearInterval(window.__radmirOldHudTimer);
        syncGameHud();
        window.__radmirOldHudTimer = setInterval(syncGameHud, 30);
        window.__radmirOldHudTimer = setInterval(syncGameHud, HUD_SYNC_INTERVAL_MS);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
