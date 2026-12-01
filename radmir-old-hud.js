(() => {
    "use strict";

    if (window.__radmirOldHudLoaded) return;
    window.__radmirOldHudLoaded = true;

    const STYLE_ID = "radmir-old-hud-styles";
    const HUD_ID = "hud";
    const assets = window.loaderModuleHudAssets || {};

    function ensureStyleLinkOrFallback() {
        const hasExternalCss = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
            .some((el) => (el.getAttribute("href") || "").includes("radmir-old-hud.css"));
        if (hasExternalCss || document.getElementById(STYLE_ID)) return;

        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
            .hidden { display: none !important; }
            .old-hud { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 10; transition: opacity 0.25s ease; }
            .old-hud.hidden { display: block !important; opacity: 0; visibility: hidden; }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function injectMarkup() {
        if (document.getElementById(HUD_ID)) return;

        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
            <div class="old-hud" id="hud">
                <div class="old-top">
                    <div class="old-logo">
                        <img id="serverLogo" src="" alt="Server logo">
                        <div class="old-bonus" id="bonus">x3</div>
                    </div>
                    <div class="old-main">
                        <div class="old-params">
                            <div class="old-money">
                                <img id="cashIcon" src="" alt="">
                                <span id="money">2.000.000</span>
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
        if (element && source) element.src = source;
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
        const amount = Math.max(0, Number(value) || 0);
        const moneyEl = document.getElementById("money");
        if (moneyEl) {
            moneyEl.textContent = amount.toLocaleString("ru-RU").replace(/\s/g, ".");
        }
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
        resetHud
    };

    function init() {
        ensureStyleLinkOrFallback();
        injectMarkup();
        loadAssets();
        setWanted(3);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
