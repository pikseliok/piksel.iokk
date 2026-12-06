/*!
 * πksel — Yeni il teması (newyear.js)
 * Orijinal HTML/CSS-ə toxunmur. Yalnız </body>-dən əvvəl bir sətir əlavə edin:
 *   <script src="/newyear.js" defer></script>
 *
 * Avtomatik aktiv olur: 1 dekabr – 14 yanvar. Test üçün: ?newyear=1
 * Söndürmək üçün navbardakı qar dənəsi düyməsi (seçim yadda qalır).
 */
(function () {
  'use strict';

  var now = new Date();
  var force = /[?&]newyear=1(?:&|$)/.test(location.search);
  var mo = now.getMonth(), dy = now.getDate();
  if (!force && !(mo === 11 || (mo === 0 && dy <= 14))) return;

  var celebrate = mo === 0;                       // 1 yanvardan sonra təbrik rejimi
  var targetYear = celebrate ? now.getFullYear() : now.getFullYear() + 1;
  var target = new Date(targetYear, 0, 1, 0, 0, 0);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ CSS */
  var SNOWCAP = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 14'%3E%3Cpath d='M0 0H120V4Q110 13 100 5Q90 12 80 4Q70 14 60 5Q50 12 40 4Q30 13 20 5Q10 12 0 4Z' fill='%23fff'/%3E%3C/svg%3E\")";

  var CSS = '' +
  /* qar örtüyü: hero və kartların üst kənarı */
  '.hero,.cards>.card{position:relative}' +
  '.hero::after,.cards>.card::after{content:"";position:absolute;left:26px;right:26px;top:0;height:14px;pointer-events:none;background:' + SNOWCAP + ' repeat-x left top/120px 14px;opacity:.95;filter:drop-shadow(0 1px 1px rgba(0,20,110,.18))}' +
  '@media(max-width:700px){.hero::after,.cards>.card::after{left:18px;right:18px;height:10px;background-size:84px 10px}}' +

  /* ümumi qatlar */
  '.ny-layer{pointer-events:none;font-family:Montserrat,system-ui,sans-serif}' +
  'html.ny-off .ny-layer,html.ny-off .hero::after,html.ny-off .cards>.card::after{display:none!important}' +
  '.ny-snow-canvas{position:fixed;left:0;top:0;width:100%;height:100%;z-index:800}' +
  '.ny-top{position:absolute;left:0;top:0;width:100%;height:0;z-index:20}' +
  '.ny-top svg{position:absolute;left:0;top:0;overflow:visible}' +
  '.ny-wire{fill:none;stroke:var(--accent);stroke-width:1.6;opacity:.6}' +
  '.ny-cap{fill:var(--accent);opacity:.8}' +
  '.ny-bl{animation:nybl 1.8s ease-in-out infinite}.ny-bl.b1{animation-duration:2.3s;animation-delay:-.7s}.ny-bl.b2{animation-duration:1.5s;animation-delay:-1.1s}' +
  '@keyframes nybl{0%,100%{opacity:1}50%{opacity:.3}}' +

  /* asılı şarlar */
  '.ny-bauble{position:absolute;top:-6px;transform-origin:50% 0;animation:nysw var(--t,4s) ease-in-out infinite alternate}' +
  '.ny-bauble i{display:block;width:1.5px;margin:0 auto;background:linear-gradient(#ffd166,rgba(255,209,102,.55))}' +
  '.ny-bauble svg{position:static;display:block;filter:drop-shadow(0 6px 8px rgba(0,20,110,.22))}' +
  '@keyframes nysw{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}' +

  /* yan boşluqlar (yalnız geniş ekran) */
  '.ny-side{position:fixed;display:none;z-index:15}' +
  'html.ny-wide .ny-side{display:block}' +
  '.ny-tree{bottom:0;height:min(calc(var(--nyw) * 1.75),66vh)}' +
  '.ny-tree svg,.ny-man svg{width:100%;height:100%;display:block;overflow:visible}' +
  '.ny-tree svg{filter:drop-shadow(0 10px 16px rgba(0,20,110,.2))}' +
  'body.dark .ny-tree svg{filter:drop-shadow(0 0 18px rgba(108,162,249,.38))}' +
  '.ny-man{bottom:0;height:clamp(0px,calc(100vh - 430px),calc(var(--nyw) * 1.36))}' +
  '@media(max-height:660px){.ny-man{display:none!important}}' +
  '.ny-tier{fill:var(--c1);stroke:var(--c1);stroke-width:12;stroke-linejoin:round}' +
  '.ny-trim{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}' +
  '.ny-beads{fill:none;stroke:#ffd166;stroke-width:4;stroke-linecap:round;stroke-dasharray:.1 7.5}' +
  '.ny-snow{fill:#fff;stroke:rgba(0,38,156,.3);stroke-width:2}' +
  'body.dark .ny-snow{stroke:rgba(108,162,249,.25)}' +
  '.ny-lt{animation:nytw 1.9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
  '@keyframes nytw{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.28;transform:scale(.7)}}' +
  '.ny-pulse{animation:nypu 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
  '@keyframes nypu{0%,100%{opacity:.18;transform:scale(.85)}50%{opacity:.5;transform:scale(1.25)}}' +
  '.ny-arm{animation:nywave 2.2s ease-in-out infinite alternate;transform-origin:150px 146px}' +
  '@keyframes nywave{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}' +
  '.ny-man-hat{fill:var(--c1)}' +

  /* geri sayım kartı */
  '.ny-cardwrap{top:180px}' +
  '.ny-card{width:100%;padding:18px 14px 16px;border-radius:28px;color:var(--accent);text-align:center;' +
    'background:linear-gradient(135deg,rgba(255,255,255,.4),rgba(255,255,255,.12) 48%,rgba(255,255,255,.26));' +
    '-webkit-backdrop-filter:blur(20px) saturate(1.7);backdrop-filter:blur(20px) saturate(1.7);' +
    'border:1px solid rgba(255,255,255,.65);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 12px 30px rgba(0,20,110,.16)}' +
  'body.dark .ny-card{background:linear-gradient(135deg,rgba(108,162,249,.26),rgba(0,5,33,.45) 48%,rgba(108,162,249,.14));border-color:rgba(108,162,249,.5);box-shadow:inset 0 1px 0 rgba(108,162,249,.28),0 12px 30px rgba(0,0,0,.35)}' +
  '.ny-card-head{display:flex;align-items:center;justify-content:center;gap:7px;font-size:11px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;opacity:.9}' +
  '.ny-card-head svg{width:15px;height:15px;fill:#ffd166;stroke:none;flex:0 0 15px;animation:nypu 2.4s ease-in-out infinite}' +
  '.ny-year{margin:4px 0 10px;font-size:42px;line-height:1.05;font-weight:800;letter-spacing:-2px;color:var(--accent);' +
    'background:linear-gradient(100deg,var(--accent) 0%,var(--accent) 38%,#ffb92e 50%,var(--accent) 62%,var(--accent) 100%);background-size:250% 100%;' +
    '-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:nyshine 4.5s ease-in-out infinite}' +
  '@keyframes nyshine{0%{background-position:120% 0}60%,100%{background-position:-60% 0}}' +
  '.ny-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}' +
  '.ny-wnarrow .ny-grid{grid-template-columns:repeat(2,minmax(0,1fr))}' +
  '.ny-cell{padding:8px 2px 7px;border-radius:14px;background:color-mix(in srgb,var(--accent) 13%,transparent);border:1px solid color-mix(in srgb,var(--accent) 16%,transparent)}' +
  '.ny-cell b{display:block;font-size:21px;line-height:1.1;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.5px}' +
  '.ny-cell i{display:block;margin-top:2px;font-style:normal;font-size:9.5px;font-weight:600;opacity:.8}' +
  '.ny-wish{margin-top:12px;font-size:12px;line-height:1.45;font-weight:600;opacity:.92}' +
  '.ny-card.is-done .ny-grid{display:none}' +

  /* kiçik ekran zolağı */
  '.ny-strip{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;padding:12px 16px;border-radius:22px;color:var(--accent);text-align:center;font-size:13px;line-height:1.35;font-weight:600;' +
    'background:linear-gradient(135deg,rgba(255,255,255,.4),rgba(255,255,255,.12) 48%,rgba(255,255,255,.26));-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);' +
    'border:1px solid rgba(255,255,255,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.75);animation:nyin .7s cubic-bezier(.18,.8,.24,1) 1s backwards}' +
  'body.dark .ny-strip{background:linear-gradient(135deg,rgba(108,162,249,.22),rgba(0,5,33,.4) 48%,rgba(108,162,249,.12));border-color:rgba(108,162,249,.46);box-shadow:inset 0 1px 0 rgba(108,162,249,.26)}' +
  '.ny-strip svg{width:16px;height:16px;flex:0 0 16px;fill:#ffd166;animation:nypu 2.4s ease-in-out infinite}' +
  '.ny-strip b{font-weight:800;font-variant-numeric:tabular-nums}' +
  '@keyframes nyin{from{opacity:0;transform:translateY(16px)}}' +
  'html.ny-wide .ny-strip{display:none}' +
  '@media(max-width:700px){.ny-strip{margin-top:10px;padding:10px 12px;border-radius:18px;font-size:11.5px}}' +

  /* navbar düyməsi */
  '#nyToggle svg.ny-ico{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}' +
  '#nyToggle:hover svg.ny-ico{animation:nyspin 2.4s linear infinite}' +
  '@keyframes nyspin{to{transform:rotate(360deg)}}' +
  'html.ny-off #nyToggle{opacity:.5}' +

  '@media(prefers-reduced-motion:reduce){.ny-bauble,.ny-lt,.ny-pulse,.ny-arm,.ny-bl,.ny-year,.ny-card-head svg,.ny-strip svg{animation:none!important}}';

  /* ------------------------------------------------------------ köməkçilər */
  function star(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * rad).toFixed(1) + ',' + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return p.join(' ');
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var LC = ['#ffd166', '#ff5d8f', '#ffffff', '#5ad1ff'];
  var SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6z"/></svg>';

  /* --------------------------------------------------------------- şam ağacı */
  function treeSVG() {
    var s = '<svg viewBox="0 0 240 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">';
    s += '<ellipse class="ny-snow" cx="120" cy="404" rx="116" ry="12"/>';
    s += '<rect x="104" y="316" width="32" height="48" rx="5" fill="#b4772f"/>';
    var T = ['M120 164L216 318H24Z', 'M120 96L196 214H44Z', 'M120 44L168 128H72Z'];
    var H = ['M120 164L24 318H120Z', 'M120 96L44 214H120Z', 'M120 44L72 128H120Z'];
    var TR = ['M32 316q9 10 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0',
              'M46 212q9 10 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0',
              'M76 126q9 10 18 0t18 0t18 0t18 0t18 0'];
    for (var i = 0; i < 3; i++) {
      s += '<path class="ny-tier" d="' + T[i] + '"/><path d="' + H[i] + '" fill="#fff" opacity=".13"/><path class="ny-trim" d="' + TR[i] + '"/>';
    }
    s += '<path class="ny-beads" d="M84 104Q120 122 156 104"/><path class="ny-beads" d="M62 178Q120 206 178 178"/><path class="ny-beads" d="M40 264Q120 304 200 264"/>';
    var lights = [[112,70],[132,86],[104,106],[138,112],[120,124],[100,142],[142,152],[84,184],[122,178],[158,192],[104,204],
                  [106,216],[138,228],[76,262],[120,252],[162,272],[96,298],[142,302],[190,300],[52,300],[66,232],[176,236]];
    for (var j = 0; j < lights.length; j++) {
      var c = LC[j % 4], l = lights[j];
      s += '<g class="ny-lt" style="animation-delay:' + (-(j * 0.37) % 1.9).toFixed(2) + 's"><circle cx="' + l[0] + '" cy="' + l[1] + '" r="7" fill="' + c + '" opacity=".28"/><circle cx="' + l[0] + '" cy="' + l[1] + '" r="3.2" fill="' + c + '"/></g>';
    }
    var balls = [[124,146,6.5,'#ef476f'],[90,198,7,'#ffd166'],[70,284,8,'#ef476f'],[176,286,8,'#ffffff'],[120,312,7,'#ffd166'],[148,212,6,'#ffffff'],[118,100,5.5,'#ffd166']];
    for (var k = 0; k < balls.length; k++) {
      var b = balls[k];
      s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + b[3] + '"/><circle cx="' + (b[0] - b[2] * .3) + '" cy="' + (b[1] - b[2] * .35) + '" r="' + (b[2] * .28) + '" fill="#fff" opacity=".7"/><rect x="' + (b[0] - 1.6) + '" y="' + (b[1] - b[2] - 2.6) + '" width="3.2" height="3" rx="1" fill="#ffd166"/>';
    }
    /* ulduz */
    s += '<circle class="ny-pulse" cx="120" cy="30" r="26" fill="#ffd166"/>';
    s += '<polygon points="' + star(120, 30, 19, 8.2) + '" fill="#ffd166" stroke="#ffd166" stroke-width="3" stroke-linejoin="round"/>';
    s += '<polygon points="' + star(120, 30, 10, 4.4) + '" fill="#fff" opacity=".55"/>';
    /* hədiyyələr */
    s += '<rect x="22" y="364" width="54" height="40" rx="6" fill="#ef476f"/><rect x="45" y="364" width="8" height="40" fill="#ffd166"/><rect x="22" y="380" width="54" height="6" fill="#ffd166"/>' +
         '<ellipse cx="42" cy="360" rx="9" ry="6" fill="#ffd166" transform="rotate(-20 42 360)"/><ellipse cx="56" cy="360" rx="9" ry="6" fill="#ffd166" transform="rotate(20 56 360)"/><circle cx="49" cy="362" r="3.4" fill="#e0a92b"/>';
    s += '<rect x="168" y="374" width="46" height="30" rx="5" fill="#ffd166"/><rect x="187" y="374" width="8" height="30" fill="#ef476f"/><rect x="168" y="386" width="46" height="5" fill="#ef476f"/>' +
         '<ellipse cx="184" cy="371" rx="8" ry="5" fill="#ef476f" transform="rotate(-20 184 371)"/><ellipse cx="198" cy="371" rx="8" ry="5" fill="#ef476f" transform="rotate(20 198 371)"/>';
    s += '<rect x="80" y="386" width="36" height="20" rx="4" fill="#fff" stroke="rgba(0,38,156,.3)" stroke-width="1.5"/><rect x="95" y="386" width="6" height="20" style="fill:var(--c1)"/>';
    return s + '</svg>';
  }

  /* ------------------------------------------------------------------ qardaş adam */
  function manSVG() {
    var s = '<svg viewBox="0 0 220 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">';
    s += '<ellipse class="ny-snow" cx="110" cy="288" rx="102" ry="10"/>';
    s += '<path d="M70 146L28 120M40 128L30 112" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" fill="none"/>';
    s += '<g class="ny-arm"><path d="M150 146L192 124M180 130L190 114" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" fill="none"/></g>';
    s += '<circle class="ny-snow" cx="110" cy="232" r="56"/><circle class="ny-snow" cx="110" cy="146" r="42"/><circle class="ny-snow" cx="110" cy="86" r="30"/>';
    s += '<circle cx="110" cy="232" r="52" fill="none" stroke="#9fc4ff" stroke-width="5" stroke-dasharray="40 300" stroke-dashoffset="-120" opacity=".5"/>';
    s += '<rect class="ny-man-hat" x="78" y="54" width="64" height="9" rx="4.5"/><rect class="ny-man-hat" x="90" y="26" width="40" height="32" rx="5"/><rect x="90" y="45" width="40" height="8" fill="#ef476f"/>';
    s += '<circle cx="101" cy="82" r="3" fill="#1b2340"/><circle cx="119" cy="82" r="3" fill="#1b2340"/>';
    s += '<circle cx="94" cy="92" r="4.5" fill="#ff8fa3" opacity=".45"/><circle cx="126" cy="92" r="4.5" fill="#ff8fa3" opacity=".45"/>';
    s += '<polygon points="110,88 136,94 110,99" fill="#ff8c42"/>';
    s += '<circle cx="97" cy="99" r="1.8" fill="#1b2340"/><circle cx="102" cy="104" r="1.8" fill="#1b2340"/><circle cx="110" cy="106" r="1.8" fill="#1b2340"/><circle cx="118" cy="104" r="1.8" fill="#1b2340"/><circle cx="123" cy="99" r="1.8" fill="#1b2340"/>';
    s += '<path d="M74 112Q110 134 146 112L144 127Q110 148 76 127Z" fill="#ef476f"/>';
    s += '<g transform="rotate(-8 136 124)"><rect x="128" y="122" width="17" height="48" rx="5" fill="#ef476f"/><rect x="128" y="138" width="17" height="5" fill="#fff" opacity=".55"/><rect x="128" y="152" width="17" height="5" fill="#fff" opacity=".55"/></g>';
    s += '<circle cx="110" cy="152" r="4" fill="#1b2340"/><circle cx="110" cy="168" r="4" fill="#1b2340"/><circle cx="110" cy="214" r="5" fill="#1b2340"/><circle cx="110" cy="234" r="5" fill="#1b2340"/><circle cx="110" cy="254" r="5" fill="#1b2340"/>';
    return s + '</svg>';
  }

  /* ---------------------------------------------------------------- asılı şarlar */
  function bauble(x, len, size, fill, t, delay) {
    var h = Math.round(size * 1.2);
    return '<div class="ny-bauble" style="left:' + Math.round(x - size / 2) + 'px;width:' + size + 'px;--t:' + t + 's;animation-delay:' + delay + 's">' +
      '<i style="height:' + len + 'px"></i>' +
      '<svg width="' + size + '" height="' + h + '" viewBox="0 0 40 48" aria-hidden="true">' +
      '<rect x="16" y="0" width="8" height="8" rx="2" fill="#ffd166"/>' +
      '<circle cx="20" cy="28" r="18" style="fill:' + fill + '"/>' +
      '<path d="M3 27Q20 38 37 27" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>' +
      '<path d="M4.5 35Q20 44 35.5 35" fill="none" stroke="#ffd166" stroke-opacity=".9" stroke-width="2"/>' +
      '<ellipse cx="13" cy="19" rx="3.8" ry="6" fill="#fff" opacity=".4" transform="rotate(25 13 19)"/></svg></div>';
  }

  /* ------------------------------------------------------------------ init */
  function init() {
    var d = document, root = d.documentElement, body = d.body;
    if (!body || d.getElementById('nyStyle')) return;

    var st = d.createElement('style'); st.id = 'nyStyle'; st.textContent = CSS; d.head.appendChild(st);

    var off = false;
    try { off = localStorage.getItem('piksel-ny') === 'off'; } catch (e) {}

    /* qatlar */
    var top = d.createElement('div'); top.className = 'ny-layer ny-top'; top.setAttribute('aria-hidden', 'true');
    var tree = d.createElement('div'); tree.className = 'ny-layer ny-side ny-tree'; tree.setAttribute('aria-hidden', 'true'); tree.innerHTML = treeSVG();
    var man = d.createElement('div'); man.className = 'ny-layer ny-side ny-man'; man.setAttribute('aria-hidden', 'true'); man.innerHTML = manSVG();
    var cw = d.createElement('div'); cw.className = 'ny-layer ny-side ny-cardwrap';
    cw.innerHTML =
      '<div class="ny-card" id="nyCard"><div class="ny-card-head">' + SPARK + '<span id="nyTitle">Yeni ilə qalıb</span>' + SPARK + '</div>' +
      '<div class="ny-year">' + targetYear + '</div>' +
      '<div class="ny-grid">' +
        '<div class="ny-cell"><b data-nyu="d">00</b><i>gün</i></div>' +
        '<div class="ny-cell"><b data-nyu="h">00</b><i>saat</i></div>' +
        '<div class="ny-cell"><b data-nyu="m">00</b><i>dəq</i></div>' +
        '<div class="ny-cell"><b data-nyu="s">00</b><i>san</i></div>' +
      '</div><p class="ny-wish" id="nyWish">Yeni il – yeni suallar, yeni qələbələr!</p></div>';
    var cv = d.createElement('canvas'); cv.className = 'ny-layer ny-snow-canvas'; cv.setAttribute('aria-hidden', 'true');

    var strip = d.createElement('div'); strip.className = 'ny-layer ny-strip'; strip.id = 'nyStrip';
    strip.innerHTML = SPARK + '<span id="nyStripTxt">Yeni ilə <b data-nyu="d">0</b> gün <b data-nyu="h">0</b> saat <b data-nyu="m">0</b> dəq qalıb</span>' + SPARK;
    strip.style.pointerEvents = 'auto';
    var hero = d.querySelector('.hero');
    if (hero && hero.parentNode) hero.parentNode.insertBefore(strip, hero.nextSibling);

    [top, tree, man, cw, cv].forEach(function (el) { body.appendChild(el); });

    /* navbar düyməsi */
    var nav = d.querySelector('.navbar'), themeBtn = d.getElementById('themeToggle');
    var btn = d.createElement('button'); btn.type = 'button'; btn.id = 'nyToggle'; btn.className = 'nb';
    btn.innerHTML = '<svg class="ny-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5M9.5 4.2L12 6.5l2.5-2.3M9.5 19.8L12 17.5l2.5 2.3"/></svg>';
    if (nav) nav.insertBefore(btn, themeBtn || null);

    /* ---------- geri sayım ---------- */
    function setAll(u, v) {
      var els = d.querySelectorAll('[data-nyu="' + u + '"]');
      for (var i = 0; i < els.length; i++) els[i].textContent = v;
    }
    function tick() {
      var diff = target - new Date();
      if (celebrate || diff <= 0) {
        d.getElementById('nyCard').classList.add('is-done');
        d.getElementById('nyTitle').textContent = 'Xoşbəxt olun!';
        d.getElementById('nyWish').textContent = 'Yeni iliniz mübarək! Sağlam, sevincli və uğurlu bir il olsun.';
        d.getElementById('nyStripTxt').textContent = 'Yeni iliniz mübarək, ' + targetYear + '!';
        return;
      }
      var s = Math.floor(diff / 1000);
      setAll('d', pad(Math.floor(s / 86400)));
      setAll('h', pad(Math.floor(s % 86400 / 3600)));
      setAll('m', pad(Math.floor(s % 3600 / 60)));
      setAll('s', pad(s % 60));
    }
    tick(); setInterval(tick, 1000);

    /* ---------- girlyand və yan boşluqlar ---------- */
    function garland(vw) {
      var S = vw < 700 ? 130 : 190, n = Math.max(1, Math.ceil(vw / S)), per = vw < 700 ? 5 : 8, segW = vw / n;
      var y0 = -6, cy = 26, wire = '', bulbs = '', joints = '', k = 0;
      var cols = ['#ffd166', '#ff5d8f', '#ffffff', '#5ad1ff', '#8cff9e'];
      for (var i = 0; i < n; i++) {
        var x0 = i * segW, x1 = x0 + segW, cx = (x0 + x1) / 2;
        wire += (i ? '' : 'M' + x0 + ' ' + y0) + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y0;
        joints += '<circle cx="' + x1 + '" cy="' + y0 + '" r="2.6" class="ny-cap"/>';
        for (var j = 1; j <= per; j++, k++) {
          var t = j / (per + 1), u = 1 - t;
          var bx = u * u * x0 + 2 * u * t * cx + t * t * x1;
          var by = u * u * y0 + 2 * u * t * cy + t * t * y0;
          var dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dY = 2 * u * (cy - y0) + 2 * t * (y0 - cy);
          var ang = Math.atan2(dY, dx) * 180 / Math.PI, c = cols[k % cols.length];
          bulbs += '<g class="ny-bl b' + (k % 3) + '" transform="translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">' +
            '<rect x="-2" y="0" width="4" height="5" rx="1" class="ny-cap"/>' +
            '<circle cy="11" r="9" fill="' + c + '" opacity=".26"/>' +
            '<ellipse cy="11" rx="3.6" ry="5.4" fill="' + c + '"/></g>';
        }
      }
      return '<svg width="' + vw + '" height="50" viewBox="0 0 ' + vw + ' 50"><path class="ny-wire" d="' + wire + '"/>' + joints + bulbs + '</svg>';
    }

    function layout() {
      var vw = root.clientWidth, pw = Math.min(1180, vw - 32), g = (vw - pw) / 2;
      var show = g >= 150, w = Math.min(300, g - 30), html = garland(vw);
      root.classList.toggle('ny-wide', show);
      if (show) {
        var off2 = ((g - w) / 2) + 'px';
        [tree, man, cw].forEach(function (el) { el.style.width = w + 'px'; el.style.setProperty('--nyw', w + 'px'); });
        tree.style.left = off2; man.style.right = off2; cw.style.right = off2;
        cw.classList.toggle('ny-wnarrow', w < 230);
        var R = vw - g;
        html += bauble(g * .22, 92, 36, '#ef476f', 4.2, -.6) +
                bauble(g * .52, 172, 44, 'var(--c1)', 5.1, -2.1) +
                bauble(g * .80, 126, 38, '#ffd166', 4.6, -1.3) +
                bauble(R + g * .20, 86, 34, '#ffd166', 4.9, -.9) +
                bauble(R + g * .50, 52, 38, 'var(--c1)', 4.1, -2.6) +
                bauble(R + g * .78, 100, 34, '#ef476f', 5.3, -1.7);
      }
      top.innerHTML = html;
    }
    var rt; layout();
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); sizeCanvas(); }, 120); });

    /* ---------- qar ---------- */
    var ctx = cv.getContext('2d'), W = 0, H = 0, flakes = [], raf = 0, last = 0;
    function sizeCanvas() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = root.clientWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cnt = Math.min(130, Math.max(40, Math.round(W * H / 16000)));
      while (flakes.length < cnt) flakes.push(newFlake(true));
      flakes.length = cnt;
      if (reduce) draw(0, 0);
    }
    function newFlake(any) {
      var r = 1.2 + Math.random() * 2.6;
      return { x: Math.random() * (W || 1200), y: any ? Math.random() * (H || 800) : -8, r: r, vy: .35 + r * .26, ph: Math.random() * 6.28, sp: .012 + Math.random() * .02 };
    }
    function draw(dt, t) {
      ctx.clearRect(0, 0, W, H);
      var dark = body.classList.contains('dark'), wind = Math.sin(t / 4000) * .22 + .1;
      ctx.fillStyle = 'rgba(255,255,255,.93)';
      ctx.strokeStyle = 'rgba(0,38,156,.3)'; ctx.lineWidth = 1;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += f.sp * dt; f.y += f.vy * dt; f.x += (Math.sin(f.ph) * .45 + wind) * dt;
        if (f.y > H + 8) { flakes[i] = f = newFlake(false); f.x = Math.random() * W; }
        if (f.x > W + 8) f.x = -8; else if (f.x < -8) f.x = W + 8;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
        if (!dark) ctx.stroke();
      }
    }
    function loop(t) {
      raf = 0;
      if (off || d.hidden) return;
      var dt = Math.min(40, t - last) / 16.7; last = t;
      draw(dt, t);
      raf = requestAnimationFrame(loop);
    }
    function startSnow() {
      if (reduce || raf || off || d.hidden) return;
      last = performance.now(); raf = requestAnimationFrame(loop);
    }
    sizeCanvas(); startSnow();
    d.addEventListener('visibilitychange', startSnow);

    /* ---------- aç / söndür ---------- */
    function apply() {
      root.classList.toggle('ny-off', off);
      btn.setAttribute('aria-pressed', String(!off));
      var label = off ? 'Yeni il bəzəyini aç' : 'Yeni il bəzəyini söndür';
      btn.title = label; btn.setAttribute('aria-label', label);
      if (off) { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); } else startSnow();
    }
    btn.addEventListener('click', function () {
      off = !off;
      try { localStorage.setItem('piksel-ny', off ? 'off' : 'on'); } catch (e) {}
      apply();
    });
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
