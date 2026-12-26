/* renard. Market — заставка «чёрный лис» + предложение поставить витрину как приложение.
   Показывается один раз: пропускается после нажатия любой кнопки и в установленном приложении.
   Стиль и анимация — из личной заставки renard: белый контур на чёрном,
   ночная трасса в тумане, лондонский фонарь, звук активации (WebAudio, без файлов). */
(function () {
  var DONE_KEY = "renard_market_splash_done";
  var INSTALLED_KEY = "renard_market_installed";

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
  window.addEventListener("appinstalled", function () {
    try { localStorage.setItem(INSTALLED_KEY, "1"); } catch (e) {}
  });

  /* Не показываем заставку в установленном приложении и после первого выбора. */
  var skip = false;
  try {
    skip = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) ||
           navigator.standalone === true ||
           localStorage.getItem(INSTALLED_KEY) === "1" ||
           localStorage.getItem(DONE_KEY) === "1";
  } catch (e) {}
  var ref = "";
  try { ref = document.referrer || ""; } catch (e) {}
  if (skip || (ref && ref.indexOf(location.origin) === 0)) return;

  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);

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

  var SCENE = '<svg class="bgScene" viewBox="0 0 720 1280" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">    <defs>      <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">        <stop offset="0%" stop-color="#ffffff" stop-opacity=".3"/>        <stop offset="45%" stop-color="#ffffff" stop-opacity=".16"/>        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>      </radialGradient>      <filter id="fogBlur" x="-60%" y="-60%" width="220%" height="220%">        <feGaussianBlur stdDeviation="16"/>      </filter>      <filter id="soft3" x="-60%" y="-60%" width="220%" height="220%">        <feGaussianBlur stdDeviation="3"/>      </filter>    </defs>    <!-- свечение горизонта в точке схода трассы -->    <ellipse cx="360" cy="642" rx="300" ry="70" fill="#ffffff" opacity=".05" filter="url(#fogBlur)"/>    <!-- ТРАССА: полотно уходит вдаль к эмблеме -->    <polygon points="360,640 640,1280 80,1280" fill="#111114" fill-opacity=".35"/>    <!-- края трассы -->    <g stroke="#9aa0a6" stroke-width="2.5" opacity=".65">      <path d="M360 640 L290 800"/>      <path d="M360 640 L430 800"/>      <path d="M194 1020 L80 1280"/>      <path d="M526 1020 L640 1280"/>    </g>    <!-- внутренние линии разметки по краям -->    <g stroke="#767c84" stroke-width="2" opacity=".5">      <path d="M360 640 L313 800"/>      <path d="M360 640 L407 800"/>      <path d="M247 1020 L170 1280"/>      <path d="M473 1020 L550 1280"/>    </g>    <!-- пунктир по центру, растёт к зрителю -->    <g fill="#c9ccd1" opacity=".4">      <polygon points="358.5,678 361.5,678 362,712 358,712"/>      <polygon points="354,1040 366,1040 369,1195 351,1195"/>    </g>    <!-- дальний фонарь справа у горизонта -->    <g class="farLamp">      <circle cx="612" cy="618" r="40" fill="url(#lampGlow)"/>      <path d="M560 836 L664 836" stroke="#55585e" stroke-width="1.6" opacity=".7"/>      <ellipse cx="612" cy="834" rx="36" ry="6" fill="#000000" opacity=".65" filter="url(#soft3)"/>      <polygon points="590,834 634,834 626,816 598,816" fill="#000000" stroke="#a7adb5" stroke-width="2" stroke-linejoin="round"/>      <polygon points="598,816 626,816 620,800 604,800" fill="#000000" stroke="#a7adb5" stroke-width="2" stroke-linejoin="round"/>      <polygon points="605,800 619,800 616,660 608,660" fill="#000000" stroke="#a7adb5" stroke-width="2"/>      <rect x="601" y="716" width="22" height="7" fill="#000000" stroke="#a7adb5" stroke-width="1.6"/>      <rect x="603" y="772" width="18" height="6" fill="#000000" stroke="#a7adb5" stroke-width="1.6"/>      <polygon points="596,600 628,600 624,648 600,648" fill="#ffffff" fill-opacity=".15" stroke="#cfd3d8" stroke-width="2" stroke-linejoin="round"/>      <path d="M612 600 L612 648" stroke="#cfd3d8" stroke-width="1.6"/>      <polygon points="592,600 632,600 622,586 602,586" fill="#000000" stroke="#cfd3d8" stroke-width="2" stroke-linejoin="round"/>      <path d="M612 586 L612 574" stroke="#cfd3d8" stroke-width="2" stroke-linecap="round"/>      <circle cx="612" cy="570" r="3.5" fill="#000000" stroke="#cfd3d8" stroke-width="1.6"/>      <polygon points="604,648 620,648 612,662" fill="#000000" stroke="#cfd3d8" stroke-width="1.6" stroke-linejoin="round"/>      <circle cx="612" cy="624" r="5.5" fill="#ffffff"/>    </g>    <!-- туман у горизонта (поверх дальнего фонаря) -->    <ellipse class="fogLayer fog1" cx="360" cy="652" rx="340" ry="55" fill="#ffffff" opacity=".16" filter="url(#fogBlur)"/>    <!-- ГЛАВНЫЙ ЛОНДОНСКИЙ ФОНАРЬ слева -->    <g>      <!-- свечение и луч в туман -->      <circle class="lampGlowMain" cx="110" cy="585" r="105" fill="url(#lampGlow)"/>      <polygon points="112,605 28,985 305,985" fill="#ffffff" opacity=".05" filter="url(#fogBlur)"/>      <ellipse cx="110" cy="1126" rx="78" ry="12" fill="#000000" opacity=".6" filter="url(#fogBlur)"/>      <!-- основание -->      <g fill="#000000" stroke="#a7adb5" stroke-width="3" stroke-linejoin="round">        <polygon points="62,1120 158,1120 148,1085 72,1085"/>        <polygon points="78,1085 142,1085 136,1040 84,1040"/>        <polygon points="88,1040 132,1040 124,990 96,990"/>      </g>      <!-- столб -->      <polygon points="100,990 120,990 116,650 104,650" fill="#000000" stroke="#a7adb5" stroke-width="3"/>      <g fill="#000000" stroke="#a7adb5" stroke-width="2.5">        <rect x="92" y="948" width="36" height="10"/>        <rect x="94" y="818" width="32" height="9"/>        <rect x="95" y="688" width="30" height="9"/>        <rect x="76" y="704" width="68" height="6"/>      </g>      <!-- завитки под фонарём -->      <g fill="none" stroke="#a7adb5" stroke-width="2.5" stroke-linecap="round">        <path d="M104 652 C88 664 84 680 92 694"/>        <path d="M116 652 C132 664 136 680 128 694"/>      </g>      <!-- фонарь: стекло -->      <polygon points="82,552 138,552 130,642 90,642" fill="#ffffff" fill-opacity=".14" stroke="#e5e7eb" stroke-width="3" stroke-linejoin="round"/>      <!-- рёбра фонаря -->      <g stroke="#e5e7eb" stroke-width="2">        <path d="M110 552 L110 642"/>        <path d="M82 552 L110 642"/>        <path d="M138 552 L110 642"/>      </g>      <!-- шапка и шпиль -->      <g fill="#000000" stroke="#e5e7eb" stroke-width="2.5" stroke-linejoin="round">        <polygon points="78,552 142,552 128,528 92,528"/>        <polygon points="94,528 126,528 110,508"/>      </g>      <path d="M110 508 L110 490" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>      <circle cx="110" cy="518" r="5" fill="#000000" stroke="#e5e7eb" stroke-width="2"/>      <!-- нижняяdrop-деталь -->      <polygon points="96,642 124,642 110,664" fill="#000000" stroke="#e5e7eb" stroke-width="2.5" stroke-linejoin="round"/>      <!-- горящее ядро -->      <ellipse cx="110" cy="600" rx="11" ry="19" fill="#ffffff" opacity=".8" filter="url(#soft3)"/>      <path d="M110 582 C118 594 118 606 110 616 C102 606 102 594 110 582 Z" fill="#ffffff"/>    </g>    <!-- туман по низу трассы -->    <g filter="url(#fogBlur)" fill="#ffffff">      <ellipse class="fogLayer fog2" cx="180" cy="1080" rx="260" ry="70" opacity=".12"/>      <ellipse class="fogLayer fog3" cx="560" cy="1150" rx="280" ry="80" opacity=".13"/>      <ellipse class="fogLayer fog1" cx="360" cy="1245" rx="380" ry="65" opacity=".14"/>    </g>  </svg>';
  var FOX = '<svg viewBox="0 0 400 400" aria-hidden="true">      <defs>        <linearGradient id="foxGrad" x1="0" y1="0" x2="0" y2="1">          <stop offset="0%" stop-color="#111111"/>          <stop offset="100%" stop-color="#000000"/>        </linearGradient>        <radialGradient id="eyeGrad" cx="50%" cy="42%" r="60%">          <stop offset="0%" stop-color="#cfcfcf"/>          <stop offset="100%" stop-color="#6f6f6f"/>        </radialGradient>        <radialGradient id="halo" cx="50%" cy="50%" r="50%">          <stop offset="0%" stop-color="#ffffff" stop-opacity=".12"/>          <stop offset="70%" stop-color="#ffffff" stop-opacity=".03"/>          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>        </radialGradient>        <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">          <feGaussianBlur stdDeviation="5"/>        </filter>        <clipPath id="muzzleClip">          <path d="M166 272 Q200 255 234 272 Q228 315 200 338 Q172 315 166 272 Z"/>        </clipPath>      </defs>      <circle cx="200" cy="196" r="165" fill="url(#halo)"/>      <!-- чёрный круг-подложка: отделяет лиса от фона, ничего не сливается -->      <circle cx="200" cy="200" r="174" fill="#000000" fill-opacity=".95"/>      <!-- дымные вихри по бокам -->      <g class="smoke" filter="url(#soft)" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round">        <path d="M52 300 C30 250 48 205 78 178"/>        <path d="M348 300 C370 250 352 205 322 178"/>        <path d="M78 348 C60 325 54 300 60 276"/>        <path d="M322 348 C340 325 346 300 340 276"/>      </g>      <!-- кольца эмблемы: белый контур -->      <circle class="spinRing" cx="200" cy="200" r="190" fill="none" stroke="#ffffff" stroke-width="1" stroke-dasharray="2 12"/>      <circle class="mainRing" pathLength="100" cx="200" cy="200" r="176" fill="none" stroke="#ffffff" stroke-width="1.8"/>      <circle class="innerRing" cx="200" cy="200" r="163" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="1"/>      <!-- ВЕСЬ ЛИС: внутри полностью чёрный, контур белый -->      <!-- длинные пряди гривы -->      <path class="draw" style="--d:.75s" pathLength="100" d="M118 178 C92 240 96 302 124 352 C112 296 122 246 140 204 Z" fill="#000000" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".85"/>      <path class="draw" style="--d:.85s" pathLength="100" d="M282 178 C308 240 304 302 276 352 C288 296 278 246 260 204 Z" fill="#000000" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".85"/>      <!-- плечи / грудь -->      <path class="draw" style="--d:.95s" pathLength="100" d="M128 330 Q200 296 272 330 L296 384 Q200 404 104 384 Z" fill="#000000" stroke="#ffffff" stroke-width="1.3" stroke-opacity=".7"/>      <!-- ГОЛОВА (слегка наклоняется к звуку) -->      <g class="headG">        <path class="draw" style="--d:.25s" pathLength="100"          d="M172 94 L98 38 L133 134 L92 219 L143 268 L169 322 L200 350 L231 322 L257 268 L308 219 L267 134 L302 38 L228 94 Q200 110 172 94 Z"          fill="url(#foxGrad)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>        <!-- внутренняя часть ушей -->        <path class="draw" style="--d:1.05s" pathLength="100" d="M110 60 L130 124 L163 96 Z" fill="#000000" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".9" stroke-linejoin="round"/>        <g class="earR">          <path class="draw" style="--d:1.1s" pathLength="100" d="M290 60 L270 124 L237 96 Z" fill="#000000" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".9" stroke-linejoin="round"/>        </g>        <!-- лобный знак-ромб -->        <g class="thirdEye">          <circle class="thirdEyeGlow" cx="200" cy="144" r="30" fill="#ffffff" filter="url(#soft)"/>          <path class="thirdEyeRays" d="M200 84 L207 137 L260 144 L207 151 L200 204 L193 151 L140 144 L193 137 Z" fill="#ffffff"/>          <path class="draw" style="--d:1.6s" pathLength="100" d="M200 118 L213 144 L200 170 L187 144 Z" fill="#000000" stroke="#ffffff" stroke-width="1.6"/>          <path class="thirdEyeFlashFill" d="M200 118 L213 144 L200 170 L187 144 Z" fill="#ffffff"/>          <circle class="detail" style="--d:2.95s" cx="200" cy="144" r="2.6" fill="#ffffff"/>        </g>        <!-- скуловые линии и переносица -->        <path class="draw" style="--d:1.35s" pathLength="100" d="M155 138 C139 194 143 252 167 302" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".85" stroke-linecap="round"/>        <path class="draw" style="--d:1.4s" pathLength="100" d="M245 138 C261 194 257 252 233 302" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".85" stroke-linecap="round"/>        <path class="draw" style="--d:1.45s" pathLength="100" d="M200 172 L200 262" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-opacity=".7" stroke-linecap="round"/>        <g stroke="#ffffff" stroke-width="1.3" stroke-opacity=".6" stroke-linecap="round" fill="none">          <path class="draw" style="--d:1.5s" pathLength="100" d="M128 238 l-14 10"/>          <path class="draw" style="--d:1.55s" pathLength="100" d="M272 238 l14 10"/>          <path class="draw" style="--d:1.6s" pathLength="100" d="M142 272 l-12 8"/>          <path class="draw" style="--d:1.65s" pathLength="100" d="M258 272 l12 8"/>        </g>        <!-- брови -->        <path class="detail" style="--d:2.95s" d="M142 189 L199 203" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>        <path class="detail" style="--d:2.95s" d="M258 189 L201 203" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>        <!-- морда: чёрная внутри, белый контур -->        <path class="draw" style="--d:1.3s" pathLength="100" d="M166 272 Q200 255 234 272 Q228 315 200 338 Q172 315 166 272 Z" fill="#000000" stroke="#ffffff" stroke-width="1.2" stroke-opacity=".7"/>        <!-- белая вспышка: блик проходит по морде -->        <g clip-path="url(#muzzleClip)">          <polygon class="muzzleShine" points="145,345 180,345 210,255 175,255" fill="#ffffff" filter="url(#soft)"/>        </g>        <!-- глаза: чёрная миндалина, белый контур, светлая радужка, чёрный зрачок -->        <g class="eyes">          <path d="M146 213 Q171 198 198 211 Q173 225 146 213 Z" fill="#000000" stroke="#ffffff" stroke-width="1.6"/>          <circle cx="171" cy="212" r="6.8" fill="url(#eyeGrad)"/>          <ellipse class="pupil" cx="171" cy="212" rx="2" ry="5" fill="#000000"/>          <path d="M254 213 Q229 198 202 211 Q227 225 254 213 Z" fill="#000000" stroke="#ffffff" stroke-width="1.6"/>          <circle cx="229" cy="212" r="6.8" fill="url(#eyeGrad)"/>          <ellipse class="pupil" cx="229" cy="212" rx="2" ry="5" fill="#000000"/>        </g>        <!-- нос и рот -->        <path class="draw" style="--d:1.55s" pathLength="100" d="M181 285 Q200 276 219 285 Q216 303 200 310 Q184 303 181 285 Z" fill="#000000" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>        <ellipse class="detail" style="--d:3.1s" cx="192" cy="289" rx="5" ry="2" fill="#ffffff" opacity=".55" transform="rotate(-18 192 289)"/>        <path class="detail" style="--d:3.1s" d="M200 310 L200 321 M200 321 Q190 331 179 327 M200 321 Q210 331 221 327" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>        <!-- вспышка-звёздочка у носа в момент блика -->        <path class="noseGlint" d="M224 272 L227 281 L236 284 L227 287 L224 296 L221 287 L212 284 L221 281 Z" fill="#ffffff"/>      </g><!-- /headG -->      <!-- белая пыль -->      <g fill="#ffffff">        <circle class="particle" style="--t:5s;--dl:-.5s"   cx="92"  cy="300" r="2"/>        <circle class="particle" style="--t:6.5s;--dl:-2s"  cx="128" cy="330" r="1.5"/>        <circle class="particle" style="--t:5.5s;--dl:-3.4s" cx="165" cy="345" r="1.8"/>        <circle class="particle" style="--t:7s;--dl:-1.2s"  cx="210" cy="338" r="1.4"/>        <circle class="particle" style="--t:5.8s;--dl:-4s"  cx="248" cy="348" r="2"/>        <circle class="particle" style="--t:6.2s;--dl:-2.8s" cx="282" cy="322" r="1.5"/>        <circle class="particle" style="--t:5.2s;--dl:-1.8s" cx="312" cy="298" r="2.1"/>        <circle class="particle" style="--t:6.8s;--dl:-5s"  cx="105" cy="255" r="1.4"/>        <circle class="particle" style="--t:5.6s;--dl:-.2s" cx="298" cy="252" r="1.6"/>        <circle class="particle" style="--t:7.2s;--dl:-3s"  cx="200" cy="322" r="1.3"/>        <circle class="particle" style="--t:6s;--dl:-4.6s"  cx="148" cy="288" r="1.3"/>        <circle class="particle" style="--t:5.4s;--dl:-1s"  cx="262" cy="290" r="1.7"/>      </g>    </svg>';

  var wrap, anim, hintEl, goEl, mode = isIOS ? "ios" : "manual", expanded = false;

  function paint(m) {
    if (m) mode = m;
    if (!hintEl) return;
    if (mode === "native") { hintEl.textContent = "Браузер добавит ярлык на рабочий стол — подтверди установку"; return; }
    if (mode === "ios") { hintEl.textContent = "Safari: «Поделиться» → «На экран „Домой“»"; return; }
    hintEl.textContent = isAndroid
      ? "Chrome: меню ⋮ → «Установить приложение»"
      : "Меню браузера → «Установить приложение»";
  }

  function hide(later) {
    if (wrap) wrap.classList.remove("on");
    if (!later) { try { localStorage.setItem(DONE_KEY, "1"); } catch (e) {} }
    setTimeout(function () { if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap); wrap = null; }, 340);
  }

  /* ---------------- звук активации (WebAudio) ---------------- */
  var soundOn = false, audioCtx = null, timers = [];
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }

