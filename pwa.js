/* Установка «renard. Market» на рабочий стол — полноэкранный экран-предложение.
   Показывается при каждом заходе, пока витрина не установлена. */
(function () {
  var standalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;
  if (standalone) return;
  try {
    if (localStorage.getItem("renard_market_installed") === "1") return;
  } catch (e) {}

  var HIDE_KEY = "rm_splash_hidden";
  try {
    if (sessionStorage.getItem(HIDE_KEY) === "1") return;
  } catch (e) {}

  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});

  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    paint("native");
  });
  window.addEventListener("appinstalled", function () {
    try { localStorage.setItem("renard_market_installed", "1"); } catch (e) {}
    hide();
  });

  var FOX =
    '<svg viewBox="0 0 100 100" fill="none">' +
    '<path d="M50 84 C33 75 24 61 24 45 L30 24 L44 36 L50 40 L56 36 L70 24 L76 45 C76 61 67 75 50 84 Z" ' +
    'fill="rgba(72,227,178,.07)" stroke="#48E3B2" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="40" cy="52" r="2.6" fill="#6CF6C8"/><circle cx="60" cy="52" r="2.6" fill="#6CF6C8"/>' +
    '<path d="M46.4 64.5 H53.6 L50 69.5 Z" fill="#6CF6C8"/></svg>';

  var wrap, subEl, goEl, mode = isIOS ? "ios" : "manual", expanded = false;

  function paint(m) {
    if (m) mode = m;
    if (!subEl) return;
    if (mode === "native") subEl.textContent = "Браузер добавит ярлык на рабочий стол — подтверди установку";
    else if (mode === "ios") subEl.textContent = "Safari: «Поделиться» → «На экран „Домой“»";
    else if (isAndroid) subEl.textContent = "Chrome: меню ⋮ → «Установить приложение»";
    else subEl.textContent = "Меню браузера → «Установить приложение» (или значок в адресной строке)";
  }

  function hide() {
    if (wrap) wrap.classList.remove("on");
    try { sessionStorage.setItem(HIDE_KEY, "1"); } catch (e) {}
  }

  function build() {
    wrap = document.createElement("div");
    wrap.className = "splash";
    wrap.id = "pwaSplash";
    wrap.innerHTML =
      '<div class="splash-bg"></div>' +
      '<div class="splash-fox">' + FOX + "</div>" +
      '<div class="splash-in">' +
      '<div class="splash-logo">' + FOX + "</div>" +
      '<h1>renard<span>.</span> Market</h1>' +
      '<p class="splash-sub">Каталог приложений. Поставь ярлык — и витрина будет открываться как обычное приложение, без адресной строки.</p>' +
      '<ul class="splash-feats">' +
      "<li>Иконка на рабочем столе</li>" +
      "<li>Открывается на весь экран</li>" +
      "<li>Приложения и обновления в одном месте</li>" +
      "</ul>" +
      '<button class="btn btn-primary btn-block" id="pwaGo" type="button">Установить приложение</button>' +
      '<button class="btn btn-ghost btn-block" id="pwaNo" type="button">Продолжить в браузере</button>' +
      '<span class="splash-hint" id="pwaSub"></span>' +
      "</div>";
    document.body.appendChild(wrap);
    subEl = document.getElementById("pwaSub");
    goEl = document.getElementById("pwaGo");
    document.getElementById("pwaNo").addEventListener("click", hide);
    goEl.addEventListener("click", function () {
      if (mode === "native" && deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (res) {
          if (res && res.outcome === "accepted") {
            try { localStorage.setItem("renard_market_installed", "1"); } catch (e) {}
            hide();
          } else {
            hide();
          }
          deferred = null;
        });
        return;
      }
      if (!expanded) {
        expanded = true;
        subEl.classList.add("show");
        goEl.textContent = "Понятно";
        return;
      }
      hide();
    });
    paint();
    setTimeout(function () { wrap.classList.add("on"); }, 60);
  }

  setTimeout(function () {
    build();
    paint(isIOS ? "ios" : deferred ? "native" : "manual");
  }, 1400);
})();
