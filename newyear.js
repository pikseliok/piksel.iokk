/*!
 * πksel — Yeni il teması (newyear.js) v2
 * HTML/CSS-ə toxunmur. </body>-dən əvvəl bir sətir əlavə edin:
 *   <script src="/newyear.js" defer></script>
 *
 * Avtomatik aktiv: 1 dekabr – 14 yanvar. Test üçün: ?newyear=1
 * Bildiriş düyməsinin yanındakı şam ağacı düyməsi hər şeyi söndürür / yandırır.
 */
(function () {
  'use strict';

  var now = new Date();
  var force = /[?&]newyear=1(?:&|$)/.test(location.search);
  var mo = now.getMonth(), dy = now.getDate();
  if (!force && !(mo === 11 || (mo === 0 && dy <= 14))) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fineMouse = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ================================================================== CSS */
  var SNOWCAP = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 14'%3E%3Cpath d='M0 0H120V4Q110 13 100 5Q90 12 80 4Q70 14 60 5Q50 12 40 4Q30 13 20 5Q10 12 0 4Z' fill='%23fff'/%3E%3C/svg%3E\")";
  var GLASS = 'linear-gradient(135deg,rgba(255,255,255,.5),rgba(255,255,255,.16) 48%,rgba(255,255,255,.34))';
  var GLASS_D = 'linear-gradient(135deg,rgba(108,162,249,.26),rgba(0,5,33,.4) 48%,rgba(108,162,249,.14))';

  var CSS = '' +
  /* qar örtüyü */
  '.hero,.cards>.card{position:relative}' +
  '.hero::after,.cards>.card::after{content:"";position:absolute;left:26px;right:26px;top:0;height:14px;pointer-events:none;background:' + SNOWCAP + ' repeat-x left top/120px 14px;opacity:.95;filter:drop-shadow(0 1px 1px rgba(0,20,110,.18))}' +
  '@media(max-width:700px){.hero::after,.cards>.card::after{left:18px;right:18px;height:10px;background-size:84px 10px}}' +

  /* ümumi qatlar və söndürmə */
  '.ny-layer{pointer-events:none;font-family:Montserrat,system-ui,sans-serif}' +
  'html.ny-off .ny-layer,html.ny-off .hero::after,html.ny-off .cards>.card::after,html.ny-off .ny-sm{display:none!important}' +
  'html.ny-off .ny-lt,html.ny-off .ny-sp{animation:none!important}' +
  '.ny-snow-canvas{position:fixed;left:0;top:0;width:100%;height:100%;z-index:800}' +
  '.ny-top{position:absolute;left:0;top:0;width:100%;height:0;z-index:20}' +
  '.ny-top>svg{position:absolute;left:0;top:0;overflow:visible}' +
  '.ny-wire{fill:none;stroke:var(--accent);stroke-width:1.6;opacity:.6}' +
  '.ny-wire2{fill:none;stroke:var(--accent);stroke-width:1.4;opacity:.7}' +
  '.ny-cap{fill:var(--accent);opacity:.8}' +
  '.ny-bl{animation:nybl 1.8s ease-in-out infinite}.ny-bl.b1{animation-duration:2.3s;animation-delay:-.7s}.ny-bl.b2{animation-duration:1.5s;animation-delay:-1.1s}' +
  '@keyframes nybl{0%,100%{opacity:1}50%{opacity:.3}}' +
  '.ny-lt{animation:nytw 1.9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
  '@keyframes nytw{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.28;transform:scale(.7)}}' +
  '.ny-sp{animation:nysp 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
  '@keyframes nysp{0%,100%{opacity:.15;transform:scale(.35) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}' +
  '.ny-snow{fill:#fff;stroke:rgba(0,38,156,.3);stroke-width:2}body.dark .ny-snow{stroke:rgba(108,162,249,.25)}' +

  /* asılı şarlar */
  '.ny-bauble{position:absolute;top:-6px;transform-origin:50% 0;animation:nysw var(--t,4s) ease-in-out infinite alternate}' +
  '.ny-bauble i{display:block;width:1.5px;margin:0 auto;background:linear-gradient(#ffd166,rgba(255,209,102,.55))}' +
  '.ny-bauble svg{display:block;filter:drop-shadow(0 6px 8px rgba(0,20,110,.22))}' +
  '@keyframes nysw{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}' +

  /* yan boşluqlar: hədiyyə qutuları */
  '.ny-gifts{position:fixed;display:none;bottom:0;z-index:15;height:min(calc(var(--nyw) * 1.2667),62vh)}' +
  'html.ny-wide .ny-gifts{display:block}' +
  '.ny-gifts svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 10px 14px rgba(0,20,110,.22))}' +
  'body.dark .ny-gifts svg{filter:drop-shadow(0 0 16px rgba(108,162,249,.34))}' +

  /* bildiriş yanında şüşə düymə */
  '#nyToggle{position:relative;flex:0 0 auto;width:46px;height:46px;margin-left:auto;padding:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:var(--accent);' +
    'background:' + GLASS + ';-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);border:1px solid rgba(255,255,255,.6);' +
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 8px 22px rgba(0,20,110,.12);transition:transform .2s ease,opacity .5s ease}' +
  'body.dark #nyToggle{background:' + GLASS_D + ';border-color:rgba(108,162,249,.46);box-shadow:inset 0 1px 0 rgba(108,162,249,.26),0 8px 22px rgba(0,0,0,.3)}' +
  '#nyToggle:hover{transform:translateY(-2px)}#nyToggle:active{transform:scale(.93)}' +
  '#nyToggle svg{display:block;overflow:visible;transition:filter .5s ease,opacity .5s ease}' +
  'html.ny-off #nyToggle{opacity:.5}html.ny-off #nyToggle svg{filter:grayscale(1);opacity:.65}' +
  '#notificationButton{margin-left:0!important}' +
  '.corner-row .profile-box{max-width:calc(100% - 120px)}' +
  '@media(max-width:700px){#nyToggle{width:42px;height:42px}.corner-row .profile-box{max-width:calc(100% - 108px)}}' +

  /* profil: qardan adam başı */
  'html:not(.ny-off) .pa-avatar{position:relative}' +
  '.ny-sm{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;z-index:2;pointer-events:none;background:var(--ny-head) center/cover no-repeat}' +

  /* kursor */
  'html.ny-cur,html.ny-cur *{cursor:none!important}' +
  '#nyCursor{position:fixed;left:0;top:0;z-index:2147483000;opacity:0;transition:opacity .2s ease;will-change:transform;--sw:-16deg}' +
  '#nyCursor.vis{opacity:1}' +
  '#nyCursor .cu{position:absolute;left:0;top:0;opacity:0;transition:opacity .1s ease}' +
  '#nyCursor .cu svg{display:block;overflow:visible;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}' +
  '#nyCursor .cu-def,#nyCursor .cu-no{transform:rotate(var(--sw)) scale(var(--sc,1))}' +
  '#nyCursor.down{--sc:.82}' +
  '#nyCursor .cu-ptr,#nyCursor .cu-grab,#nyCursor .cu-fist{transition:opacity .1s ease,transform .08s ease}' +
  '#nyCursor.down .cu-ptr{transform:translateY(1.5px) scale(.92)}' +
  '#nyCursor[data-s="def"] .cu-def,#nyCursor[data-s="ptr"] .cu-ptr,#nyCursor[data-s="text"] .cu-txt,#nyCursor[data-s="no"] .cu-no,#nyCursor[data-s="grab"] .cu-grab,#nyCursor[data-s="grabbing"] .cu-fist{opacity:1}' +

  '@media(prefers-reduced-motion:reduce){.ny-bauble,.ny-lt,.ny-sp,.ny-bl{animation:none!important}}';

  /* ============================================================ köməkçilər */
  var LC = ['#ffd166', '#ff5d8f', '#ffffff', '#5ad1ff'];
  function star(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * rad).toFixed(1) + ',' + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return p.join(' ');
  }
  function R(x, y, w, h, r, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"' + (extra || '') + '/>';
  }

  /* ---------------------------------------------- şam ağacı (kursor + düymə) */
  function treeSVG(w, h, slash) {
    var s = '<svg viewBox="0 0 40 54" width="' + w + '" height="' + h + '" aria-hidden="true">';
    var T = ['M20 24L38 46H2Z', 'M20 14L35 34H5Z', 'M20 6L31 20H9Z'];
    var S = ['M20 24L38 46H20Z', 'M20 14L35 34H20Z', 'M20 6L31 20H20Z'];
    s += '<rect x="16.5" y="45" width="7" height="8" rx="1.4" fill="#8b5a2b" stroke="#fff" stroke-width="1.5"/><rect x="21" y="46" width="2.6" height="6.5" fill="#5e3a17"/>';
    for (var i = 0; i < 3; i++) {
      s += '<path d="' + T[i] + '" fill="#22a455" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="' + S[i] + '" fill="#0b6b32" opacity=".32"/>';
    }
    var L = [[18, 15], [23, 18], [13, 28], [21, 26], [28, 31], [9, 42], [17, 37], [26, 40], [33, 43], [20, 44]];
    for (var j = 0; j < L.length; j++) {
      var c = LC[j % 4];
      s += '<g class="ny-lt" style="animation-delay:' + (-(j * 0.31) % 1.9).toFixed(2) + 's"><circle cx="' + L[j][0] + '" cy="' + L[j][1] + '" r="3.4" fill="' + c + '" opacity=".38"/><circle cx="' + L[j][0] + '" cy="' + L[j][1] + '" r="1.6" fill="' + c + '"/></g>';
    }
    s += '<polygon points="' + star(20, 4.6, 4.6, 2) + '" fill="#ffd166" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/>';
    if (slash) {
      s += '<circle cx="30" cy="41" r="8" fill="#fff" fill-opacity=".92" stroke="#e63946" stroke-width="2.6"/><path d="M24.5 46.5L35.5 35.5" stroke="#e63946" stroke-width="2.6" stroke-linecap="round"/>';
    }
    return s + '</svg>';
  }

  /* ------------------------------------------------------------ əl (qırmızı qol) */
  var SKIN = '#ffd4ae', EDGE = '#6b4226';
  function skin(shapes) {
    var a = shapes.join('');
    return '<g fill="' + EDGE + '" stroke="' + EDGE + '" stroke-width="3.4" stroke-linejoin="round">' + a + '</g><g fill="' + SKIN + '">' + a + '</g>';
  }
  function sleeve() {
    return '<path d="M9 44H35L38.5 60H5.5Z" fill="#d62839" stroke="#8f1523" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M15 51Q22 54 29 51" stroke="#a31a2b" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '<rect x="7" y="37.5" width="30" height="8.5" rx="4.25" fill="#fff" stroke="#b9c6dd" stroke-width="1.1"/>' +
      '<circle cx="13" cy="41.8" r="1.1" fill="#9db6dc" opacity=".6"/><circle cx="22" cy="42.6" r="1.1" fill="#9db6dc" opacity=".6"/><circle cx="31" cy="41.8" r="1.1" fill="#9db6dc" opacity=".6"/>';
  }
  function handSVG(kind) {
    var s = '<svg viewBox="0 0 44 60" width="33" height="45" aria-hidden="true">', sh, det = '';
    var line = function (d) { return '<path d="' + d + '" stroke="#c9946a" stroke-width="1.1" fill="none" stroke-linecap="round"/>'; };
    if (kind === 'ptr') {
      sh = [R(14, 3, 8.5, 25, 4.25), R(9, 18, 26, 22, 8), R(23, 17, 6.5, 13, 3.25), R(28.5, 19, 6.5, 13, 3.25),
            R(4.5, 22, 9, 16, 4.5, ' transform="rotate(-22 9 30)"')];
      det = line('M23 23V29') + line('M29 24V30') + line('M8 30Q10 33 12 34');
    } else if (kind === 'grab') {
      sh = [R(10, 7, 6.2, 22, 3.1), R(16.6, 3.5, 6.2, 25, 3.1), R(23.2, 4.5, 6.2, 24, 3.1), R(29.8, 9, 6, 20, 3),
            R(9, 20, 27, 19, 8), R(3.5, 21, 8.5, 15, 4.25, ' transform="rotate(-28 8 28)"')];
      det = line('M16.4 12V22') + line('M23 10V22') + line('M29.6 14V22');
    } else {
      sh = [R(8, 14, 28, 25, 9), R(11, 27, 17, 8, 4)];
      det = line('M15 15Q15 22 16.5 26') + line('M22 14Q22 22 22 26') + line('M29 15Q29 22 27.5 26');
    }
    return s + skin(sh) + det + sleeve() + '</svg>';
  }

  /* --------------------------------------------------- yazı (konfet çubuğu) */
  function textSVG() {
    return '<svg viewBox="0 0 20 36" width="15" height="27" aria-hidden="true"><defs><linearGradient id="nyStripe" x1="0" y1="0" x2="0" y2="7" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset=".5" stop-color="#d62839"/><stop offset=".5" stop-color="#fff"/></linearGradient></defs>' +
      '<rect x="7.2" y="5" width="5.6" height="26" rx="2.8" fill="url(#nyStripe)" stroke="#8f1523" stroke-width="1.2"/>' +
      '<rect x="3" y="1.8" width="14" height="4.4" rx="2.2" fill="#22a455" stroke="#fff" stroke-width="1.2"/><rect x="3" y="29.8" width="14" height="4.4" rx="2.2" fill="#22a455" stroke="#fff" stroke-width="1.2"/></svg>';
  }

  /* ------------------------------------------------------------ hədiyyə qutuları */
  var gid = 0;
  function bow(cx, cy, sc, col) {
    var st = ' stroke="rgba(0,0,0,.2)" stroke-width=".8"';
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + sc + ')">' +
      '<path d="M-2 0L-11 15L-4 11L0 16Z" style="fill:' + col + '" opacity=".85"' + st + '/><path d="M2 0L11 15L4 11L0 16Z" style="fill:' + col + '" opacity=".85"' + st + '/>' +
      '<ellipse cx="-10" cy="-6" rx="10.5" ry="6.5" transform="rotate(-26 -10 -6)" style="fill:' + col + '"' + st + '/><ellipse cx="10" cy="-6" rx="10.5" ry="6.5" transform="rotate(26 10 -6)" style="fill:' + col + '"' + st + '/>' +
      '<ellipse cx="-10" cy="-6" rx="5" ry="2.6" transform="rotate(-26 -10 -6)" fill="#000" opacity=".14"/><ellipse cx="10" cy="-6" rx="5" ry="2.6" transform="rotate(26 10 -6)" fill="#000" opacity=".14"/>' +
      '<circle cy="-1" r="4.4" style="fill:' + col + '"' + st + '/><circle cx="-1.2" cy="-2.4" r="1.5" fill="#fff" opacity=".6"/></g>';
  }
  function cap(x1, x2, y) {
    var w = x2 - x1;
    if (w < 8) return '';
    return '<g fill="#fff"><rect x="' + x1 + '" y="' + (y - 5) + '" width="' + w + '" height="9" rx="4.5"/><circle cx="' + (x1 + w * .25) + '" cy="' + (y + 4) + '" r="3.6"/><circle cx="' + (x1 + w * .7) + '" cy="' + (y + 3.6) + '" r="3.2"/></g>';
  }
  function gift(o) {
    var id = 'nyc' + (gid++), x = o.x, y = o.y, w = o.w, h = o.h, lh = Math.round(h * .22);
    var rw = Math.max(8, Math.round(w * .16)), cx = x + w / 2, hh = Math.max(8, Math.round(h * .13)), my = y + h * .42;
    var s = '<clipPath id="' + id + '">' + R(x, y, w, h, 6) + '</clipPath>' + R(x, y, w, h, 6, ' style="fill:' + o.c + '"') + '<g clip-path="url(#' + id + ')">';
    var gx, gy, i;
    if (o.p === 'dots') {
      for (gy = y + 10; gy < y + h; gy += 16) for (gx = x + ((Math.round((gy - y) / 16) % 2) ? 18 : 10); gx < x + w; gx += 16) s += '<circle cx="' + gx + '" cy="' + gy + '" r="2.3" fill="#fff" opacity=".38"/>';
    } else if (o.p === 'stripes') {
      for (i = -h; i < w; i += 15) s += '<path d="M' + (x + i) + ' ' + (y + h) + 'l' + h + ' -' + h + '" stroke="#fff" opacity=".22" stroke-width="5"/>';
    } else if (o.p === 'flake') {
      for (gy = y + 18; gy < y + h; gy += 26) for (gx = x + ((Math.round((gy - y) / 26) % 2) ? 28 : 14); gx < x + w; gx += 28) {
        s += '<path transform="translate(' + gx + ' ' + gy + ')" d="M0-5V5M-4.3-2.5L4.3 2.5M-4.3 2.5L4.3-2.5" stroke="#fff" opacity=".55" stroke-width="1.4" stroke-linecap="round"/>';
      }
    }
    s += '<rect x="' + (x + w * .72) + '" y="' + y + '" width="' + (w * .28) + '" height="' + h + '" fill="#000" opacity=".13"/>' + R(x + 5, y + lh + 5, 6, h - lh - 12, 3, ' fill="#fff" opacity=".16"');
    s += R(cx - rw / 2, y, rw, h, 0, ' style="fill:' + o.r + '"');
    if (o.mid) s += R(x, my, w, hh, 0, ' style="fill:' + o.r + '"');
    s += '</g>';
    s += R(x - 3, y, w + 6, lh, 5, ' style="fill:' + o.c + '"') + R(x - 3, y, w + 6, lh, 5, ' fill="#fff" opacity=".14"') + R(x - 1, y + lh, w + 2, 3, 0, ' fill="#000" opacity=".12"') + R(cx - rw / 2, y, rw, lh, 0, ' style="fill:' + o.r + '"');
    if (o.bow) s += bow(cx, y, o.bow, o.r);
    if (o.mid) s += bow(cx, my + hh / 2 + 1, o.mid, o.r);
    if (o.snow) s += cap(x - 4, cx - rw / 2 - 2, y + 1) + cap(cx + rw / 2 + 2, x + w + 4, y + 1);
    return s;
  }
  function sparkle(x, y, sc, d) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><path class="ny-sp" style="animation-delay:' + d + 's" d="M0-1Q.14-.14 1 0Q.14.14 0 1Q-.14.14-1 0Q-.14-.14 0-1Z" fill="#ffd166"/></g>';
  }
  function strand(x0, y0, cx, cy, x1, y1, n) {
    var s = '<path class="ny-wire2" d="M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '"/>';
    for (var j = 1; j <= n; j++) {
      var t = j / (n + 1), u = 1 - t, bx = u * u * x0 + 2 * u * t * cx + t * t * x1, by = u * u * y0 + 2 * u * t * cy + t * t * y1, c = LC[j % 4];
      s += '<g class="ny-lt" style="animation-delay:' + (-(j * .43) % 1.9).toFixed(2) + 's"><circle cx="' + bx.toFixed(1) + '" cy="' + (by + 5).toFixed(1) + '" r="7" fill="' + c + '" opacity=".3"/><circle cx="' + bx.toFixed(1) + '" cy="' + (by + 5).toFixed(1) + '" r="3.2" fill="' + c + '"/></g>';
    }
    return s;
  }
  function cane(d) {
    return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#d62839" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="5 5"/>';
  }
  function giftsSVG(side) {
    var B = 'var(--c1)', G = '#ffd166', Rd = '#ef476f', W = '#fff', C = '#5ad1ff';
    var s = '<svg viewBox="0 0 300 380" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><ellipse class="ny-snow" cx="150" cy="366" rx="146" ry="13"/>';
    if (side === 'L') {
      s += gift({ x: 44, y: 250, w: 110, h: 112, c: B, r: G, p: 'dots', mid: 1.3, snow: 1 });
      s += gift({ x: 164, y: 292, w: 90, h: 70, c: Rd, r: W, p: 'stripes', mid: 1.05, snow: 1 });
      s += gift({ x: 8, y: 332, w: 32, h: 30, c: C, r: W, p: 'dots', bow: .6 });
      s += gift({ x: 65, y: 180, w: 68, h: 70, c: G, r: B, p: 'stripes' });
      s += gift({ x: 176, y: 246, w: 52, h: 46, c: W, r: Rd, p: 'flake', bow: .85 });
      s += gift({ x: 79, y: 132, w: 40, h: 48, c: Rd, r: G, bow: .85 });
      s += cane('M266 362V324q0-15 13-15q13 0 13 13');
      s += strand(10, 238, 100, 336, 292, 266, 9);
      s += sparkle(30, 196, 9, 0) + sparkle(190, 214, 7, -.8) + sparkle(250, 330, 6, -1.5) + sparkle(100, 112, 8, -.4) + sparkle(276, 280, 5, -1.9);
    } else {
      s += gift({ x: 150, y: 232, w: 100, h: 130, c: Rd, r: G, p: 'flake', mid: 1.3, snow: 1 });
      s += gift({ x: 36, y: 270, w: 96, h: 92, c: G, r: B, p: 'stripes', mid: 1.15, snow: 1 });
      s += gift({ x: 258, y: 332, w: 32, h: 30, c: C, r: W, bow: .6 });
      s += gift({ x: 168, y: 168, w: 64, h: 64, c: B, r: W, p: 'dots' });
      s += gift({ x: 52, y: 222, w: 62, h: 48, c: W, r: Rd, p: 'flake', bow: .9 });
      s += gift({ x: 180, y: 122, w: 40, h: 46, c: G, r: Rd, bow: .85 });
      s += cane('M20 362V328q0-14-12-14');
      s += strand(292, 246, 190, 340, 10, 298, 9);
      s += sparkle(270, 200, 9, -.3) + sparkle(60, 190, 8, -1) + sparkle(140, 150, 7, -1.6) + sparkle(120, 330, 5, -.6) + sparkle(24, 262, 6, -1.2);
    }
    return s + '</svg>';
  }

  /* ----------------------------------------------------------- asılı şar */
  function bauble(x, len, size, fill, t, delay) {
    var h = Math.round(size * 1.2);
    return '<div class="ny-bauble" style="left:' + Math.round(x - size / 2) + 'px;width:' + size + 'px;--t:' + t + 's;animation-delay:' + delay + 's">' +
      '<i style="height:' + len + 'px"></i><svg width="' + size + '" height="' + h + '" viewBox="0 0 40 48" aria-hidden="true">' +
      '<rect x="16" y="0" width="8" height="8" rx="2" fill="#ffd166"/><circle cx="20" cy="28" r="18" style="fill:' + fill + '"/>' +
      '<path d="M3 27Q20 38 37 27" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M4.5 35Q20 44 35.5 35" fill="none" stroke="#ffd166" stroke-opacity=".9" stroke-width="2"/>' +
      '<ellipse cx="13" cy="19" rx="3.8" ry="6" fill="#fff" opacity=".4" transform="rotate(25 13 19)"/></svg></div>';
  }

  /* ----------------------------------------------------- qardan adam başı (avatar) */
  var SNOW_HEAD = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#cfe6ff'/>" +
    "<circle cx='32' cy='36' r='21' fill='#fff' stroke='#a9c7ee' stroke-width='1.6'/>" +
    "<path d='M10.5 31C10.5 10 53.5 10 53.5 31Z' fill='#d62839'/><rect x='9.5' y='28' width='45' height='8' rx='4' fill='#fff' stroke='#b9c6dd' stroke-width='1.2'/>" +
    "<circle cx='32' cy='10.5' r='5.5' fill='#fff' stroke='#b9c6dd' stroke-width='1.2'/>" +
    "<circle cx='25' cy='42' r='2.5' fill='#1b2340'/><circle cx='39' cy='42' r='2.5' fill='#1b2340'/>" +
    "<circle cx='19.5' cy='48' r='3.4' fill='#ff8fa3' opacity='.5'/><circle cx='44.5' cy='48' r='3.4' fill='#ff8fa3' opacity='.5'/>" +
    "<polygon points='32,45 47,48.5 32,51' fill='#ff8c42'/>" +
    "<circle cx='26' cy='54.5' r='1.3' fill='#1b2340'/><circle cx='29' cy='56' r='1.3' fill='#1b2340'/><circle cx='32' cy='56.5' r='1.3' fill='#1b2340'/><circle cx='35' cy='56' r='1.3' fill='#1b2340'/><circle cx='38' cy='54.5' r='1.3' fill='#1b2340'/>" +
    "<path d='M8 59Q32 68 56 59V64H8Z' fill='#d62839'/></svg>";

  /* ================================================================= init */
  function init() {
    var d = document, root = d.documentElement, body = d.body;
    if (!body || d.getElementById('nyStyle')) return;

    var st = d.createElement('style'); st.id = 'nyStyle'; st.textContent = CSS; d.head.appendChild(st);
    root.style.setProperty('--ny-head', 'url("data:image/svg+xml,' + encodeURIComponent(SNOW_HEAD) + '")');

    var off = false; /* hər girişdə açıq başlayır */

    /* qatlar */
    function layer(cls, html) {
      var el = d.createElement('div'); el.className = 'ny-layer ' + cls; el.setAttribute('aria-hidden', 'true');
      if (html) el.innerHTML = html; body.appendChild(el); return el;
    }
    var top = layer('ny-top');
    var gl = layer('ny-gifts', giftsSVG('L')), gr = layer('ny-gifts', giftsSVG('R'));
    var cv = d.createElement('canvas'); cv.className = 'ny-layer ny-snow-canvas'; cv.setAttribute('aria-hidden', 'true'); body.appendChild(cv);

    /* ağac düyməsi (bildirişin yanında) */
    var bell = d.getElementById('notificationButton');
    var btn = d.createElement('button'); btn.type = 'button'; btn.id = 'nyToggle'; btn.innerHTML = treeSVG(24, 32);
    if (bell && bell.parentNode) bell.parentNode.insertBefore(btn, bell); else body.appendChild(btn);

    /* ---------- girlyand + şarlar + yan hədiyyələr ---------- */
    function garland(vw) {
      var S = vw < 700 ? 130 : 190, n = Math.max(1, Math.ceil(vw / S)), per = vw < 700 ? 5 : 8, segW = vw / n;
      var y0 = -6, cy = 26, wire = '', bulbs = '', joints = '', k = 0, cols = ['#ffd166', '#ff5d8f', '#ffffff', '#5ad1ff', '#8cff9e'];
      for (var i = 0; i < n; i++) {
        var x0 = i * segW, x1 = x0 + segW, cx = (x0 + x1) / 2;
        wire += (i ? '' : 'M' + x0 + ' ' + y0) + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y0;
        joints += '<circle cx="' + x1 + '" cy="' + y0 + '" r="2.6" class="ny-cap"/>';
        for (var j = 1; j <= per; j++, k++) {
          var t = j / (per + 1), u = 1 - t;
          var bx = u * u * x0 + 2 * u * t * cx + t * t * x1, by = u * u * y0 + 2 * u * t * cy + t * t * y0;
          var dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dY = 2 * u * (cy - y0) + 2 * t * (y0 - cy);
          var ang = Math.atan2(dY, dx) * 180 / Math.PI, c = cols[k % cols.length];
          bulbs += '<g class="ny-bl b' + (k % 3) + '" transform="translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">' +
            '<rect x="-2" y="0" width="4" height="5" rx="1" class="ny-cap"/><circle cy="11" r="9" fill="' + c + '" opacity=".26"/><ellipse cy="11" rx="3.6" ry="5.4" fill="' + c + '"/></g>';
        }
      }
      return '<svg width="' + vw + '" height="50" viewBox="0 0 ' + vw + ' 50"><path class="ny-wire" d="' + wire + '"/>' + joints + bulbs + '</svg>';
    }
    function layout() {
      var vw = root.clientWidth, pw = Math.min(1180, vw - 32), g = (vw - pw) / 2;
      var show = g >= 120, w = Math.min(300, g - 24), html = garland(vw);
      root.classList.toggle('ny-wide', show);
      if (show) {
        var o = ((g - w) / 2) + 'px';
        [gl, gr].forEach(function (el) { el.style.width = w + 'px'; el.style.setProperty('--nyw', w + 'px'); });
        gl.style.left = o; gr.style.right = o;
        var sc = Math.min(1, g / 200), R0 = vw - g;
        html += bauble(g * .22, 92 * sc + 20, 36 * sc, '#ef476f', 4.2, -.6) +
                bauble(g * .52, 172 * sc + 20, 44 * sc, 'var(--c1)', 5.1, -2.1) +
                bauble(g * .80, 126 * sc + 20, 38 * sc, '#ffd166', 4.6, -1.3) +
                bauble(R0 + g * .20, 120 * sc + 20, 36 * sc, '#ffd166', 4.9, -.9) +
                bauble(R0 + g * .50, 70 * sc + 20, 40 * sc, 'var(--c1)', 4.1, -2.6) +
                bauble(R0 + g * .78, 150 * sc + 20, 36 * sc, '#ef476f', 5.3, -1.7);
      }
      top.innerHTML = html;
    }
    var rt; layout();
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); sizeCanvas(); }, 120); });

    /* ---------- qar ---------- */
    var ctx = cv.getContext('2d'), W = 0, H = 0, flakes = [], raf = 0, last = 0;
    function newFlake(any) {
      var r = 1.2 + Math.random() * 2.6;
      return { x: Math.random() * (W || 1200), y: any ? Math.random() * (H || 800) : -8, r: r, vy: .35 + r * .26, ph: Math.random() * 6.28, sp: .012 + Math.random() * .02 };
    }
    function draw(dt, t) {
      ctx.clearRect(0, 0, W, H);
      var dark = body.classList.contains('dark'), wind = Math.sin(t / 4000) * .22 + .1;
      ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.strokeStyle = 'rgba(0,38,156,.3)'; ctx.lineWidth = 1;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += f.sp * dt; f.y += f.vy * dt; f.x += (Math.sin(f.ph) * .45 + wind) * dt;
        if (f.y > H + 8) { flakes[i] = f = newFlake(false); f.x = Math.random() * W; }
        if (f.x > W + 8) f.x = -8; else if (f.x < -8) f.x = W + 8;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
        if (!dark) ctx.stroke();
      }
    }
    function sizeCanvas() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = root.clientWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cnt = Math.min(130, Math.max(40, Math.round(W * H / 16000)));
      while (flakes.length < cnt) flakes.push(newFlake(true));
      flakes.length = cnt;
      if (reduce) draw(0, 0);
    }
    function loop(t) {
      raf = 0;
      if (off || d.hidden) return;
      var dt = Math.min(40, t - last) / 16.7; last = t;
      draw(dt, t);
      raf = requestAnimationFrame(loop);
    }
    function startSnow() { if (reduce || raf || off || d.hidden) return; last = performance.now(); raf = requestAnimationFrame(loop); }
    sizeCanvas(); startSnow();
    d.addEventListener('visibilitychange', startSnow);

    /* ---------- profil: qardan adam başı ---------- */
    var avTimer = 0;
    function paintAvatars() {
      avTimer = 0;
      var av = d.querySelectorAll('.pa-avatar');
      for (var i = 0; i < av.length; i++) {
        if (!av[i].querySelector(':scope > .ny-sm')) {
          var sm = d.createElement('span'); sm.className = 'ny-sm'; sm.setAttribute('aria-hidden', 'true'); av[i].appendChild(sm);
        }
      }
    }
    function schedAvatars() { if (!avTimer) avTimer = requestAnimationFrame(paintAvatars); }
    new MutationObserver(schedAvatars).observe(body, { childList: true, subtree: true });
    paintAvatars();

    /* ---------- kursor ---------- */
    var cur = null, down = false, base = 'def', lastT = null, mx = -100, my = -100, vx = 0, sw = -16, raf2 = 0;
    function curShow() {
      if (!cur) return;
      var s = base;
      if (down && s === 'grab') s = 'grabbing';
      cur.setAttribute('data-s', s);
      cur.classList.toggle('down', down);
    }
    if (fineMouse) {
      cur = d.createElement('div'); cur.id = 'nyCursor'; cur.className = 'ny-layer'; cur.setAttribute('aria-hidden', 'true'); cur.setAttribute('data-s', 'def');
      var pc = function (cls, html, hx, hy) { return '<div class="cu ' + cls + '" style="left:' + (-hx) + 'px;top:' + (-hy) + 'px;transform-origin:' + hx + 'px ' + hy + 'px">' + html + '</div>'; };
      cur.innerHTML =
        pc('cu-def', treeSVG(30, 41), 15, 2) +
        pc('cu-no', treeSVG(30, 41, true), 15, 2) +
        pc('cu-ptr', handSVG('ptr'), 14, 2) +
        pc('cu-grab', handSVG('grab'), 17, 16) +
        pc('cu-fist', handSVG('fist'), 17, 18) +
        pc('cu-txt', textSVG(), 7.5, 13.5);
      body.appendChild(cur);

      var PTR = 'a[href],button,summary,select,label,input,[role="button"],[role="tab"],[role="link"],[role="menuitem"],[onclick],.p-head,.card,.tile,.arr,.dot,.dock-tab,.nb,.corner-action,.pa-trigger,.notice-permission,.notice-close,.consent-btn,.site-update-close,.panel:not(.selected):not(.open)';
      var TXT = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range]):not([type=file]):not([type=color]),textarea,[contenteditable=""],[contenteditable="true"]';
      var detect = function (el) {
        if (!el || !el.closest) return 'def';
        if (el.closest('[disabled],[aria-disabled="true"]')) return 'no';
        if (el.closest(TXT)) return 'text';
        if (el.closest('[data-cursor="grab"],[draggable="true"]')) return 'grab';
        if (el.closest(PTR)) return 'ptr';
        return 'def';
      };
      var frame = function () {
        raf2 = 0;
        cur.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
        var tgt = reduce ? -16 : -16 + Math.max(-16, Math.min(16, vx * .9));
        sw += (tgt - sw) * .3;
        cur.style.setProperty('--sw', sw.toFixed(1) + 'deg');
        vx *= .8;
        if (Math.abs(vx) > .2 || Math.abs(tgt - sw) > .2) raf2 = requestAnimationFrame(frame);
      };
      var burst = function (x, y) {
        if (reduce || off) return;
        for (var i = 0; i < 9; i++) {
          var p = d.createElement('i'), a = Math.random() * 6.283, dist = 22 + Math.random() * 26, c = LC[i % 4];
          p.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;width:5px;height:5px;border-radius:50%;pointer-events:none;z-index:2147483001;background:' + c + ';box-shadow:0 0 6px ' + c;
          body.appendChild(p);
          var an = p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
            { transform: 'translate(calc(-50% + ' + Math.cos(a) * dist + 'px),calc(-50% + ' + Math.sin(a) * dist + 'px)) scale(.2)', opacity: 0 }],
            { duration: 480 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)' });
          an.onfinish = (function (el) { return function () { el.remove(); }; })(p);
        }
      };
      d.addEventListener('mousemove', function (e) {
        vx = e.movementX || (e.clientX - mx); mx = e.clientX; my = e.clientY;
        if (e.target !== lastT) { lastT = e.target; base = detect(e.target); curShow(); }
        cur.classList.add('vis');
        if (!raf2) raf2 = requestAnimationFrame(frame);
      }, { passive: true });
      d.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        down = true; base = detect(e.target); curShow(); burst(e.clientX, e.clientY);
      }, true);
      var up = function () { down = false; curShow(); };
      d.addEventListener('mouseup', up, true);
      window.addEventListener('blur', up);
      d.documentElement.addEventListener('mouseleave', function () { cur.classList.remove('vis'); });
      d.documentElement.addEventListener('mouseenter', function () { cur.classList.add('vis'); });
    }

    /* ---------- aç / söndür ---------- */
    function apply() {
      root.classList.toggle('ny-off', off);
      root.classList.toggle('ny-cur', !!cur && !off);
      var label = off ? 'Yeni il bəzəyini yandır' : 'Yeni il bəzəyini söndür';
      btn.title = label; btn.setAttribute('aria-label', label); btn.setAttribute('aria-pressed', String(!off));
      if (off) { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); } else startSnow();
    }
    btn.addEventListener('click', function () { off = !off; apply(); });
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