function ensureAudio(){
    if (!audioCtx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return true;
  }

  function tone(f1, f2, delay, duration, volume, type){
    if (!audioCtx || !soundOn) return;
    try{
      const t0 = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f1, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), t0 + duration);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + duration + 0.05);
    }catch(e){}
  }

  /* шумовой всплеск: ветер, шаги, дождь, щелчки */
  function noiseBurst(delay, dur, f1, f2, vol){
    if (!audioCtx || !soundOn) return;
    try{
      const t0 = audioCtx.currentTime + delay;
      const buffer = audioCtx.createBuffer(1, Math.max(1, Math.floor(audioCtx.sampleRate * dur)), audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = audioCtx.createBufferSource(); src.buffer = buffer;
      const filt = audioCtx.createBiquadFilter();
      filt.type = 'bandpass'; filt.Q.value = 1.3;
      filt.frequency.setValueAtTime(f1, t0);
      filt.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), t0 + dur);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filt); filt.connect(gain); gain.connect(audioCtx.destination);
      src.start(t0);
    }catch(e){}
  }

  function playWhoosh(){
    noiseBurst(0, 0.45, 380, 1900, 0.045);
  }

  /* ================= ЭЛЕГАНТНЫЕ 10 ВАРИАНТОВ ЗВУКА АКТИВАЦИИ ================= */
  /* мягкий тон с длинной атакой — для бархатных, «дорогих» звуков */
  function softTone(freq, delay, duration, volume, type, attack){
    if (!audioCtx || !soundOn) return;
    try{
      const t0 = audioCtx.currentTime + delay;
      const a = attack || 0.4;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + a);
      gain.gain.setValueAtTime(volume, t0 + Math.max(a, duration - 0.35));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + duration + 0.05);
    }catch(e){}
  }

  
