(() => {
    "use strict";

    if (window.__radmirOldHudLoaded) return;
    window.__radmirOldHudLoaded = true;

    const STYLE_ID = "radmir-old-hud-styles";
    const HUD_ID = "hud";

    const FREEZE_ICON_SVG = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzgiIGhlaWdodD0iNDIiIHZpZXdCb3g9IjAgMCAzOCA0MiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGc+PHBhdGggZD0iTTM3LjMxMyAyMi45NDZDMzYuODU0IDIyLjE1MiAzNS44MzcgMjEuODc5IDM1LjA0MiAyMi4zMzhMMjkuOTM5IDI1LjI4NUwyMi4zNzEgMjAuOTE0TDI5LjkzOSAxNi41NDRMMzUuMDQyIDE5LjQ4OUMzNS4zMDUgMTkuNjQgMzUuNTkgMTkuNzEyIDM1Ljg3MiAxOS43MTJDMzYuNDQ1IDE5LjcxMiAzNy4wMDUgMTkuNDE0IDM3LjMxMiAxOC44ODFDMzcuNzcxIDE4LjA4NyAzNy40OTkgMTcuMDcgMzYuNzA0IDE2LjYxMkwzMy4yNjQgMTQuNjI1TDM2LjQ5NSAxMi43NTlDMzcuMjkgMTIuMyAzNy41NiAxMS4yODQgMzcuMTAzIDEwLjQ4OUMzNi42NDQgOS42OTQgMzUuNjI3IDkuNDIyIDM0LjgzMiA5Ljg4MUwzMS42MDEgMTEuNzQ3VjcuNzczQzMxLjYwMSA2Ljg1NiAzMC44NTcgNi4xMTEgMjkuOTM5IDYuMTExQzI5LjAyMSA2LjExMSAyOC4yNzkgNi44NTUgMjguMjc5IDcuNzczVjEzLjY2NkwyMC43MDkgMTguMDM2VjkuMjk2TDI1LjgxMyA2LjM1QzI2LjYwOCA1Ljg5MiAyNi44NzkgNC44NzUgMjYuNDIxIDQuMDgxQzI1Ljk2MSAzLjI4NiAyNC45NDUgMy4wMTQgMjQuMTUgMy40NzNMMjAuNzA5IDUuNDU5VjEuNzI3QzIwLjcwOSAwLjgwOSAxOS45NjYgMC4wNjUgMTkuMDQ4IDAuMDY1QzE4LjEzMSAwLjA2NSAxNy4zODcgMC44MDkgMTcuMzg3IDEuNzI3VjUuNDU5TDEzLjk0NiAzLjQ3M0MxMy4xNTMgMy4wMTQgMTIuMTM1IDMuMjg1IDExLjY3NSA0LjA4MUMxMS4yMTggNC44NzUgMTEuNDg4IDUuODkyIDEyLjI4NCA2LjM1TDE3LjM4NyA5LjI5NlYxOC4wMzZMOS44MTY5OSAxMy42NjZMOS44MTg5OCA3Ljc3M0M5LjgxODk4IDYuODU2IDkuMDc1OTkgNi4xMTEgOC4xNTY5OSA2LjExMUM3LjIzODk5IDYuMTExIDYuNDk2OTkgNi44NTUgNi40OTY5OSA3Ljc3M0w2LjQ5NTk4IDExLjc0N0wzLjI2NDk4IDkuODgxQzIuNDY4OTggOS40MjIgMS40NTE5OCA5LjY5NCAwLjk5Mzk4NCAxMC40ODhDMC41MzU5ODQgMTEuMjgzIDAuODA3OTg1IDEyLjI5OSAxLjYwMjk5IDEyLjc1OEw0LjgzMzk4IDE0LjYyNUwxLjM5Mjk5IDE2LjYxMkMwLjU5Njk4NiAxNy4wNyAwLjMyNTk4NiAxOC4wODcgMC43ODI5ODYgMTguODgxQzEuMDkxOTkgMTkuNDEzIDEuNjUwOTkgMTkuNzEyIDIuMjI2OTkgMTkuNzEyQzIuNTA3OTkgMTkuNzEyIDIuNzkxOTkgMTkuNjQgMy4wNTQ5OSAxOS40ODlMOC4xNTc5OSAxNi41NDRMMTUuNzMzIDIwLjkxN0w4LjE2ODk4IDI1LjI4NUwzLjA2Njk5IDIyLjMzOEMyLjI3MTk5IDIxLjg3OSAxLjI1Mjk4IDIyLjE1MiAwLjc5Mzk4NCAyMi45NDZDMC4zMzQ5ODQgMjMuNzQxIDAuNjA2OTg1IDI0Ljc1NyAxLjQwMTk5IDI1LjIxNkM0Ljg0NDk5IDI3LjIwMiAxLjYxMjk4IDI5LjA2OSAwLjgxNTk4NCAyOS41MjlDMC41NDM5ODYgMzAuNTQ4IDEuMDAzOTkgMzEuMzM5IDEuMzEyOTkgMzEuODcyIDMuMDEyOTkgMzIuMDk4IDMuMjc0OTkgMzEuOTQ3TDYuNTA1OTkgMzAuMDhWMzQuMDU1QzYuNTA1OTkgMzQuOTczIDcuMjQ5OTggMzUuNzE1IDguMTY3OTggMzUuNzE1QzkuMDg0OTggMzUuNzE1IDkuODI4OTggMzQuOTczIDkuODI4OTggMzQuMDU1VjI4LjE2MUwxNy4zOTcgMjMuNzkxVjMyLjUzMUwxMi4yOTQgMzUuNDc4QzExLjQ5OSAzNS45MzcgMTEuMjI3IDM2Ljk1MyAxMS42ODYgMzcuNzQ4QzExLjk5NCAzOC4yNzkgMTIuNTUyIDM4LjU3OCAxMy4xMjUgMzguNTc4QzEzLjQwOCAzOC41NzggMTMuNjkxIDM4LjUwNyAxMy45NTQgMzguMzU1TDE3LjM5NCAzNi4zNjdWNDAuMTAxQzE3LjM5NCA0MS4wMTkgMTguMTQgNDEuNzYxIDE5LjA1NiA0MS43NjFDMTkuOTc0IDQxLjc2MSAyMC43MTYgNDEuMDE5IDIwLjcxNiA0MC4xMDFWMzYuMzY3TDI0LjE1OCAzOC4zNTVDMjQuNDIgMzguNTA1IDI0LjcwNyAzOC41NzggMjQuOTg3IDM4LjU3OEMyNS41NjEgMzguNTc4IDI2LjExOSAzOC4yNzkgMjYuNDI2IDM3Ljc0OEMyNi44ODUgMzYuOTUzIDI2LjYxNCAzNS45MzcgMjUuODE5IDM1LjQ3OEwyMC43MTUgMzIuNTMxVjIzLjc5N0wyOC4yNzggMjguMTYxVjM0LjA1NUMyOC4yNzggMzQuOTczIDI5LjAyIDM1LjcxNSAyOS45MzggMzUuNzE1QzMwLjg1NiAzNS43MTUgMzEuNiAzNC45NzMgMzEuNiAzNC4wNTVWMzAuMDhMMzQuODMxIDMxLjk0N0MzNS4wOTQgMzIuMDk3IDM1LjM3OCAzMi4xNjkgMzUuNjYgMzIuMTY5QzM2LjIzNCAzMi4xNjkgMzYuNzkzIDMxLjg3MiAzNy4wOTkgMzEuMzM5QzM3LjU1OCAzMC41NDQgMzcuMjg3IDI5LjUyOSAzNi40OTIgMjkuMDY5TDMzLjI2MiAyNy4yMDJMMzYuNzAxIDI1LjIxNkMzNy40OTkgMjQuNzU3IDM3Ljc3MSAyMy43NDEgMzcuMzEzIDIyLjk0NloiIGZpbGw9IiNDM0U2RkYiLz48L2c+PC9zdmc+";

    if (!window.loaderModuleHudAssets || typeof window.loaderModuleHudAssets !== "object") {
        window.loaderModuleHudAssets = {
            weapon: { "0": "" },
            logo: { "1": "" },
            icons: {
                active_wanted: "",
                inactive_wanted: "",
                cash: "",
                health: "",
                armour: "",
                hunger: "",
                breath: "",
                circle: "",
                weapon_back: "",
                wanted_back: "",
                zone: ""
            },
            speedometer: { main: "" }
        };
    }
    const assets = window.loaderModuleHudAssets;

    const CSS = `
                @font-face {
          font-family: 'GothamPro Light';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_light.ttf') format('truetype');
          font-weight: 300;
          font-style: normal;
        }
        
        @font-face {
          font-family: 'GothamPro Light Italic';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_lightitalic.ttf') format('truetype');
          font-weight: 300;
          font-style: italic;
        }
        
        @font-face {
          font-family: 'GothamPro Regular';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro.ttf') format('truetype');
          font-weight: 400;
          font-style: normal;
        }
        
        @font-face {
          font-family: 'GothamPro Italic';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_italic.ttf') format('truetype');
          font-weight: 400;
          font-style: italic;
        }
        
        @font-face {
          font-family: 'GothamPro Medium';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_medium.ttf') format('truetype');
          font-weight: 500;
          font-style: normal;
        }
        
        @font-face {
          font-family: 'GothamPro Medium Italic';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_mediumitalic.ttf') format('truetype');
          font-weight: 500;
          font-style: italic;
        }
        
        @font-face {
          font-family: 'GothamPro Bold';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_bold.ttf') format('truetype');
          font-weight: 700;
          font-style: normal;
        }
        
        @font-face {
          font-family: 'GothamPro Bold Italic';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_bolditalic.ttf') format('truetype');
          font-weight: 700;
          font-style: italic;
        }
        
        @font-face {
          font-family: 'GothamPro Black';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_black.ttf') format('truetype');
          font-weight: 900;
          font-style: normal;
        }
        
        @font-face {
          font-family: 'GothamPro Black Italic';
          src: url('https://raw.githubusercontent.com/Fonts-Limit/Fonts/main/gothampro_blackitalic.ttf') format('truetype');
          font-weight: 900;
          font-style: italic;
        }
        
        html,
        body,
        #app {
          min-height: 100vh;
          background-color: #121212 !important;
        }
        
        /* ----------всплывающиещя окна---------- */
        #app .modal-container-wrapper {
          border: 0;
          background-image: url(
         /* background-size: 100%;*/
          background-size: cover;
          box-shadow: none;
          transform: scale(.8);
          border-radius: 2vh;
          background-blend-mode: darken; /* или darken */
          background-position: center;
          background: rgba(15, 15, 15, 0.85);
          backdrop-filter: blur(6px);
        }
        
        #app .modal-container {
          border: none;
          background: 0 0;
        }
        
        #app .modal__pattern-wrapper,
        #app .inventory-main__after,
        #app .inventory-main__before {
          display: none;
        }
        
        #app .modal__title {
          font-family: "Open Sans", var(--fallback-font);
          font-style: normal;
          letter-spacing: normal;
          text-transform: none;
          font-weight: 600;
          font-size: 2vh;
          border-bottom: 1px solid #616161ff;
          padding-bottom: 1.5vh;
        }
        #app .window-table__item {
          height: 4.3vh;
          color: #fff;
          border-radius: 2vh;
          border: none;
          background: #616161ff;
          box-shadow: none;
          transition: .25s;
        }
        
        #app .input-field_hoverable:hover,
        #app .window-table__item:hover {
          background: #616161ff;
        }
        
        #app .window-table__item.selected {
          background: #fff;
          color: #616161ff;
          transition: .25s;
        }
        
        #app .window-table__col {
          font-size: 1.55vh;
        }
        
        /* ----------админ-меню ---------- */
        #app .admin-menu__item.active .text,
        #app .window-table__item.selected .window-table__col p,
        .admin-menu__item.active:hover .text {
          color: #616161ff !important;
        }
        
        /* ---------- Взаимодействие игрока---------- */
        #app .player-interaction__title,
        .player-interaction__title_active {
          color: #fff !important;
        }
        #app .input-field {
          border: none;
          background: rgba(97, 97, 97, 1);
          box-shadow: none;
          transition: .25s;
        }
        
        /* ---------- HUD---------- */
        .old-hud {
          color: #fff;
          width: 100vw;
          height: 100vh;
          position: relative;
        }
        
        .hud-hassle-map .map-mask {
          border: 10px solid #000;
        }
        
        /* ---------- Логотип---------- */
        .old-top {
          position: absolute;
          right: 1vw;
          top: 3vh;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        
        .old-logo {
          position: relative;
          margin-bottom: 3vh;
        }
        
        .old-logo img {
          width: 20vh;
          height: 6vh;
          margin-right: 2vh;
          transform-origin: top right;
        }
        
        .old-bonus {
          position: absolute;
          right: 1.2vw;
          top: 4vh;
          width: 2.96vh;
          height: 2.96vh;
          border-radius: 10vh;
          background: radial-gradient(93.1% 93.1% at 126.72% 6.9%, #616161ff 0, #eb00ff00 100%),
                      linear-gradient(129.39deg, #616161ff 30.88%, #313131ff 98.06%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'GothamPro Black';
          font-weight: 900;
          font-size: 1.3vh;
        }
        
        /* ---------- Основные блоки---------- */
        .old-main,
        .old-money,
        .old-wanted__row {
          align-items: center;
          display: flex;
        }
        
        .old-main {
          margin-top: .46vh;
          margin-right: 3.46vh;
        }
        
        .old-weapon {
          width: 16.6vh;
          height: 16.6vh;
          position: relative;
          display: flex;
          justify-content: flex-end;
          margin-left: -0.93vh;
          margin-right: .46vh;
        }
        
        .old-weapon__back {
          position: absolute;
          right: -1.4vh;
          top: -1.6vh;
          z-index: -1;
        }
        
        .old-weapon__icon {
          width: 37vh;
          height: 16.6vh;
        }
        
        .old-weapon__ammo {
          position: absolute;
          bottom: 5vh;
          right: 5vh;
          display: flex;
          align-items: flex-end;
        }
        
        .old-ammo__in-clip,
        .old-param__icon {
          margin-right: 1.11vh;
        }
        .old-ammo__in-clip {
          font-family: 'GothamPro Black Italic';
          font-weight: 900;
          font-style: italic;
          font-size: 2.31vh;
          line-height: 1;
          text-shadow: 0 0 .46vh #00000080;
        }
        
        .old-ammo__total {
          font-family: 'GothamPro Light Italic';
          font-weight: 300;
          font-style: italic;
          font-size: 1.67vh;
          text-shadow: 0 0 .46vh #000000b3;
        }
        .old-params {
          height: 13.5vh;
          position: relative;
          z-index: 1;
        }
        
        .old-money {
          justify-content: flex-end;
          font-family: "GothamPro Black Italic";
          font-weight: 900;
          font-style: italic;
          font-size: 2.59vh;
          text-shadow: 0 0 .46vh #00000080;
        }
        
        .old-money img {
          width: 2.5vh;
          height: 2.5vh;
          margin-right: 1.2vh;
        }
        
        .old-params__content {
          margin-top: 1vh;
        }
        
        .old-param {
          display: flex;
          align-items: center;
          margin-top: .95vh;
        }
        
        .old-param.health {
          margin-top: 0;
          margin-left: 1.85vh;
        }
        
        .old-param.armour,
        .old-param__value {
          margin-left: .93vh;
        }
        
        .old-param__progress,
        .old-progress__value {
          width: 9.26vh;
          height: .46vh;
          background-color: #0000004d;
          border-radius: .46vh;
        }
        
        .old-progress__value {
          display: flex;
          justify-content: flex-end;
        }
        
        .old-progress__value .circle {
          width: .85vh;
          height: .93vh;
          margin-top: -0.23vh;
          margin-right: -0.28vh;
        }
        
        .old-param__value {
          font-family: "GothamPro Light Italic";
          font-weight: 300;
          font-style: italic;
          width: 3.24vh;
          font-size: 1.67vh;
          text-shadow: 0 0 .46vh #000000b3;
        }
        
        .old-freeze__value {
          font-family: "GothamPro Black";
          font-weight: 900;
          color: #c3e6ff;
          text-shadow: 0 0 2vh #000;
          font-size: 2vh;
        }
        
        .old-param.hunger {
          margin-left: .09vh;
        }
        
        .old-param.breath {
          margin-left: -1vh;
          margin-top: 1.5vh;
        }
        .old-param.health .old-progress__value {
          background-color: #ed2e2e;
          box-shadow: #ed2e2e80 0 0 .46vh 0;
        }
        
        .old-param.armour .old-progress__value {
          background-color: #526ee6;
          box-shadow: #526ee680 0 0 .46vh 0;
        }
        
        .old-param.hunger .old-progress__value {
          background-color: #ff872e;
          box-shadow: #ff892e4d 0 0 .46vh 0;
        }
        
        .old-param.breath .old-progress__value {
          background-color: #fff;
          box-shadow: #ffffff80 0 0 .46vh 0;
        }
        .old-param.health .old-param__icon { width: 1.4vh; height: 1.2vh; }
        .old-param.armour .old-param__icon { width: 1.4vh; height: 1.4vh; }
        .old-param.hunger .old-param__icon { width: .9vh; height: 1.4vh; }
        .old-param.breath .old-param__icon { width: .85vh; height: .95vh; }
        .old-wanted {
          position: relative;
          margin-right: 6vh;
          margin-top: -1.6vh;
        }
        
        .old-wanted__back {
          position: absolute;
          right: -1.2vh;
          top: -0.66vh;
          z-index: -1;
        }
        
        .old-wanted__row > img {
          width: 1.35vw;
          height: 2vh;
          padding: .19vh .28vh;
        }
        
        .old-hud__wanted--always-show .old-wanted__inactive {
          opacity: .3;
        }
        .old-radar {
          position: absolute;
          left: 6.58vh;
          bottom: 4.68vh;
          width: 26.93vh;
          height: 25.93vh;
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }
        .old-zz {
          position: absolute;
          left: -4.8vh;
          bottom: .5vh;
        }
        
        .old-zz__icon { width: 3.5vh; height: 4.5vh; }
        
        .old-param__freeze {
          position: absolute;
          bottom: -3vh;
          left: -4.5vh;
          display: flex;
          align-items: center;
        }
        
        .old-freeze__icon {
          width: 2.4vh;
          height: 2.6vh;
          margin-right: .9vh;
          filter: drop-shadow(0 0 1vh #000);
        }
        
        /* ---------- Чат---------- */
        #app .radmir-chat-input__input input {
            color: #fff !important
        }
        
        #app .radmir-chat-input__input-lang {
            padding: 0 .463vh .3704vh;
            color: #fff !important;
            border-left: .18vh solid #616161ff
        }
        
        #app .radmir-chat:before {
            width: 70vw !important;
            background: linear-gradient(148deg, #616161ff 10%, #616161ff 50%) !important
        }
        
        #app .radmir-chat-input__input {
            border-radius: .8333vh;
            background-color: #616161ff;
            border: .18vh solid #cdcdcd;
            padding: 0 .93vh !important
        }
        
        #app .radmir-chat_inactive {
            opacity: 1 !important
        }
        
        /* ---------- Админка и нижние вкладки ---------- */
        #app .admin-menu__item.active,
        .admin-menu__item.active:hover {
          background: #fff !important;
        }
        
        #app .admin-bottom__tabs .tab.active,
        body .admin-bottom__tabs .tab:hover {
          background: #fff !important;
          color: #616161ff;
        }
        
        .admin-menu__item.active svg,
        .admin-menu__item.active:hover img,
        .admin-menu__item.active:hover svg .admin-menu__item.active img {
          fill: #616161ff !important;
        }
        
        /* ---------- Админ-инфо / данные ---------- */
        #app .admin-bottom__data .data-name .id {
          background: #616161ff;
          color: #fff;
        }
        
        #app .admin-info__head .data-meta {
          color: silver;
        }
        #app .controls-button {
          border-radius: .5vh;
        }
        
        /* ---------- Инвентарь---------- */
        #app .inventory-extra__container,
        #app .inventory-main {
          padding: 2vh;
          background: rgb(91, 91, 91, 1); /*цвет инвентаря*/
          border-radius: 1.1vh;
          border: 0;
        }
        
        #app .inventory-player {
          border: none;
        }
        
        #app .inventory-extra {
          margin-bottom: 0;
        }
        
        #app .inventory__container,
        #app .inventory__controls {
          justify-content: center;
        }
        
        #app .inventory-capacity,
        #app .inventory-container__box {
          border-radius: .8vh;
          border: .1vh solid #616161ff;
          background: radial-gradient(#00000003, #616161ff 150%);
        }
        
        #app .inventory-container__slot {
          border-radius: .8vh;
          background: radial-gradient(#00000003, #616161ff);
        }
        
        #app .inventory-capacity__bar__fill,
        #app .inventory-wear__bar__fill {
          border-radius: 1vh;
        }
        
        #app .inventory-wear__bar {
          bottom: .8vh;
        }
        
        #app .inventory-extra__content {
          padding-bottom: .833vw;
        }
        
        #app .inventory-container__slot:before {
          border-radius: .8vh;
          border: .1vh solid #f4f1e1;
          background: radial-gradient(#00000003, #ffffffcc 150%);
        }
        
        .inventory-container__info__container {
          border: none !important;
          padding-top: .8vh !important;
          background: rgb(91, 91, 91, 1) !important;
          border-radius: 1.1vh !important;
          overflow: hidden;
        }
        
        .inventory-item-value,
        .inventory-wear {
          height: 4vh !important;
          border-radius: .8vh !important;
          border: .1vh solid #424242ff !important;
          background: radial-gradient(#00000003, #3d3d3dff) !important;
        }
        
        #app .inventory-action__modal {
          padding: 2vh;
          background: rgb(91, 91, 91, 1);
          border-radius: 1.1vh;
        }
        
        #app .inventory-action__item__icon {
          border-radius: .8vh;
        }
        
        #app .inventory-wear__content {
          margin: .5vh 1vh 0;
        }
        
        #app .inventory-item-value {
          padding: 0 2vh;
        }
        
        #app .inventory-container__count,
        #app .inventory-container__slot-image {
          z-index: 1;
        }
        
        #app .inventory-container__actions {
          border-bottom-left-radius: .8vh;
          border-bottom-right-radius: .8vh;
          overflow: hidden;
        }
        
        /* ---------- Взаимодействие с игроком---------- */
        #app .player-interaction__inner {
           background-image: url(
                       background-size: 180%;
            background-position: center;
            background-repeat: no-repeat;
            overflow: hidden;;
          border: .09vh solid #4242428c;
        }
        #app .inventory-main__before,
        #app .inventory-main__after {
            display: none !important;
        }
        #app .inventory-main {
            background-image: url(
                        background-size: 160%;
            background-position: center;
            background-repeat: no-repeat;
            border-radius: 1vh;
            overflow: hidden;
        }
        
        #app .inventory-extra__container {
            background-image: url(
                        background-size: 350%;
            background-position: center;
            background-repeat: no-repeat;
            border-radius: 1vh;
            overflow: hidden;
        }
        #app .inventory-main,
        #app .inventory-extra__container {
            border-radius: 1vh;
            overflow: hidden;
        }
        #app .player-interaction-favorite,
        #app .player-interaction-layer,
        #app .player-interaction__container {
          background-image: url(
          
          background-size: 100%;
        }
        
        #app .info-card,
        #app .info-card__data {
          background: rgb(91, 91, 91, 1);
        }
        
        #app .player-interaction__icon,
        .player-interaction__icon_active {
          fill: white !important;
        }
        
        .player-interaction__container::after,
        .player-interaction__container::before {
          display: none !important;
        }
        
        #app .player-interaction-favorite:hover {
          background-image: url(
          background-size: 100%;
        }
        
        #app .info-card__data {
          border-radius: 31px;
        }
        
        #app .info-card .text {
          color: #cfcfcf;
        }
        
        /* ----------табло капта---------- */
        #app .capture-table {
          background: #616161ff;
          box-shadow: 0 0 5vh 0 #616161ff;
          border-radius: 1vh;
          transform: scale(.9);
          padding: 1.5vh 1.8vh;
        }
        
        #app .capture-table__col-kills,
        #app .capture-table__col-kills.my,
        #app .capture-table__timer {
          background: #616161ff;
          color: #fff;
          font-style: normal;
          font-weight: 900;
          font-size: 1.8vh;
          font-family: 'GothamPro Bold';
          border-radius: .5vh;
        }
        
        #app .capture-table {
            background: #424242ff;
            box-shadow: 0 0 5vh 0 #616161ff;
            border-radius: 1vh;
            transform: scale(.9);
            padding: 1.5vh 1.8vh;
        }
        
        #app .capture-table__col-kills,
        #app .capture-table__col-kills.my,
        #app .capture-table__timer {
            background: #272727;
            color: #fff;
            font-style: normal;
            font-weight: 900;
            font-size: 1.8vh;
            font-family: 'GothamPro Bold';
            border-radius: .5vh;
        }
        
        #app .capture-table__timer {
            width: 7.5vh;
            height: 3.7vh;
        }
        
        #app .capture-table__col-kills {
            margin: 0;
            width: 3.5vh;
            height: 3.5vh;
        }
        
        #app .capture-table__col .name {
            font-family: 'GothamPro Bold';
            font-style: normal;
            font-weight: 700;
            text-transform: none;
        }
        
        #app .capture-table__col-kills.my {
            margin-right: 1.3vh;
            margin-left: 0 !important;
            background: none;
        }
        
        #app .capture-table__col-kills {
            margin-left: 1.3vh;
            background: none;
        }
        
        \/* ----------окно авторизациции--------- */
        
          #app .authorization {
            background: 0 0
        }
        
        #app .authorization__gradient {
            background: linear-gradient(69.28deg, #1414148f 26.1%, #14141400 94.95%)
        }
        
        #app .login-auth:before,
        #app .login-code:before,
        #app .registration:before {
            content: "";
            background-image: url(oneas-img/interfaces/bg-state-1.png);
            background-size: cover;
            width: 100vw;
            height: 100vh;
            position: absolute;
            top: 0;
            left: 0;
            z-index: -1
        }
        
        #app .registration:before {
            background-image: url(oneas-img/interfaces/bg-state-2.png)
        }
        
        #app .login-head__subtitle {
            color: transparent;
            opacity: 1
        }
        
        #app .login-auth .login-head__subtitle:before {
            content: "BACK TO RADMIR";
            display: block;
            width: 60vh;
            font-size: 5.74vh;
            font-weight: 900;
            line-height: 100%;
            color: #fff;
            position: relative;
            padding-bottom: 4.48vh;
            font-style: normal;
            font-family: var(--font-famaly-all)
        }
        
        #app .login-auth .login-head__subtitle:after {
            content: "";
            width: 9.72vh;
            height: .93vh;
            border-radius: .74vh;
            background: #fff;
            display: block
        }
        
        #app .authorization-field,
        #app .login-head__username {
            height: 4.63vh;
            box-sizing: border-box;
            border: .19vh solid #ffffff91;
            border-radius: .74vh;
            color: #ffffffd6;
            font-size: 1.3vh;
            width: 46.48vh;
            position: relative;
            font-weight: 400;
            background: #00000054;
            font-family: var(--font-famaly-all)
        }
        
        #app .login-auth .authorization-field,
        #app .login-auth .login-head__username {
            margin-top: 7.89vh
        }
        
        #app .authorization-field__box,
        #app .login-head__username {
            padding: .5vh 1.67vh .4vh
        }
        
        #app .authorization-field__box {
            border: none
        }
        
        #app .authorization-field__icon,
        #app .authorization-field__lang {
            right: 1.5vh
        }
        
        #app .authorization-field__input {
            color: #ffffffd6 !important;
            font-size: 1.3vh;
            border: none !important;
            font-family: var(--font-famaly-all);
            padding-bottom: 0
        }
        
        #app .authorization-field__input-placeholder {
            opacity: 0
        }
        
        .login-form__suggestion-wrapper .login-form-push {
            background-color: var(--bg-60);
            border-radius: 1vh
        }
        
        .login-form__suggestion-wrapper .login-form-push:before {
            border-right-width: 1.11vh;
            border-right-style: solid;
            border-right-color: var(--bg-60);
            left: .05vh;
            top: 0;
            opacity: 1
        }
        
        #app .login-form__button,
        #app .registration-bonuses__button,
        #app .registration-form__button,
        #app .registration-personalization__button {
            padding: 0 4.63vh;
            height: 6.11vh;
            border-radius: .74vh;
            line-height: 6.11vh;
            font-size: 2.04vh;
            font-weight: 500;
            width: 17vh;
            text-transform: inherit
        }
        
        #app .registration-personalization__button {
            width: 24vh
        }
        
        #app .registration-bonuses__button {
            width: 36vh
        }
        
        #app .registration-bonuses__button-background,
        #app .registration-form__button-background {
            border-radius: .74vh
        }
        
        #app .login-form,
        #app .registration-bonuses,
        #app .registration-form,
        #app .registration-personalization {
            width: 46.48vh
        }
        
        #app .registration-personalization-switcher__button {
            width: 6.11vh;
            height: 6.11vh;
            box-sizing: border-box;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: .74vh;
            cursor: pointer;
            margin-left: 1.11vh;
            transition-duration: .25s;
            padding: 0
        }
        
        #app .registration-personalization-switcher__icon {
            width: 2vh;
            height: 2vh;
            margin: 0;
            fill: white
        }
        
        #app .registration-personalization-switcher>div.registration-personalization-switcher__button:first-child {
            border: .19vh solid #527ff1;
            background: 0 0;
            margin: 0
        }
        
        #app .registration-personalization-switcher>div.registration-personalization-switcher__button_active:first-child {
            background: #527ff1 !important
        }
        
        #app .registration-personalization-switcher>div.registration-personalization-switcher__button:last-child {
            border: .19vh solid #3a3a3aff;
            background: 0 0
        }
        
        #app .registration-personalization-switcher>div.registration-personalization-switcher__button_active:last-child {
            background: #4d4d4dff !important
        }
        
        #app .registration-personalization-item {
            width: 13.33vh;
            height: 16.85vh;
            border-radius: .74vh;
            border: .19vh solid #ffffff69;
            background: 0 0
        }
        
        #app .registration-personalization-item:hover {
            border: .19vh solid #fff;
            background: 0 0 !important
        }
        
        #app .registration-personalization-item_active {
            border: .19vh solid #ffb200 !important;
            background: 0 0 !important
        }
        
        #app .authorization-field:before,
        #app .login-head__username:before {
            content: "enter login";
            position: absolute;
            left: 0;
            top: -3vh;
            font-size: 1.67vh;
            line-height: 100%;
            color: #ffffffb3;
            background: 0 0;
            width: 100%;
            margin-bottom: 1.11vh;
            height: auto
        }
        
        #app .login-auth .authorization-field:before {
            content: "enter password"
        }
        
        #app .login-code .authorization-field:before {
            content: "enter the value"
        }
        
        #app .registration-bonuses .authorization-field:before {
            content: "Enter the invitee's nickname (or skip)"
        }
        
        #app .registration-form>div:first-child .authorization-field:before {
            content: "enter e-mail*"
        }
        
        #app .registration-form>div:nth-child(2) .authorization-field:before {
            content: "Create a password (min. 6 characters)"
        }
        
        #app .registration-form>div:nth-child(3) .authorization-field:before {
            content: "Repeat the password"
        }
        
        #app .authorization .login {
            margin-top: -10vh;
            margin-left: 10vh
        }
        
        #app .registration {
            margin-left: 10vh
        }
        
        #app .registration__title {
            color: #fff
        }
        
        #app .registration__title-icon {
            display: none
        }
        
        #app .registration .authorization-field {
            margin-top: 6vh
        }
        
        #app .registration-personalization-container {
            width: 100%;
            margin-top: 2vh
        }
        
        #app .registration-personalization-switcher {
            margin-top: 2vh
        }
        
        #app .registration-form__confirm {
            align-items: flex-start;
            flex-direction: column
        }
        
        #app .login-auth .login-head {
            margin: 0
        }
        #app .radmir-chat_opened .radmir-chat__before { opacity: .5 !important; }
        #app .radmir-chat-input__input { background: rgb(0 0 0 / 80%) !important; border-radius: 11px !important; }
        
        #app .modal-backdrop,
        #app .modal-mask,
        #app .modal-overlay {
          background: rgba(0, 0, 0, 0.65) !important;
          backdrop-filter: blur(4px);
        }
    `;

    function injectStyles() {
        const target = document.head || document.documentElement;
        if (!target) return;
        let style = document.getElementById(STYLE_ID);
        if (!style) {
            style = document.createElement("style");
            style.id = STYLE_ID;
            target.appendChild(style);
        }
        style.textContent = CSS;
    }

    function injectMarkup() {
        if (document.getElementById(HUD_ID)) return;
        const parent = document.body || document.documentElement;
        if (!parent) return;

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
        parent.appendChild(wrapper.firstElementChild);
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

        const freezeIcon = document.getElementById("freezeIcon");
        if (freezeIcon) {
            freezeIcon.src = FREEZE_ICON_SVG;
        }
    }

    function setStat(type, value) {
        value = Math.max(0, Math.min(100, Number(value)));
        const map = {
            hp: ["hpBar", "hpValue"],
            armour: ["armourBar", "armourValue"],
            hunger: ["hungerBar", "hungerValue"],
            breath: ["breathBar", "breathValue"]
        };

        const [bar, label] = map[type] || [];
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
            if (i < value && assets.icons?.active_wanted) {
                img.src = assets.icons.active_wanted;
            } else if (i >= value && assets.icons?.inactive_wanted) {
                img.src = assets.icons.inactive_wanted;
            }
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

    function toggleBonus() { document.getElementById("bonus")?.classList.toggle("hidden"); }
    function toggleGreen() { document.getElementById("greenZone")?.classList.toggle("hidden"); }
    function toggleBreath() { document.getElementById("breath")?.classList.toggle("hidden"); }
    function toggleFreeze() { document.getElementById("freeze")?.classList.toggle("hidden"); }
    function toggleWeapon() { document.getElementById("weapon")?.classList.toggle("hidden"); }
    function toggleHud() { document.getElementById("hud")?.classList.toggle("hidden"); }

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
        injectStyles();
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