let currentVariant = 7; /* восьмой вариант «Морской вздох» — выбран постоянно */
  const VARIANTS = [
    { name:'Шёлк', play(){
        tone(440,880,0,1.3,.035,'sine'); softTone(880,.15,1.1,.015,'sine',.5); noiseBurst(0,1.0,1800,2600,.008);
      } },
    { name:'Жемчуг', play(){
        [1318,1174,1046,880].forEach((f,i)=>tone(f,f,i*.16,1.0,.03/(1+i*.15),'sine'));
      } },
    { name:'Бархатный аккорд', play(){
        [261,329,392,494].forEach((f,i)=>softTone(f,i*.12,2.2,.028,'sine',.6));
      } },
    { name:'Бабочка', play(){
        tone(700,1150,0,.5,.020,'sine'); tone(1150,750,.45,.5,.018,'sine'); tone(750,1200,.9,.55,.016,'sine'); noiseBurst(0,.9,3200,4200,.006);
      } },
    { name:'Серебро', play(){
        softTone(1318,0,1.6,.030,'sine',.02); softTone(1975,.03,1.2,.014,'sine',.02); softTone(2637,.06,.8,.008,'sine',.02); softTone(1174,.5,1.4,.024,'sine',.02);
      } },
    { name:'Лунный свет', play(){
        softTone(220,0,2.0,.035,'sine',.7); softTone(329,.1,1.8,.022,'triangle',.7); softTone(493,.2,1.6,.016,'sine',.6); softTone(1318,.35,1.0,.010,'sine',.3);
      } },
    { name:'Рояль', play(){
        [659,784,1046,1318].forEach((f,i)=>tone(f,f,i*.13,1.1,.045,'triangle'));
      } },
    { name:'Морской вздох', play(){
        noiseBurst(0,2.8,480,950,.04); softTone(196,0,2.9,.03,'triangle',.9); softTone(294,.18,2.6,.018,'sine',.9);
      } },
    { name:'Золотой луч', play(){
        softTone(392,0,1.8,.040,'sine',.6); softTone(587,.12,1.6,.020,'sine',.6); softTone(784,.24,1.4,.013,'sine',.5); softTone(1175,.36,1.1,.008,'sine',.4);
      } },
    { name:'Вальс', play(){
        softTone(130,0,1.4,.030,'sine',.3);
        [[261,0],[329,.22],[392,.44],[523,.66],[392,.92],[329,1.14]].forEach(([f,d])=>tone(f,f,d,.9,.04,'triangle'));
      } }
  ];

  
function playEyeChime(){           /* момент активации: играет выбранный вариант */
    if (VARIANTS[currentVariant]) VARIANTS[currentVariant].play();
  }
  function playHearSound(){          /* лис услышал звук */
    playWhoosh();
    tone(520, 780, 0, 0.5, 0.06);
    tone(1040, 1560, 0.12, 0.6, 0.045);
    tone(780, 1170, 0.24, 0.55, 0.035);
  }



  function startSoundTimers(withActivation) {
    clearTimers();
    if (!soundOn) return;
    if (withActivation) timers.push(setTimeout(playEyeChime, 3150));
  }

  /* ---------------- заставка ---------------- */
  var LETTERS = "renard";

  function build() {
    wrap = document.createElement("div");
    wrap.className = "rd-splash";
    wrap.id = "rdSplash";

    var letters = "";
    for (var i = 0; i < LETTERS.length; i++) {
      letters += '<span style="--i:' + i + '">' + LETTERS.charAt(i) + "</span>";
    }

    wrap.innerHTML =
      '<div class="rd-anim play" id="rdScene">' +
        '<div class="glow"></div>' +
        SCENE +
        '<div class="rd-scrim"></div>' +
        '<div class="emblem">' + FOX + "</div>" +
        '<h1 class="brand" aria-label="renard">' + letters + "</h1>" +
        '<div class="rd-sub">Market · каталог приложений</div>' +
      "</div>" +
      '<div class="rd-panel">' +
        '<button class="btn btn-primary btn-block" id="rdGo" type="button">Установить приложение</button>' +
        '<button class="btn btn-ghost btn-block" id="rdNo" type="button">Продолжить в браузере</button>' +
        '<p class="rd-hint" id="rdHint"></p>' +
      "</div>";

    document.body.appendChild(wrap);
    anim = document.getElementById("rdScene");
    hintEl = document.getElementById("rdHint");
    goEl = document.getElementById("rdGo");

    document.getElementById("rdNo").addEventListener("click", function (e) {
      e.stopPropagation();
      hide();
    });

    goEl.addEventListener("click", function (e) {
      e.stopPropagation();
      if (mode === "native" && deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (res) {
          if (res && res.outcome === "accepted") {
            try { localStorage.setItem("renard_market_installed", "1"); } catch (err) {}
          }
          deferred = null;
          hide(!res || res.outcome !== "accepted");
        });
        return;
      }
      expanded = !expanded;
      hintEl.classList.add("show");
      goEl.textContent = expanded ? "Понятно" : "Установить приложение";
      paint();
      if (!expanded) hide(true);
    });

    anim.addEventListener("click", replay);
    document.addEventListener("click", unlockSound);

    paint();
    setTimeout(function () { if (wrap) wrap.classList.add("on"); }, 40);
    startSoundTimers(false);
  }

  /* Звук включён всегда, но браузер разрешает его только после касания экрана:
     первое касание любого места — включаем аудио и играем «дыхание» один раз. */
  var soundPlayed = false;
  function unlockSound() {
    if (soundPlayed) return;
    soundPlayed = true;
    try {
      if (ensureAudio()) playEyeChime();
    } catch (e) {}
  }

  function replay() {
    if (!anim) return;
    anim.classList.remove("play");
    void anim.offsetWidth;
    anim.classList.add("play");
    soundPlayed = false;
    if (soundOn && ensureAudio()) playEyeChime();
  }

  setTimeout(function () {
    build();
    paint();
  }, 900);
})();
