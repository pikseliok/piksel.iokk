const API = "https://api.github.com";
const TOKEN_INFO = "https://oauth2.googleapis.com/tokeninfo";
const ACCOUNT_API = "https://piksel-nhn.pikseliok.workers.dev";
const ANNOUNCEMENTS_API = "https://script.google.com/macros/s/AKfycbwN4XLEMdN1bTnOfpqVR-Nh-ILpkhAo08Bi6bbm21jwJB75XrNW3geEivf9ASJPusDv9Q/exec";
const ANNOUNCEMENTS_ADMIN_DEVICE = "00000000-0000-4000-8000-000000000001";
const MAX_BODY_BYTES = 900_000;
const MAX_QUESTIONS = 500;
const PACKAGE_ROOT = "admin/packages/";
const SEARCH_PATH = "suallar-data.js";
const CATALOG_PATH = "published-packages.js";
const NOTIFICATIONS_KEY = "site-notifications";
const ANNOUNCEMENT_EVENTS_KEY = "site-announcement-events";
const DEFAULT_PACKAGE_ICON = "https://i.ibb.co/3mjVHt5R/Yeni-Proje-2.png";
/* Paket səhifəsinin şablonu (nümunə HTML əsasında) */
const PAGE_TEMPLATE = [
  "<!doctype html>",
  "<html lang=\"az\">",
  "<head>",
  "<meta charset=\"UTF-8\">",
  "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">",
  "<meta name=\"theme-color\" content=\"#b8d5ff\">",
  "<title>πksel - {{TITLE}}</title>",
  "<link href=\"https://cdn.phototourl.com/member/2026-10-03-7c990532-b6d4-4529-87ea-f322379e1f97.png\" rel=\"icon\" type=\"image/png\">",
  "<link href=\"https://cdn.phototourl.com/member/2026-10-03-7c990532-b6d4-4529-87ea-f322379e1f97.png\" rel=\"apple-touch-icon\">",
  "<link href=\"https://fonts.googleapis.com\" rel=\"preconnect\">",
  "<link href=\"https://fonts.gstatic.com\" rel=\"preconnect\" crossorigin>",
  "<link href=\"https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500&display=swap\" rel=\"stylesheet\">",
  "<script src=\"https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js\"></script>",
  "<script src=\"https://www.gstatic.com/firebasejs/12.19.0/firebase-database-compat.js\"></script>",
  "<style>",
  "/* ---------- font sizes per device ---------- */",
  ":root{--fs:18px;--pt:calc(var(--fs) + 1px);--pi:var(--fs);--pr:var(--fs);--pq:var(--fs);--nv:12px;--nbs:56px;--nbg:10px;--cs:72px;--cp:8px;--cg:10px}",
  "@media (max-width:700px){:root{--fs:16px;--nbs:52px;--nbg:8px;--cs:56px;--cg:6px}}",
  "@media (max-width:420px){:root{--fs:13px}}",
  "@media (max-width:374px){:root{--cs:46px;--cp:5px}}",
  "@media (max-width:360px){:root{--nbs:46px}}",
  "@media (max-width:330px){:root{--cs:38px;--cp:4px}}",
  "body{--page:#b8d5ff;--c1:#00269C;--fg:#b8d5ff;--accent:#00269C;--nav:rgba(255,255,255,.35);--navb:rgba(17,92,251,.2);--soft:rgba(184,213,255,.16);--soft2:rgba(184,213,255,.28);--line:rgba(184,213,255,.26)}",
  "body.dark{--page:#000521;--c1:#6ca2f9;--fg:#000521;--accent:#6ca2f9;--nav:rgba(108,162,249,.2);--navb:rgba(108,162,249,.2);--soft:rgba(0,5,33,.12);--soft2:rgba(0,5,33,.2);--line:rgba(0,5,33,.2)}",
  "*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}",
  "a,button{-webkit-touch-callout:none;font:inherit}",
  "a{color:inherit;text-decoration:none}",
  "button{-webkit-user-select:none;user-select:none}",
  "html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}",
  "body{min-height:100vh;background:var(--page);color:var(--accent);font-family:Montserrat,system-ui,sans-serif;overflow-x:hidden;transition:background .6s ease,color .6s ease;-webkit-font-smoothing:antialiased}",
  ".page{width:calc(100% - 32px);max-width:1280px;margin:0 auto;padding:16px 0 60px}",
  ".frame{animation:frameIn .6s cubic-bezier(.18,.8,.24,1) backwards;animation-delay:var(--frame-delay,calc(var(--i) * .1s))}",
  ".rise{animation:riseIn .6s cubic-bezier(.18,.8,.24,1) backwards;animation-delay:var(--rise-delay,calc(var(--i,0) * .1s + .5s))}",
  "@keyframes frameIn{from{opacity:0;transform:translateY(28px)}}",
  "@keyframes riseIn{from{opacity:0;transform:translateY(22px)}}",
  "",
  "/* ---------- layout ---------- */",
  ".layout{display:flex;flex-direction:column;gap:14px;transition:filter .5s cubic-bezier(.25,1,.5,1);will-change:filter}",
  "body.img-zoomed .layout{filter:blur(8px);pointer-events:none}",
  ".side{display:flex;flex-direction:column;gap:14px}",
  ".work{min-width:0}",
  ".questions-container{display:flex;flex-direction:column;gap:14px}",
  "@media (min-width:1001px){",
  ".layout{display:grid;grid-template-columns:320px minmax(0,1fr);align-items:start;gap:16px}",
  ".side{position:sticky;top:16px}",
  ".info-card{padding:20px}",
  ".tours-card{padding:14px}",
  "}",
  "@media (max-width:700px){",
  ".page{width:calc(100% - 24px);padding-top:10px}",
  ".layout,.side,.questions-container{gap:10px}",
  "}",
  "",
  "/* ---------- cards ---------- */",
  ".card{border-radius:28px;padding:22px 24px;background:var(--c1);color:var(--fg);word-wrap:break-word;overflow-wrap:break-word;transition:background .6s ease,color .6s ease,transform .35s cubic-bezier(.18,.8,.22,1)}",
  "@media (max-width:700px){.card{border-radius:22px;padding:16px}}",
  "@media (max-width:420px){.card{padding:14px}}",
  ".game-title{font-size:var(--pt);font-weight:700;line-height:1.15;letter-spacing:-.7px;margin-bottom:14px}",
  ".info-row{font-size:var(--pi);line-height:1.5;margin-bottom:6px;font-weight:500}",
  ".info-row:last-child{margin-bottom:0}",
  ".info-label{font-weight:700}",
  ".info-val{font-weight:500}",
  "",
  "/* tours */",
  ".tour-buttons{display:flex;flex-direction:column;gap:8px}",
  ".tour-btn{width:100%;background:var(--soft);color:var(--fg);border:0;padding:11px 16px;border-radius:16px;font-size:var(--pr);font-weight:700;cursor:pointer;text-align:left;transition:background .35s ease,color .35s ease,transform .25s ease}",
  ".tour-btn.active{background:var(--fg);color:var(--c1)}",
  "@media (hover:hover){.tour-btn:not(.active):hover{transform:translateY(-2px)}}",
  ".tour-btn:active{transform:scale(.96)}",
  "",
  "/* glass toggle (same glass as the homepage dock) */",
  ".global-toggle-btn{position:relative;isolation:isolate;overflow:hidden;width:100%;padding:14px 16px;border-radius:24px;border:1px solid rgba(255,255,255,.5);color:var(--accent);font-size:var(--pr);font-weight:700;text-align:center;cursor:pointer;background:linear-gradient(135deg,rgba(255,255,255,.2),rgba(255,255,255,.04) 48%,rgba(255,255,255,.1));-webkit-backdrop-filter:blur(24px) saturate(1.8);backdrop-filter:blur(24px) saturate(1.8);box-shadow:inset 0 1px 0 rgba(255,255,255,.72),inset 0 -1px 0 rgba(255,255,255,.18);transition:transform .25s ease,color .6s ease}",
  ".global-toggle-btn::before{content:\"\";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse 75% 55% at 8% 0%,rgba(255,255,255,.62),transparent 72%),linear-gradient(118deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.08) 18%,transparent 42%,rgba(255,255,255,.07) 76%,rgba(255,255,255,.2) 100%)}",
  "body.dark .global-toggle-btn{background:linear-gradient(135deg,rgba(108,162,249,.14),rgba(0,5,33,.28) 48%,rgba(108,162,249,.08));border-color:rgba(108,162,249,.46);box-shadow:inset 0 1px 0 rgba(108,162,249,.24),inset 0 -1px 0 rgba(108,162,249,.16)}",
  "body.dark .global-toggle-btn::before{background:radial-gradient(ellipse 72% 48% at 8% 0%,rgba(108,162,249,.24),transparent 72%),linear-gradient(118deg,rgba(108,162,249,.13) 0%,rgba(108,162,249,.055) 18%,transparent 42%,rgba(108,162,249,.035) 76%,rgba(108,162,249,.12) 100%)}",
  "@media (hover:hover){.global-toggle-btn:hover{transform:translateY(-2px)}}",
  ".global-toggle-btn:active{transform:scale(.97)}",
  "",
  "/* ---------- questions ---------- */",
  ".q-text{font-size:var(--pq);font-weight:500;line-height:1.55;cursor:pointer}",
  ".q-text b{font-weight:700}",
  ".mat-row{font-size:var(--pq);font-weight:500;line-height:1.55;margin-top:10px}",
  ".mat-after{margin-top:12px}",
  ".req-img-wrapper{position:relative;display:inline-block;max-width:100%;margin-top:6px;vertical-align:top}",
  ".req-img{display:block;width:auto;height:auto;max-height:40px;max-width:100%;border-radius:8px;cursor:pointer;transform-origin:center center;will-change:transform;position:relative;z-index:1}",
  ".ans-panel{max-height:0;overflow:hidden;opacity:0;transition:max-height .35s cubic-bezier(0,1,0,1),opacity .25s ease,margin-top .25s ease;margin-top:0;border-top:1px solid var(--line)}",
  ".q-card.active .ans-panel{max-height:3000px;opacity:1;margin-top:14px;padding-top:12px}",
  ".ans-row{font-size:var(--pq);font-weight:500;line-height:1.55;margin-bottom:8px}",
  ".ans-row:last-child{margin-bottom:0}",
  ".ans-label{font-weight:700}",
  ".ans-row a{text-decoration:underline;word-break:break-all}",
  ".author-row{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}",
  ".added-strip{width:100%;margin-top:14px;padding:8px 14px;border-radius:14px;background:var(--c1);color:var(--fg);font-size:var(--pq);font-weight:500;line-height:1.4;text-align:left}",
  ".added-strip b{font-weight:700}",
  ".added-strip a{color:inherit;text-decoration:none;cursor:pointer}",
  "@media (max-width:700px){.added-strip{padding:8px 12px;border-radius:12px}}",
  ".act-group{flex:0 0 auto;display:flex;align-items:flex-start;gap:8px}",
  ".like-wrap{display:flex;flex-direction:column;align-items:center}",
  ".copy-btn,.like-btn{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:none;cursor:pointer;display:grid;place-items:center;background:var(--soft);color:var(--fg);transition:background .25s ease,color .25s ease,transform .2s ease}",
  ".copy-btn:hover,.like-btn:hover{transform:translateY(-1px);background:var(--soft2)}",
  ".copy-btn:active,.like-btn:active{transform:scale(.9);transition-duration:.3s}",
  ".copy-btn.copied{background:var(--fg);color:var(--c1)}",
  ".copy-icon{width:16px;height:16px;display:block}",
  ".copy-icon .check-path{display:none}",
  ".copy-btn.copied .copy-icon .clip-path{display:none}",
  ".copy-btn.copied .copy-icon .check-path{display:block}",
  ".like-icon{width:18px;height:18px;display:block;overflow:visible}",
  ".like-icon .outline{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}",
  ".like-icon .fill{fill:currentColor;transform:scale(0);transform-origin:12px 12.5px;transition:transform .3s ease-in}",
  ".like-btn.liked .fill{transform:scale(1);transition:transform .42s cubic-bezier(.34,1.56,.64,1)}",
  ".like-count{display:block;text-align:center;font-size:12px;font-weight:700;line-height:1;margin-top:4px;min-width:20px}",
  "",
  "/* ---------- bottom blurred navbar ---------- */",
  ".navbar{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:900;display:flex;gap:var(--nbg);padding:8px;border-radius:44px;background:var(--nav);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);box-shadow:0 10px 30px rgba(0,20,110,.18),inset 0 0 0 1px rgba(255,255,255,.25);font-size:var(--nv);animation:navIn .8s cubic-bezier(.18,.8,.24,1) .6s backwards}",
  "@keyframes navIn{from{opacity:0;transform:translate(-50%,60px)}}",
  ".nb{position:relative;width:var(--nbs);height:var(--nbs);border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:var(--accent);background:var(--navb);transition:transform .25s ease,background .4s ease,color .4s ease}",
  ".nb:hover{transform:translateY(-3px)}.nb:active{transform:scale(.92)}",
  ".nb.active{background:var(--c1);color:var(--fg)}",
  ".nb svg{width:28px;height:28px;overflow:visible;fill:currentColor;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}",
  ".nb svg.search-i{fill:none;stroke-width:1.9}",
  ".nb svg.theme-icon{fill:none;stroke:none}",
  "body.dark .navbar{background:rgba(0,9,34,.72)}",
  "body.dark .nb{background:rgba(108,162,249,.2);color:#6ca2f9}",
  "body.dark .nb:hover,body.dark .nb.active{background:#6ca2f9;color:#000521}",
  ".pop .home-i{animation:homeA .55s cubic-bezier(.3,1.5,.5,1)}",
  "@keyframes homeA{0%{transform:scale(1)}35%{transform:translateY(-6px) scale(1.18)}65%{transform:translateY(1px) scale(.92)}100%{transform:none}}",
  ".pop .search-i{animation:srch .6s ease}",
  ".search-i{transform-origin:50% 50%}",
  "@keyframes srch{0%{transform:none}30%{transform:translate(-3px,-3px) rotate(-18deg) scale(.85)}65%{transform:translate(2px,2px) rotate(10deg) scale(1.2)}100%{transform:none}}",
  ".phone-i{transform-origin:50% 50%}",
  ".nb:hover .phone-i{animation:ring .9s ease infinite}",
  ".pop .phone-i{animation:ring .6s ease!important}",
  "@keyframes ring{0%,100%{transform:none}15%{transform:rotate(-16deg) scale(1.1)}30%{transform:rotate(14deg) scale(1.1)}45%{transform:rotate(-12deg) scale(1.1)}60%{transform:rotate(10deg) scale(1.1)}75%{transform:rotate(-5deg)}}",
  ".theme-icon{width:28px;height:28px}",
  ".ray{stroke:currentColor;stroke-width:2;stroke-linecap:round}",
  "body.dark .ray{opacity:0}",
  ".core{transform:scale(.68);transform-origin:16px 16px}",
  ".bite{transform:translate(14px,-14px)}",
  "body.dark .core{transform:scale(1)}",
  "body.dark .bite{transform:translate(0,0)}",
  "body.ready .bite,body.ready .core{transition:transform .6s cubic-bezier(.4,0,.2,1)}",
  "@media (max-width:360px){.nb svg{width:25px;height:25px}}",
  "",
  "/* back-to-packages glass circle, left of the (still centered) navbar */",
  ".backbtn{position:fixed;z-index:900;width:var(--cs);height:var(--cs);padding:var(--cp);border-radius:50%;display:grid;place-items:center;left:calc(50% - (var(--nbs) * 4 + var(--nbg) * 3 + 16px) / 2 - var(--cg) - var(--cs));bottom:calc(max(14px,env(safe-area-inset-bottom)) + (var(--nbs) + 16px - var(--cs)) / 2);background:var(--nav);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);box-shadow:0 10px 30px rgba(0,20,110,.18),inset 0 0 0 1px rgba(255,255,255,.25);animation:backIn .8s cubic-bezier(.18,.8,.24,1) .6s backwards;-webkit-user-select:none;user-select:none}",
  "@keyframes backIn{from{opacity:0;transform:translateY(60px)}}",
  ".bk{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;color:var(--accent);background:var(--navb);transition:transform .25s ease,background .4s ease,color .4s ease}",
  ".bk svg{width:52%;height:52%;overflow:visible;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}",
  ".backbtn:hover .bk{transform:translateY(-3px)}",
  ".backbtn:active .bk{transform:scale(.92)}",
  ".pop .back-i{animation:backA .5s cubic-bezier(.3,1.5,.5,1)}",
  "@keyframes backA{0%{transform:none}35%{transform:translateX(-6px) scale(1.12)}65%{transform:translateX(1px) scale(.95)}100%{transform:none}}",
  "body.dark .backbtn{background:rgba(0,9,34,.72)}",
  "body.dark .bk{background:rgba(108,162,249,.2);color:#6ca2f9}",
  "body.dark .backbtn:hover .bk{background:#6ca2f9;color:#000521}",
  "",
  "/* ---------- footer ---------- */",
  "footer{background:var(--c1);color:var(--fg);min-height:110px;padding:20px 20px 96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;transition:background .6s ease,color .6s ease}",
  ".footer-line{font-size:var(--fs);line-height:1.4;font-weight:500}",
  ".footer-link{transition:opacity .25s ease,transform .25s ease}",
  ".footer-link:hover{opacity:.72;transform:translateY(-1px)}",
  "",
  ".copy-btn:focus-visible,.like-btn:focus-visible,.q-text:focus-visible,.tour-btn:focus-visible,.global-toggle-btn:focus-visible,.footer-link:focus-visible{outline:3px solid currentColor;outline-offset:4px}",
  "@media (prefers-reduced-motion:reduce){*,::after,::before{scroll-behavior:auto!important;animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:1ms!important}}",
  "</style>",
  "</head>",
  "<body>",
  "<div class=\"page\">",
  "<main>",
  "<div class=\"layout\">",
  "<aside class=\"side\">",
  "<div class=\"frame card info-card\" style=\"--i:1\">{{INFO_CARD}}</div>",
  "<div class=\"frame card tours-card\" style=\"--i:2\"><div class=\"rise tour-buttons\">{{TOUR_BUTTONS}}</div></div>",
  "<button class=\"frame global-toggle-btn\" onclick=\"toggleAllAnswers()\" id=\"globalToggleBtn\" style=\"--i:3\"><span class=\"rise\" id=\"globalToggleLabel\">Bütün cavabları göstər</span></button>",
  "</aside>",
  "<section class=\"work\" aria-label=\"Suallar\"><div class=\"questions-container\" id=\"questionsContainer\"></div></section>",
  "</div>",
  "</main>",
  "</div>",
  "",
  "<footer><div class=\"footer-line\">Unikal İntellektual Oyunlar Platforması</div><a class=\"footer-line footer-link\" href=\"https://www.instagram.com/piksel.iok\" rel=\"noopener noreferrer\" target=\"_blank\">©πksel intellektual oyunlar klubu</a> <a class=\"footer-line footer-link\" href=\"https://www.instagram.com/onurelzh\" rel=\"noopener noreferrer\" target=\"_blank\">©Onur Əlizadə</a></footer>",
  "",
  "<a href=\"paketler\" class=\"backbtn\" aria-label=\"Paketlərə qayıt\" title=\"Paketlərə qayıt\"><span class=\"bk\"><svg viewBox=\"0 0 24 24\" class=\"back-i\" aria-hidden=\"true\"><path d=\"M19 12H5M11 6l-6 6 6 6\"/></svg></span></a>",
  "",
  "<nav class=\"navbar\" aria-label=\"Əsas naviqasiya\">",
  "<a href=\"/\" class=\"nb\" aria-label=\"Əsas Səhifə\" title=\"Əsas Səhifə\"><svg viewBox=\"0 0 24 24\" class=\"home-i\" aria-hidden=\"true\"><path d=\"M4 11.2 12 4.4l8 6.8V19a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 19z\" stroke-width=\"2.2\"/></svg></a>",
  "<a href=\"sual_axtarisi\" class=\"nb\" id=\"searchBtn\" aria-label=\"Sual axtarışı\" title=\"Sual axtarışı\"><svg viewBox=\"0 0 24 24\" class=\"search-i\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"M20.5 20.5 16 16\"/></svg></a>",
  "<a href=\"elaqe\" class=\"nb\" aria-label=\"Bizimlə Əlaqə\" title=\"Bizimlə Əlaqə\"><svg viewBox=\"0 0 24 24\" class=\"phone-i\" aria-hidden=\"true\"><path d=\"M6.8 3.6h2.5c.5 0 .9.3 1 .8l.5 2.7c.1.4-.1.8-.4 1l-1.5 1.2a11.5 11.5 0 0 0 5.2 5.2l1.2-1.5c.3-.3.7-.5 1-.4l2.7.5c.5.1.8.5.8 1v2.5c0 1-.8 1.8-1.8 1.8C10.6 18.4 5 12.8 5 5.4c0-1 .8-1.8 1.8-1.8z\" stroke-width=\"1.4\"/></svg></a>",
  "<button class=\"nb\" type=\"button\" id=\"themeToggle\" aria-label=\"Gecə rejiminə keç\" title=\"Rejimi dəyiş\"><svg viewBox=\"0 0 32 32\" aria-hidden=\"true\" class=\"theme-icon\" id=\"themeIcon\"><defs><mask height=\"32\" id=\"biteMask\" maskUnits=\"userSpaceOnUse\" width=\"32\" x=\"0\" y=\"0\"><rect fill=\"#fff\" height=\"32\" width=\"32\"/><circle cx=\"21\" cy=\"11\" r=\"7.5\" fill=\"#000\" class=\"bite\"/></mask></defs><g class=\"rays\"><g transform=\"rotate(0 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(45 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(90 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(135 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(180 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(225 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(270 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g><g transform=\"rotate(315 16 16)\"><line class=\"ray\" x1=\"16\" x2=\"16\" y1=\"3.5\" y2=\"6.5\"/></g></g><g mask=\"url(#biteMask)\"><circle cx=\"16\" cy=\"16\" r=\"9\" fill=\"currentColor\" class=\"core\"/></g></svg></button>",
  "</nav>",
  "",
  "<script>document.addEventListener(\"contextmenu\",function(e){e.preventDefault()}),document.addEventListener(\"keydown\",function(e){if(123===e.keyCode||e.ctrlKey&&e.shiftKey&&73===e.keyCode||e.ctrlKey&&e.shiftKey&&74===e.keyCode||e.ctrlKey&&85===e.keyCode||e.ctrlKey&&83===e.keyCode)return e.preventDefault(),!1})</script>",
  "<script>const PKG_ID={{PKG_ID}},ADDER={{ADDER}},toursData={{TOURS_DATA}};let currentTour=1,allExpanded=!1,activeZoomedImg=null,activeClone=null,firstRender=!0;const themeToggle=document.getElementById(\"themeToggle\"),rays=[...document.querySelectorAll(\".ray\")];function animateRays(n){rays.forEach(a=>{a.getAnimations().forEach(a=>a.cancel());const i=a.animate(n?[{transform:\"translateY(0)\",opacity:1},{transform:\"translateY(-14px)\",opacity:0}]:[{transform:\"translateY(11px)\",opacity:0},{transform:\"translateY(0)\",opacity:1}],{duration:n?520:620,delay:n?0:180,easing:\"cubic-bezier(.4,0,.2,1)\",fill:\"both\"});i.onfinish=()=>i.cancel()})}function setTheme(a,i){document.body.classList.toggle(\"dark\",a);try{localStorage.setItem(\"piksel-theme\",a?\"dark\":\"light\")}catch(a){}themeToggle.setAttribute(\"aria-label\",a?\"Gündüz rejiminə keç\":\"Gecə rejiminə keç\");var m=document.querySelector('meta[name=theme-color]');m&&(m.content=a?\"#010033\":\"#b8d5ff\");i&&animateRays(a)}function initTheme(){let a=null;try{a=localStorage.getItem(\"piksel-theme\")}catch(a){}return\"dark\"===a?setTheme(!0,!1):\"light\"===a?setTheme(!1,!1):void setTheme(!(!window.matchMedia||!window.matchMedia(\"(prefers-color-scheme: dark)\").matches),!1)}function getDeviceId(){let i=\"\";try{i=localStorage.getItem(\"piksel-dev\")||\"\",i||(i=window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now(),localStorage.setItem(\"piksel-dev\",i))}catch(a){i=i||\"dev\"+Math.random().toString(36).slice(2)+Date.now()}return i.replace(/[.#$\\[\\]\\/]/g,\"_\")}themeToggle.addEventListener(\"click\",()=>setTheme(!document.body.classList.contains(\"dark\"),!0)),initTheme(),requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add(\"ready\")));document.querySelectorAll(\"a.nb,a.backbtn\").forEach(function(a){a.addEventListener(\"click\",function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();a.classList.remove(\"pop\");void a.offsetWidth;a.classList.add(\"pop\");setTimeout(function(){location.href=a.getAttribute(\"href\")},500)})});const DEV=getDeviceId();let likeCounts={},myLikes={},countsRef=null,myRef=null;const likeBusy={};function likeKey(a,i){return\"t\"+a+\"q\"+i}try{const r={apiKey:\"AIzaSyCZYcmev92Nok-VgmDFcZBdcZl0JhSWIls\",authDomain:\"piksel-breyn-rinq.firebaseapp.com\",databaseURL:\"https://piksel-breyn-rinq-default-rtdb.firebaseio.com\",projectId:\"piksel-breyn-rinq\",storageBucket:\"piksel-breyn-rinq.firebasestorage.app\",messagingSenderId:\"284823608972\",appId:\"1:284823608972:web:58dfcbcbfde0119affa5a9\"};firebase.apps.length||firebase.initializeApp(r);const s=firebase.database();countsRef=s.ref(\"likeCounts/\"+PKG_ID),myRef=s.ref(\"userLikes/\"+DEV+\"/\"+PKG_ID)}catch(a){countsRef=null,myRef=null}try{const u=JSON.parse(localStorage.getItem(\"piksel-likes-\"+PKG_ID)||\"null\");u&&(likeCounts=u.counts||{},myLikes=u.mine||{})}catch(a){}function saveLikeCache(){try{localStorage.setItem(\"piksel-likes-\"+PKG_ID,JSON.stringify({counts:likeCounts,mine:myLikes}))}catch(a){}}function updateLikeUI(){document.querySelectorAll(\".like-btn\").forEach(a=>{var i=a.dataset.k,i=!!myLikes[i];a.classList.toggle(\"liked\",i),a.setAttribute(\"aria-pressed\",i),a.setAttribute(\"aria-label\",i?\"Bəyənməni geri çək\":\"Bəyən\")}),document.querySelectorAll(\".like-count\").forEach(a=>{a.textContent=Math.max(0,likeCounts[a.dataset.k]||0)})}async function toggleLike(a){if(!likeBusy[a]&&countsRef){likeBusy[a]=!0;const r=!!myLikes[a];var i={...myLikes},n={...likeCounts};myLikes[a]=!r,myLikes[a]||delete myLikes[a],likeCounts[a]=Math.max(0,(likeCounts[a]||0)+(r?-1:1)),updateLikeUI();try{(await myRef.child(a).transaction(a=>r?a?null:void 0:!a||void 0)).committed&&await countsRef.child(a).transaction(a=>Math.max(0,(a||0)+(r?-1:1)))}catch(a){myLikes=i,likeCounts=n,updateLikeUI()}finally{saveLikeCache(),likeBusy[a]=!1}}}function loadTour(n){removeZoom(),currentTour=n,allExpanded=!1,document.getElementById(\"globalToggleLabel\").textContent=\"Bütün cavabları göstər\",document.querySelectorAll(\".tour-btn\").forEach((a,i)=>{a.classList.toggle(\"active\",i+1===n)}),renderQuestions(),window.scrollTo(0,0)}function renderQuestions(){const m=document.getElementById(\"questionsContainer\");m.innerHTML=\"\",toursData[currentTour].forEach((a,i)=>{var n=likeKey(currentTour,a.id);const r=document.createElement(\"div\");r.className=\"q-card card frame\",r.id=`q-card-${i}`,r.style.setProperty(\"--i\",(firstRender?4:0)+Math.min(i,8));var l=a.reqImg?`<b>Rekvizit:</b><br><div class=\"req-img-wrapper\"><img src=\"${a.reqImg}\" class=\"req-img\" alt=\"\" onclick=\"toggleZoom(this,event)\"></div>`:\"\",e=a.handout?`<div class=\"mat-row\"><b>Paylama materialı:</b> ${a.handout}</div>`:\"\",t=a.criteria?`<div class=\"ans-row\"><span class=\"ans-label\">Sayılma meyarı:</span> ${a.criteria}</div>`:\"\",d=a.comment?`<div class=\"ans-row\"><span class=\"ans-label\">Şərh:</span> ${a.comment}</div>`:\"\",s=a.extraImage?`<div class=\"req-img-wrapper\" style=\"margin-top:8px;margin-bottom:8px;\">",
  "          <img src=\"${a.extraImage}\" class=\"req-img extra\" alt=\"\" onclick=\"toggleZoom(this,event)\"></div>`:\"\",o=a.source?`<div class=\"ans-row\"><span class=\"ans-label\">Mənbə:</span> ${a.source}</div>`:\"\";r.innerHTML=`",
  "",
  "      <div class=\"q-text rise\" role=\"button\" tabindex=\"0\" aria-expanded=\"false\" onclick=\"qTextClick(event,${i})\" onkeydown=\"qTextKey(event,${i})\">${l||e?`<b>${a.id}.</b> ${l}${e}<div class=\"mat-after\">${a.question}</div>`:`<b>${a.id}.</b> ${a.question}`}</div>",
  "",
  "      <div class=\"ans-panel\">",
  "",
  "        <div class=\"ans-row\"><span class=\"ans-label\">Cavab:</span> ${a.answer}</div>",
  "",
  "        ${t}",
  "        ${d}",
  "        ${s}",
  "        ${o}",
  "",
  "        <div class=\"ans-row author-row\">",
  "          <span><span class=\"ans-label\">Müəllif:</span> ${a.author}</span>",
  "",
  "          <div class=\"act-group\">",
  "",
  "            <div class=\"like-wrap\">",
  "              <button class=\"like-btn\" type=\"button\" data-k=\"${n}\" aria-pressed=\"false\" aria-label=\"Bəyən\" onclick=\"toggleLike('${n}')\">",
  "                <svg class=\"like-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">",
  "                  <path class=\"fill\" d=\"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z\"/>",
  "                  <path class=\"outline\" d=\"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z\"/>",
  "                </svg>",
  "              </button>",
  "              <span class=\"like-count\" data-k=\"${n}\">0</span>",
  "            </div>",
  "",
  "            <button class=\"copy-btn\" type=\"button\" onclick=\"copyQuestion(${i},this)\" aria-label=\"Sualı kopyala\">",
  "              <svg class=\"copy-icon\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">",
  "                <g class=\"clip-path\">",
  "                  <rect x=\"6.5\" y=\"6.5\" width=\"10\" height=\"11\" rx=\"2\" stroke=\"currentColor\" stroke-width=\"1.6\"/>",
  "                  <path d=\"M4 13V4.5A1.5 1.5 0 0 1 5.5 3H13\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>",
  "                </g>",
  "                <path class=\"check-path\" d=\"M4.5 10.3l3.4 3.4 7.6-7.9\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/>",
  "              </svg>",
  "            </button>",
  "",
  "          </div>",
  "        </div>",
  "",
  "      </div>",
  "    `,m.appendChild(r)}),ADDER&&m.insertAdjacentHTML('beforeend',ADDER),firstRender=!1,updateLikeUI()}function toggleSingleCard(a){const i=document.getElementById(`q-card-${a}`);a=i.classList.toggle(\"active\");i.querySelector(\".q-text\").setAttribute(\"aria-expanded\",a)}function qTextClick(a,i){a.target.closest(\"a, .req-img\")||window.getSelection&&window.getSelection().toString()||toggleSingleCard(i)}function qTextKey(a,i){\"Enter\"!==a.key&&\" \"!==a.key||(a.preventDefault(),toggleSingleCard(i))}function toggleAllAnswers(){allExpanded=!allExpanded,document.querySelectorAll(\".q-card\").forEach(a=>{a.classList.toggle(\"active\",allExpanded),a.querySelector(\".q-text\").setAttribute(\"aria-expanded\",allExpanded)}),document.getElementById(\"globalToggleLabel\").textContent=allExpanded?\"Bütün cavabları gizlə\":\"Bütün cavabları göstər\"}function questionHtmlToText(a){return a.replace(/<br\\s*\\/?>/gi,\"\\n\").replace(/<[^>]+>/g,\"\").trim()}function buildQuestionText(a){let i=`${a.id}. ${questionHtmlToText(a.question)}`;return i+=`\\n\\nCavab: ${a.answer}`,a.criteria&&(i+=`\\nSayılma meyarı: ${a.criteria}`),a.comment&&(i+=`\\nŞərh: ${questionHtmlToText(a.comment)}`),a.source&&(i+=`\\nMənbə: ${questionHtmlToText(a.source)}`),i+=`\\nMüəllif: ${a.author}`,i}function copyQuestion(a,i){a=(toursData[currentTour]||[])[a];if(a){const r=buildQuestionText(a);function n(){i.classList.add(\"copied\"),clearTimeout(i._copyTimer),i._copyTimer=setTimeout(()=>i.classList.remove(\"copied\"),1600)}navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(r).then(n).catch(()=>fallbackCopy(r,n)):fallbackCopy(r,n)}}function fallbackCopy(a,i){const n=document.createElement(\"textarea\");n.value=a,n.style.position=\"fixed\",n.style.opacity=\"0\",document.body.appendChild(n),n.select();try{document.execCommand(\"copy\"),i()}catch(a){}document.body.removeChild(n)}function toggleZoom(a,i){if(i.stopPropagation(),activeZoomedImg!==a){removeZoom();var n=a.getBoundingClientRect();const l=a.cloneNode(!0);l.removeAttribute(\"onclick\"),l.classList.remove(\"extra\"),l.style.position=\"fixed\",l.style.top=n.top+\"px\",l.style.left=n.left+\"px\",l.style.width=n.width+\"px\",l.style.height=n.height+\"px\",l.style.margin=\"0\",l.style.maxWidth=\"none\",l.style.maxHeight=\"none\",l.style.zIndex=\"9999\",l.style.transformOrigin=\"center center\",l.style.transform=\"translate(0px,0px) scale(1)\",l.style.transition=\"transform .55s cubic-bezier(.25,1,.5,1), box-shadow .55s ease\",l.style.cursor=\"pointer\",l._start={top:n.top,left:n.left},l.onclick=function(a){a.stopPropagation(),removeZoom()},document.body.appendChild(l),a.style.visibility=\"hidden\",document.body.classList.add(\"img-zoomed\");var r=window.innerWidth,i=window.innerHeight;const e=Math.min(.92*r/n.width,.86*i/n.height),t=r/2-(n.left+n.width/2),d=i/2-(n.top+n.height/2);requestAnimationFrame(()=>requestAnimationFrame(()=>{l.style.transform=`translate(${t}px,${d}px) scale(${e})`,l.style.boxShadow=\"0 10px 30px rgba(0,0,0,.3)\"})),activeZoomedImg=a,activeClone=l}else removeZoom()}function removeZoom(){if(activeClone){const n=activeClone,r=activeZoomedImg;var a=r.getBoundingClientRect(),i=a.left-n._start.left,a=a.top-n._start.top;n.style.transform=`translate(${i}px,${a}px) scale(1)`,n.style.boxShadow=\"none\",setTimeout(()=>{n.remove(),r&&(r.style.visibility=\"visible\")},550),activeClone=null}activeZoomedImg=null,document.body.classList.remove(\"img-zoomed\")}countsRef&&(countsRef.on(\"value\",a=>{likeCounts=a.val()||{},saveLikeCache(),updateLikeUI()}),myRef.on(\"value\",a=>{myLikes=a.val()||{},saveLikeCache(),updateLikeUI()})),document.addEventListener(\"click\",function(a){activeZoomedImg&&a.target!==activeClone&&removeZoom()}),loadTour(1)</script>",
  "<script>(()=>{const layout=document.querySelector(\".layout\"),questions=document.getElementById(\"questionsContainer\"),toggle=document.getElementById(\"globalToggleBtn\");function wrap(element){if(!element||element.querySelector(\".rise\"))return;const content=document.createElement(\"span\");content.className=\"rise\";while(element.firstChild)content.append(element.firstChild);element.append(content)}function sequence(){if(!layout)return;const adder=layout.querySelector(\".added-strip\");wrap(adder);wrap(toggle);const frames=[...layout.querySelectorAll(\".frame\")],rises=[...layout.querySelectorAll(\".rise\")],frameStep=frames.length?Math.min(.1,2/frames.length):0,riseStep=rises.length?Math.min(.1,2/rises.length):0,riseStart=frames.length?(frames.length-1)*frameStep+.6:0;frames.forEach((frame,index)=>{frame.style.setProperty(\"--i\",String(index+1));frame.style.setProperty(\"--frame-delay\",`${index*frameStep}s`)});rises.forEach((rise,index)=>rise.style.setProperty(\"--rise-delay\",`${riseStart+index*riseStep}s`))}if(questions)new MutationObserver(sequence).observe(questions,{childList:true,subtree:true});if(toggle)new MutationObserver(sequence).observe(toggle,{childList:true,subtree:true});sequence()})();</script>",
  "<script src=\"/footer.js?v=d768381\"></script>",
  "</body>",
  "</html>"
].join("\n") + "\n";
const RESERVED_IDS = new Set(["admin", "index", "paketler", "muellifler"]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function response(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function corsHeaders(origin, env) {
  if (!origin || !allowedOrigins(env).includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function assertOrigin(request, env) {
  const origin = request.headers.get("Origin");
  if (origin && !allowedOrigins(env).includes(origin)) {
    throw new HttpError(403, "Bu origin üçün API-yə icazə yoxdur.");
  }
}

async function authenticate(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization);
  if (!match) throw new HttpError(401, "Google hesabı ilə daxil olun.");
  if (!env.GOOGLE_CLIENT_ID || !env.ADMIN_EMAILS) {
    throw new HttpError(503, "Worker-in Google və admin konfiqurasiyası tamamlanmayıb.");
  }

  let tokenResponse;
  try {
    tokenResponse = await fetch(`${TOKEN_INFO}?id_token=${encodeURIComponent(match[1])}`);
  } catch {
    throw new HttpError(502, "Google girişini yoxlamaq mümkün olmadı. Yenidən cəhd edin.");
  }
  if (!tokenResponse.ok) throw new HttpError(401, "Google giriş tokeni etibarlı deyil.");

  let claims;
  try {
    claims = await tokenResponse.json();
  } catch {
    throw new HttpError(502, "Google-dan etibarsız cavab alındı.");
  }

  const expiry = Number(claims.exp);
  const verified = claims.email_verified === true || claims.email_verified === "true";
  const clientIds = [env.GOOGLE_CLIENT_ID, ...String(env.GOOGLE_CLIENT_IDS || "").split(",")]
    .map((clientId) => String(clientId || "").trim())
    .filter(Boolean);
  if (!clientIds.includes(claims.aud)) {
    throw new HttpError(401, "Google API uyğun deyil: admin panelindəki Client ID Worker konfiqurasiyasındakı ID-lərdən biri olmalıdır.");
  }
  if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) ||
      !Number.isFinite(expiry) || expiry <= Math.floor(Date.now() / 1000) ||
      !verified || typeof claims.email !== "string") {
    throw new HttpError(401, "Google hesabının doğrulanması uğursuz oldu.");
  }

  const admins = String(env.ADMIN_EMAILS)
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  if (!admins.includes(claims.email.trim().toLowerCase())) {
    throw new HttpError(403, "Bu Google hesabının admin icazəsi yoxdur.");
  }
}

async function authenticateAccountSession(request, accountId, env) {
  const authorization = request.headers.get("Authorization") || "";
  const tokenMatch = /^Bearer\s+([A-Za-z0-9-]{36})$/i.exec(authorization);
  if (!tokenMatch || typeof accountId !== "string" || !/^[0-9]{5,30}$/.test(accountId)) {
    throw new HttpError(401, "Paket əlavə etmək üçün Google hesabınızla qeydiyyatdan keçin.");
  }
  if (!env.ACCOUNT_API || typeof env.ACCOUNT_API.fetch !== "function") {
    throw new HttpError(503, "Google hesab xidməti konfiqurasiya edilməyib.");
  }

  let result;
  try {
    result = await env.ACCOUNT_API.fetch(`${ACCOUNT_API}/account/${encodeURIComponent(accountId)}`, {
      headers: { Authorization: `Bearer ${tokenMatch[1]}` },
    });
  } catch (error) {
    console.error("Community account session verification request failed.", error);
    throw new HttpError(502, "Google hesab sessiyasını yoxlamaq mümkün olmadı. Yenidən cəhd edin.");
  }
  if (result.status === 401 || result.status === 403) {
    throw new HttpError(401, "Google hesab sessiyasının vaxtı bitib. Yenidən daxil olun.");
  }
  if (!result.ok) {
    console.error("Community account session verification returned an error.", { status: result.status });
    throw new HttpError(502, "Google hesab sessiyasını yoxlamaq mümkün olmadı.");
  }

  let data;
  try {
    data = await result.json();
  } catch {
    throw new HttpError(502, "Google hesab xidmətindən düzgün cavab alınmadı.");
  }
  if (!data.profile || data.profile.id !== accountId || !data.profile.name) {
    throw new HttpError(401, "Google hesabı təsdiqlənmədi. Yenidən daxil olun.");
  }
  return data.profile;
}

function githubHeaders(env) {
  if (!env.GITHUB_TOKEN || !env.REPO_OWNER || !env.REPO_NAME || !env.REPO_BRANCH) {
    throw new HttpError(503, "GitHub Worker konfiqurasiyası tamamlanmayıb.");
  }
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Peaksel-Admin-Publisher",
    "Content-Type": "application/json",
  };
}

async function github(env, path, options = {}) {
  let result;
  try {
    result = await fetch(`${API}/repos/${env.REPO_OWNER}/${env.REPO_NAME}${path}`, {
      ...options,
      headers: { ...githubHeaders(env), ...(options.headers || {}) },
    });
  } catch {
    throw new HttpError(502, "GitHub-a qoşulmaq mümkün olmadı.");
  }
  if (!result.ok) {
    if (result.status === 409 || result.status === 422) {
      throw new HttpError(409, "GitHub branch-i dəyişib. Səhifəni yeniləyib yenidən cəhd edin.");
    }
    if (result.status === 401 || result.status === 403) {
      throw new HttpError(502, "GitHub tokeninin repo icazələrini yoxlayın.");
    }
    throw new HttpError(502, `GitHub əməliyyatı uğursuz oldu (${result.status}).`);
  }
  if (result.status === 204) return null;
  try {
    return await result.json();
  } catch {
    throw new HttpError(502, "GitHub-dan etibarsız cavab alındı.");
  }
}

async function getRepositoryTree(env) {
  const branch = encodeURIComponent(env.REPO_BRANCH);
  const ref = await github(env, `/git/ref/heads/${branch}`);
  const headSha = ref.object?.sha;
  if (!headSha) throw new HttpError(502, "GitHub branch başlığını oxumaq mümkün olmadı.");
  const commit = await github(env, `/git/commits/${headSha}`);
  const treeSha = commit.tree?.sha;
  if (!treeSha) throw new HttpError(502, "GitHub tree məlumatı tapılmadı.");
  const tree = await github(env, `/git/trees/${treeSha}?recursive=1`);
  if (tree.truncated) {
    throw new HttpError(502, "Repo tree siyahısı kəsildi; CMS əməliyyatı dayandırıldı.");
  }
  return { headSha, treeSha, entries: tree.tree || [] };
}

async function readBlob(env, sha) {
  const blob = await github(env, `/git/blobs/${sha}`);
  if (blob.encoding !== "base64" || typeof blob.content !== "string") {
    throw new HttpError(502, "GitHub faylını oxumaq mümkün olmadı.");
  }
  const binary = atob(blob.content.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function entryFor(entries, path) {
  return entries.find((entry) => entry.path === path && entry.type === "blob");
}

async function readPath(env, entries, path) {
  const entry = entryFor(entries, path);
  if (!entry) throw new HttpError(500, `Repo faylı tapılmadı: ${path}`);
  return readBlob(env, entry.sha);
}

function packagePath(id) {
  return `${PACKAGE_ROOT}${id}.json`;
}

function safeText(value, field, max = 20_000, required = false) {
  if (typeof value !== "string") {
    if (required) throw new HttpError(400, `${field} mətn olmalıdır.`);
    return "";
  }
  const text = value.trim();
  if (required && !text) throw new HttpError(400, `${field} boş ola bilməz.`);
  if (text.length > max) throw new HttpError(400, `${field} çox uzundur.`);
  return text;
}

function normalizeQuestion(question, group, type, questionIndex) {
  if (!question || typeof question !== "object" || Array.isArray(question)) {
    throw new HttpError(400, `Sual ${questionIndex + 1} düzgün formatda deyil.`);
  }
  const normalized = {
    question: safeText(question.question, "Sual", 20_000, true),
    answer: safeText(question.answer, "Cavab", 20_000, true),
    comment: safeText(question.comment, "Şərh"),
    source: safeText(question.source, "Mənbə"),
    criteria: safeText(question.criteria, "Qəbul meyarı"),
    handout: safeText(question.handout, "Paylama materialı"),
    reqImg: safeImageUrl(safeText(question.reqImg, "Rekvizit şəkli", 2_000)),
    extraImage: safeImageUrl(safeText(question.extraImage, "Əlavə şəkil", 2_000)),
    author: safeText(question.author, "Müəllif", 200) || group.author,
  };
  if (type === "xemse") normalized.author = group.author;
  return normalized;
}

function safeImageUrl(value) {
  if (!value) return "";
  if (/[\u0000-\u0020"'<>\\]/.test(value) || value.startsWith("//")) {
    throw new HttpError(400, "Şəkil linkində icazəsiz simvol var.");
  }
  let url;
  try {
    url = new URL(value, "https://peaksel.az");
  } catch {
    throw new HttpError(400, "Şəkil linki düzgün deyil.");
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new HttpError(400, "Şəkil linki HTTPS və ya sayt daxilindəki / yol ilə başlamalıdır.");
  }
  if (value.startsWith("/") && url.origin !== "https://peaksel.az") {
    throw new HttpError(400, "Saytdaxili şəkil linki düzgün deyil.");
  }
  if (!value.startsWith("/") && !/^https:\/\//i.test(value)) {
    throw new HttpError(400, "Şəkil linki HTTPS və ya sayt daxilindəki / yol ilə başlamalıdır.");
  }
  return value.startsWith("/") ? `${url.pathname}${url.search}${url.hash}` : url.href;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function searchText(value) {
  const plain = String(value || "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(?:p|div|li|tr|h[1-6])\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'");
  return escapeHtml(plain.replace(/\s+/g, " ").trim());
}

export function validatePackage(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new HttpError(400, "Paket məlumatları düzgün formatda deyil.");
  }
  const id = safeText(input.id, "Slug", 80, true).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || RESERVED_IDS.has(id)) {
    throw new HttpError(400, "Slug yalnız kiçik latın hərfləri, rəqəmlər və defisdən ibarət olmalıdır.");
  }
  const title = safeText(input.title, "Paket adı", 200, true);
  const type = safeText(input.type, "Format", 20, true);
  if (!["nhn", "breyn", "xemse", "ferdi"].includes(type)) {
    throw new HttpError(400, "Paket formatı tanınmadı.");
  }
  const date = safeText(input.date, "Tarix", 10, true);
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new HttpError(400, "Tarix YYYY-MM-DD formatında olmalıdır.");
  }
  const icon = safeImageUrl(safeText(input.icon, "Şəkil linki", 2_000));
  if (!Array.isArray(input.sections) || input.sections.length < 1 || input.sections.length > 40) {
    throw new HttpError(400, "Paketdə 1–40 tur/bölmə olmalıdır.");
  }

  let questionCount = 0;
  const sections = input.sections.map((section, sectionIndex) => {
    if (!section || typeof section !== "object" || !Array.isArray(section.groups)) {
      throw new HttpError(400, `Bölmə ${sectionIndex + 1} düzgün formatda deyil.`);
    }
    const name = safeText(section.name, "Bölmə adı", 200, true);
    if (section.groups.length < 1 || section.groups.length > 100) {
      throw new HttpError(400, `“${name}” bölməsində 1–100 mövzu olmalıdır.`);
    }
    const groups = section.groups.map((group, groupIndex) => {
      if (!group || typeof group !== "object" || !Array.isArray(group.questions)) {
        throw new HttpError(400, `“${name}” bölməsinin ${groupIndex + 1}-ci mövzusu düzgün deyil.`);
      }
      const groupName = safeText(group.name, "Mövzu adı", 200) || `Mövzu ${groupIndex + 1}`;
      const author = safeText(group.author, "Müəllif", 200);
      if (type === "xemse" && !author) {
        throw new HttpError(400, `Xəmsə formatında “${groupName}” mövzusunun müəllifi qeyd edilməlidir.`);
      }
      if (!group.questions.length || group.questions.length > MAX_QUESTIONS) {
        throw new HttpError(400, `“${groupName}” mövzusunda sual olmalıdır.`);
      }
      if (type === "xemse" && group.questions.length !== 5) {
        throw new HttpError(400, `Xəmsə formatında “${groupName}” mövzusu dəqiq 5 sualdan ibarət olmalıdır.`);
      }
      questionCount += group.questions.length;
      if (questionCount > MAX_QUESTIONS) {
        throw new HttpError(400, `Paketdə maksimum ${MAX_QUESTIONS} sual ola bilər.`);
      }
      return {
        name: groupName,
        author,
        questions: group.questions.map((question, questionIndex) =>
          normalizeQuestion(question, { author }, type, questionIndex),
        ),
      };
    });
    return { name, groups };
  });

  const authorName = safeText(input.authorName, "Paket müəllifi", 120);
  const authorInstagram = safeText(input.authorInstagram, "Instagram istifadəçi adı", 40)
    .replace(/^\/+/, "")
    .replace(/^@/, "");
  if (authorInstagram && !/^[A-Za-z0-9._]{1,30}$/.test(authorInstagram)) {
    throw new HttpError(400, "Instagram istifadəçi adı düzgün deyil.");
  }
  const addedDate = safeText(input.addedDate, "Əlavə olunma tarixi", 10);
  if (addedDate && !/^\d{4}-\d{2}-\d{2}$/.test(addedDate)) {
    throw new HttpError(400, "Əlavə olunma tarixi düzgün deyil.");
  }
  return { id, title, type, date, icon, authorName, authorInstagram, addedDate, sections };
}

export function toCatalog(packages) {
  const rows = packages.map(({ id, title, type, date, icon }) => ({
    title,
    type,
    date,
    icon: icon || DEFAULT_PACKAGE_ICON,
    link: `/${id}`,
  }));
  return `window.PUBLISHED_PACKAGES = ${JSON.stringify(rows)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")};\n`;
}

export function toSearchEntry(pkg) {
  const tours = {};
  const topics = {};
  const groupedByTopic = pkg.type === "xemse" || pkg.type === "ferdi";
  const makeQuestion = (question, group) => ({
    question: searchText(question.question),
    answer: searchText(question.answer),
    comment: searchText(question.comment),
    source: searchText(question.source),
    criteria: searchText(question.criteria),
    handout: searchText(question.handout),
    reqImg: question.reqImg,
    extraImage: question.extraImage,
    author: question.author || group.author,
  });
  let index = 0;
  pkg.sections.forEach((section) => {
    if (groupedByTopic) {
      section.groups.forEach((group) => {
        index += 1;
        const key = String(index);
        topics[key] = searchText(group.name);
        tours[key] = group.questions.map((question) => makeQuestion(question, group));
      });
    } else {
      index += 1;
      tours[String(index)] = section.groups.flatMap((group) =>
        group.questions.map((question) => makeQuestion(question, group)),
      );
    }
  });
  const entry = {
    id: pkg.id,
    title: pkg.title,
    type: pkg.type,
    date: pkg.date,
    link: `/${pkg.id}`,
    tours,
  };
  if (groupedByTopic) entry.topics = topics;
  return entry;
}

export function updateSearchData(source, id, pkg) {
  const start = `/* CMS_PACKAGE:${id}:START */`;
  const end = `/* CMS_PACKAGE:${id}:END */`;
  const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const block = new RegExp(
    `\\s*\\/\\* CMS_PACKAGE:${escapedId}:START \\*\\/[\\s\\S]*?\\/\\* CMS_PACKAGE:${escapedId}:END \\*\\/\\s*`,
  );
  let updated = source.replace(block, "\n");
  if (pkg) {
    updated = `${updated.trimEnd()}\n${start}\nwindow.SUAL_DATA.push(${JSON.stringify(toSearchEntry(pkg))});\n${end}\n`;
  }
  return updated;
}

function escapeScriptJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

/* ---------- paket səhifəsinin render edilməsi (nümunə HTML əsaslı şablon) ---------- */

function bakuToday() {
  return new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);
}

function dmy(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

function htmlText(value) {
  return escapeHtml(value || "").replace(/\r?\n/g, "<br>");
}

function sourceHtml(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const urls = text.match(/https:\/\/[^\s,<>"']+/gi) || [];
  if (!urls.length) return htmlText(text);
  return urls
    .map((url, index) => {
      const label = urls.length > 1 ? `Link ${index + 1}` : "Link";
      return `<a href='${escapeHtml(url)}' target='_blank' rel='noopener noreferrer'>${label}</a>`;
    })
    .join(", ");
}

function buildTours(pkg) {
  const grouped = pkg.type === "xemse" || pkg.type === "ferdi";
  const tours = [];
  pkg.sections.forEach((section) => {
    if (grouped) {
      section.groups.forEach((group) => {
        tours.push({ label: group.name, items: group.questions.map((q) => [q, group]) });
      });
    } else {
      tours.push({
        label: section.name,
        items: section.groups.flatMap((group) => group.questions.map((q) => [q, group])),
      });
    }
  });
  return tours;
}

function toToursData(tours) {
  const data = {};
  tours.forEach((tour, t) => {
    data[t + 1] = tour.items.map(([q, group], i) => {
      const row = {
        id: i + 1,
        question: htmlText(q.question),
        answer: htmlText(q.answer),
      };
      if (q.criteria) row.criteria = htmlText(q.criteria);
      if (q.comment) row.comment = htmlText(q.comment);
      if (q.reqImg) row.reqImg = q.reqImg;
      if (q.handout) row.handout = htmlText(q.handout);
      if (q.extraImage) row.extraImage = q.extraImage;
      if (q.source) row.source = sourceHtml(q.source);
      row.author = htmlText(q.author || group.author || "");
      return row;
    });
  });
  return data;
}

function infoCardHtml(pkg, tours) {
  const authors = [];
  tours.forEach((tour) =>
    tour.items.forEach(([q, group]) => {
      const a = (q.author || group.author || "").trim();
      if (a && !authors.includes(a)) authors.push(a);
    }),
  );
  const row = (label, valueHtml) =>
    `<div class="rise info-row"><span class="info-label">${label}</span> <span class="info-val">${valueHtml}</span></div>`;
  let html = `<div class="rise game-title">${escapeHtml(pkg.title)}</div>`;
  if (authors.length) html += row("Müəllif(lər):", escapeHtml(authors.join(", ")));
  html += row("Oynadığı tarix:", dmy(pkg.date));
  if (pkg.addedDate) html += row("Əlavə olunduğu tarix:", dmy(pkg.addedDate));
  return html;
}

function adderStripHtml(pkg) {
  if (!pkg.authorName) return "";
  const name = escapeHtml(pkg.authorName);
  const who = pkg.authorInstagram
    ? `<a href="https://www.instagram.com/${escapeHtml(pkg.authorInstagram)}" rel="noopener noreferrer" target="_blank" style="font-weight:700">${name}</a>`
    : `<b>${name}</b>`;
  return `<div class="added-strip frame" style="font-size:var(--pq)"><span class="rise">Paketi əlavə etdi: ${who}</span></div>`;
}

export function renderPackage(template, pkg) {
  const tours = buildTours(pkg);
  const values = {
    "{{TITLE}}": escapeHtml(pkg.title),
    "{{INFO_CARD}}": infoCardHtml(pkg, tours),
    "{{TOUR_BUTTONS}}": tours
      .map(
        (tour, i) =>
          `<button class="${i === 0 ? "active " : ""}tour-btn" onclick="loadTour(${i + 1})">${escapeHtml(tour.label)}</button>`,
      )
      .join(" "),
    "{{PKG_ID}}": JSON.stringify(pkg.id.replace(/-/g, "_")),
    "{{ADDER}}": escapeScriptJson(adderStripHtml(pkg)),
    "{{TOURS_DATA}}": escapeScriptJson(toToursData(tours)),
  };
  let out = template;
  for (const [marker, value] of Object.entries(values)) {
    if (out.split(marker).length !== 2) {
      throw new HttpError(500, `Şablonda ${marker} tapılmadı və ya təkrarlanır.`);
    }
    out = out.replace(marker, () => value);
  }
  return out;
}

function parsePackageFiles(env, entries) {
  const packageEntries = entries.filter(
    (entry) => entry.type === "blob" && entry.path.startsWith(PACKAGE_ROOT) && entry.path.endsWith(".json"),
  );
  return Promise.all(
    packageEntries.map(async (entry) => {
      try {
        const parsed = JSON.parse(await readBlob(env, entry.sha));
        return validatePackage(parsed);
      } catch (error) {
        if (error instanceof HttpError) throw error;
        throw new HttpError(500, `CMS paket faylı oxunmadı: ${entry.path}`);
      }
    }),
  );
}

async function commitFiles(env, snapshot, changes, message = "Update public question package via admin CMS") {
  const tree = await github(env, "/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: snapshot.treeSha,
      tree: changes.map((change) => ({
        path: change.path,
        mode: "100644",
        type: "blob",
        ...(change.delete ? { sha: null } : { content: change.content }),
      })),
    }),
  });
  const commit = await github(env, "/git/commits", {
    method: "POST",
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [snapshot.headSha],
    }),
  });
  try {
    await github(env, `/git/refs/heads/${encodeURIComponent(env.REPO_BRANCH)}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false }),
    });
  } catch (error) {
    if (error instanceof HttpError && error.status === 409) throw error;
    throw error;
  }
  return commit.sha;
}

async function publish(env, input, { allowExisting = true, message } = {}) {
  const pkg = validatePackage(input);
  const snapshot = await getRepositoryTree(env);
  const canonicalPath = packagePath(pkg.id);
  const oldCanonical = entryFor(snapshot.entries, canonicalPath);
  const detailPath = `${pkg.id}.html`;
  if (!allowExisting && oldCanonical) {
    throw new HttpError(409, "Bu slug artıq saytda mövcuddur. Başqa slug seçin.");
  }
  if (!oldCanonical && entryFor(snapshot.entries, detailPath)) {
    throw new HttpError(409, "Bu slug artıq saytda mövcuddur və CMS onu əvəz etməyəcək.");
  }

  const packages = await parsePackageFiles(env, snapshot.entries);
  const nextPackages = packages.filter((item) => item.id !== pkg.id).concat(pkg);
  const searchData = await readPath(env, snapshot.entries, SEARCH_PATH);
  const updatedSearch = updateSearchData(searchData, pkg.id, pkg);
  const changes = [
    { path: canonicalPath, content: `${JSON.stringify(pkg, null, 2)}\n` },
    { path: detailPath, content: renderPackage(PAGE_TEMPLATE, pkg) },
    { path: CATALOG_PATH, content: toCatalog(nextPackages) },
    { path: SEARCH_PATH, content: updatedSearch },
  ];
  return commitFiles(env, snapshot, changes, message);
}

async function removePackage(env, id) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || RESERVED_IDS.has(id)) {
    throw new HttpError(400, "Paket slug-ı düzgün deyil.");
  }
  const snapshot = await getRepositoryTree(env);
  const canonicalPath = packagePath(id);
  if (!entryFor(snapshot.entries, canonicalPath)) {
    throw new HttpError(404, "CMS-də belə paket tapılmadı.");
  }
  const packages = (await parsePackageFiles(env, snapshot.entries)).filter((item) => item.id !== id);
  const searchData = await readPath(env, snapshot.entries, SEARCH_PATH);
  const changes = [
    { path: canonicalPath, delete: true },
    { path: `${id}.html`, delete: true },
    { path: CATALOG_PATH, content: toCatalog(packages) },
    { path: SEARCH_PATH, content: updateSearchData(searchData, id, null) },
  ];
  return commitFiles(env, snapshot, changes);
}

async function readNotifications(env) {
  if (!env.NOTIFICATIONS || typeof env.NOTIFICATIONS.get !== "function") {
    throw new HttpError(503, "Private bildiriş anbarı konfiqurasiya edilməyib.");
  }
  const stored = await env.NOTIFICATIONS.get(NOTIFICATIONS_KEY);
  if (stored === null) return [];
  let parsed;
  try { parsed = JSON.parse(stored); } catch { throw new HttpError(500, "Bildiriş anbarındakı məlumat oxunmadı."); }
  if (!Array.isArray(parsed)) throw new HttpError(500, "Bildiriş anbarının formatı düzgün deyil.");
  return parsed;
}
async function writeNotifications(env, notifications) {
  if (!env.NOTIFICATIONS || typeof env.NOTIFICATIONS.put !== "function") {
    throw new HttpError(503, "Private bildiriş anbarı konfiqurasiya edilməyib.");
  }
  await env.NOTIFICATIONS.put(NOTIFICATIONS_KEY, JSON.stringify(notifications));
}
function validateNotification(input, previous) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new HttpError(400, "Bildiriş məlumatları düzgün formatda deyil.");
  const id = safeText(input.id, "Bildiriş ID-si", 100, true);
  if (!/^notification-[a-z0-9-]{5,90}$/.test(id)) throw new HttpError(400, "Bildiriş ID-si düzgün deyil.");
  const title = safeText(input.title, "Başlıq", 200, true);
  const body = safeText(input.body, "Mətn", 4_000, true);
  const image = safeImageUrl(safeText(input.image, "Şəkil linki", 2_000));
  const type = safeText(input.type, "Növ", 20, true);
  if (!["elan", "turnir", "yenilik", "umumi"].includes(type)) throw new HttpError(400, "Bildiriş növü tanınmadı.");
  if (typeof input.active !== "boolean") throw new HttpError(400, "Bildirişin aktiv/deaktiv statusu seçilməlidir.");
  return { id, title, body, image, type, active: input.active, createdAt: previous?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
}
async function saveNotification(env, input) {
  const notifications = await readNotifications(env);
  const previous = notifications.find((item) => item.id === input?.id); const notification = validateNotification(input, previous);
  const next = notifications.filter((item) => item.id !== notification.id).concat(notification);
  await writeNotifications(env, next);
  return notification;
}
async function removeNotification(env, id) {
  if (!/^notification-[a-z0-9-]{5,90}$/.test(id)) throw new HttpError(400, "Bildiriş ID-si düzgün deyil.");
  const notifications = await readNotifications(env);
  if (!notifications.some((item) => item.id === id)) throw new HttpError(404, "Belə bildiriş tapılmadı.");
  const next = notifications.filter((item) => item.id !== id);
  await writeNotifications(env, next);
}

async function readAnnouncementEvents(env) {
  if (!env.NOTIFICATIONS || typeof env.NOTIFICATIONS.get !== "function") {
    throw new HttpError(503, "Elan anbarı konfiqurasiya edilməyib.");
  }
  const stored = await env.NOTIFICATIONS.get(ANNOUNCEMENT_EVENTS_KEY);
  if (stored === null) return [];
  let parsed;
  try { parsed = JSON.parse(stored); } catch { throw new HttpError(500, "Elan anbarındakı məlumat oxunmadı."); }
  if (!Array.isArray(parsed)) throw new HttpError(500, "Elan anbarının formatı düzgün deyil.");
  return parsed;
}
async function writeAnnouncementEvents(env, announcements) {
  if (!env.NOTIFICATIONS || typeof env.NOTIFICATIONS.put !== "function") {
    throw new HttpError(503, "Elan anbarı konfiqurasiya edilməyib.");
  }
  await env.NOTIFICATIONS.put(ANNOUNCEMENT_EVENTS_KEY, JSON.stringify(announcements));
}
function validateAnnouncementEvent(input, previous) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new HttpError(400, "Yarış elanı məlumatları düzgün formatda deyil.");
  }
  const eventType = safeText(input.eventType, "Elan kateqoriyası", 20, true);
  if (!["oyun", "yarish", "turnir"].includes(eventType)) throw new HttpError(400, "Elan kateqoriyası tanınmadı.");
  const title = safeText(input.title, "Elan başlığı", 200, true);
  const game = safeText(input.game, "Oyun", 200, true);
  const image = safeImageUrl(safeText(input.image, "Foto linki", 2_000));
  const about = safeText(input.about, "Yarış haqqında", 4_000, true);
  const date = safeText(input.date, "Yarış tarixi", 10, true);
  const dateTimestamp = Date.parse(`${date}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(dateTimestamp) || new Date(dateTimestamp).toISOString().slice(0, 10) !== date) {
    throw new HttpError(400, "Yarış tarixi düzgün deyil.");
  }
  const venue = safeText(input.venue, "Keçiriləcəyi yer", 200, true);
  const fee = safeText(input.fee, "İştirak haqqı", 100);
  const author = safeText(input.author, "Müəllif / təşkilatçı", 160, true);
  const phone = safeText(input.phone, "Əlaqə nömrəsi", 40, true);
  const insta = safeText(input.insta, "Instagram", 40).replace(/^\/+/, "").replace(/^@/, "");
  if (insta && !/^[A-Za-z0-9._]{1,30}$/.test(insta)) throw new HttpError(400, "Instagram istifadəçi adı düzgün deyil.");
  if (input.active !== undefined && typeof input.active !== "boolean") {
    throw new HttpError(400, "Elanın yayımlanma vəziyyəti düzgün deyil.");
  }
  const now = new Date().toISOString();
  return {
    id: previous?.id || `event-${crypto.randomUUID()}`,
    type: "event",
    eventType,
    title,
    game,
    image,
    about,
    date,
    venue,
    fee,
    author,
    phone,
    insta,
    active: input.active !== false,
    createdAt: previous?.createdAt || now,
    updatedAt: now,
  };
}
async function saveAnnouncementEvent(env, input) {
  const announcements = await readAnnouncementEvents(env);
  const previousId = safeText(input?.id, "Elan ID-si", 100);
  let previous;
  if (previousId) {
    if (!/^event-[0-9a-f-]{36}$/i.test(previousId)) throw new HttpError(400, "Elan ID-si düzgün deyil.");
    previous = announcements.find((item) => item.id === previousId);
    if (!previous) throw new HttpError(404, "Redaktə ediləcək elan tapılmadı.");
  }
  const announcement = validateAnnouncementEvent(input, previous);
  const next = [...announcements.filter((item) => item.id !== announcement.id), announcement];
  await writeAnnouncementEvents(env, next);
  return announcement;
}
async function removeAnnouncementEvent(env, id) {
  const announcementId = safeText(id, "Elan ID-si", 100, true);
  if (!/^event-[0-9a-f-]{36}$/i.test(announcementId)) throw new HttpError(400, "Elan ID-si düzgün deyil.");
  const announcements = await readAnnouncementEvents(env);
  const next = announcements.filter((item) => item.id !== announcementId);
  if (next.length === announcements.length) throw new HttpError(404, "Silinəcək elan tapılmadı.");
  await writeAnnouncementEvents(env, next);
}

async function requestAnnouncements(method, payload) {
  let result;
  try {
    const url = new URL(ANNOUNCEMENTS_API);
    const options = method === "GET"
      ? { method: "GET" }
      : {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ ...payload, dev: ANNOUNCEMENTS_ADMIN_DEVICE }),
        };
    if (method === "GET") url.searchParams.set("dev", ANNOUNCEMENTS_ADMIN_DEVICE);
    result = await fetch(url, options);
  } catch {
    throw new HttpError(502, "Google Sheets elan sisteminə qoşulmaq mümkün olmadı.");
  }
  if (!result.ok) throw new HttpError(502, `Google Sheets sorğusu uğursuz oldu (${result.status}).`);
  let data;
  try {
    data = JSON.parse(await result.text());
  } catch {
    throw new HttpError(502, "Google Sheets-dən etibarsız cavab alındı.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data) || (method !== "GET" && data.ok !== true)) {
    throw new HttpError(502, data?.error || "Google Sheets əməliyyatı tamamlanmadı.");
  }
  return data;
}

function validateAnnouncement(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new HttpError(400, "Elan məlumatları düzgün formatda deyil.");
  }
  const type = safeText(input.type, "Elan növü", 20, true);
  if (!["komanda", "oyuncu"].includes(type)) throw new HttpError(400, "Elan növü tanınmadı.");
  const name = safeText(input.name, "Ad", 160, true);
  const team = safeText(input.team, "Komanda", 160);
  const game = safeText(input.game, "Oyun", 200, true);
  const phone = safeText(input.phone, "Əlaqə nömrəsi", 40, true);
  const insta = safeText(input.insta, "Instagram", 40).replace(/^\/+/, "").replace(/^@/, "");
  if (type === "oyuncu" && !team) throw new HttpError(400, "Oyunçu elanında komanda adı qeyd edilməlidir.");
  if (insta && !/^[A-Za-z0-9._]{1,30}$/.test(insta)) throw new HttpError(400, "Instagram istifadəçi adı düzgün deyil.");
  return { type, name, team, game, phone, insta };
}

async function readAnnouncements() {
  const data = await requestAnnouncements("GET");
  if (data.ads === undefined) return [];
  if (!Array.isArray(data.ads)) throw new HttpError(502, "Google Sheets elan siyahısının formatı düzgün deyil.");
  return data.ads;
}

async function saveAnnouncement(input) {
  const announcement = validateAnnouncement(input);
  const previousId = safeText(input.id, "Elan ID-si", 100);
  const created = await requestAnnouncements("POST", { action: "add", ...announcement });
  if (previousId) {
    try {
      await requestAnnouncements("POST", { action: "delete", id: previousId });
    } catch (error) {
      if (error instanceof HttpError) {
        throw new HttpError(502, `Yeni elan əlavə edildi (${created.id || "ID məlum deyil"}), lakin əvvəlki elan silinmədi: ${error.message}`);
      }
      throw error;
    }
  }
  return created;
}

async function removeAnnouncement(id) {
  const announcementId = safeText(id, "Elan ID-si", 100, true);
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(announcementId)) throw new HttpError(400, "Elan ID-si düzgün deyil.");
  return requestAnnouncements("POST", { action: "delete", id: announcementId });
}
async function parseRequestBody(request) {
  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > MAX_BODY_BYTES) throw new HttpError(413, "Paket məlumatları çox böyükdür.");
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
    throw new HttpError(413, "Paket məlumatları çox böyükdür.");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Sorğu JSON formatında deyil.");
  }
}

async function route(request, env) {
  const url = new URL(request.url);
  if (request.method === "GET" && url.pathname === "/api/health") {
    return response({ ok: true, service: "peaksel-admin-publisher" }, 200);
  }
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }
  assertOrigin(request, env);
  if (request.method === "GET" && url.pathname === "/api/public/notifications") {
    const notifications = await readNotifications(env);
    const active = notifications.filter((item) => item.active === true).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return response({ notifications: active }, 200, { "Cache-Control": "public, max-age=60, s-maxage=60" });
  }
  if (request.method === "GET" && url.pathname === "/api/public/announcement-events") {
    const announcements = await readAnnouncementEvents(env);
    const active = announcements.filter((item) => item.active === true).sort((a, b) => a.date.localeCompare(b.date));
    return response({ announcements: active }, 200, { "Cache-Control": "public, max-age=60, s-maxage=60" });
  }
  if (request.method === "POST" && url.pathname === "/api/community/packages") {
    const body = await parseRequestBody(request);
    const profile = await authenticateAccountSession(request, body.accountId, env);
    const pkg = validatePackage({ ...body.package, authorName: profile.name, addedDate: bakuToday() });
    const commit = await publish(env, pkg, {
      allowExisting: false,
      message: `Add community package ${pkg.id}`,
    });
    return response({ ok: true, commit, packageId: pkg.id }, 201);
  }
  await authenticate(request, env);

  if (request.method === "GET" && url.pathname === "/api/notifications") {
    const notifications = await readNotifications(env);
    return response({ notifications: notifications.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) }, 200);
  }
  if (request.method === "GET" && url.pathname === "/api/announcement-events") {
    const announcements = await readAnnouncementEvents(env);
    return response({ announcements: announcements.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) }, 200);
  }
  if (request.method === "POST" && url.pathname === "/api/announcement-events") {
    const announcement = await saveAnnouncementEvent(env, await parseRequestBody(request));
    return response({ ok: true, announcement }, 201);
  }
  const deleteAnnouncementEventMatch = /^\/api\/announcement-events\/(event-[0-9a-f-]{36})$/i.exec(url.pathname);
  if (request.method === "DELETE" && deleteAnnouncementEventMatch) {
    await removeAnnouncementEvent(env, deleteAnnouncementEventMatch[1]);
    return response({ ok: true }, 200);
  }
  if (request.method === "GET" && url.pathname === "/api/announcements") {
    return response({ announcements: await readAnnouncements() }, 200);
  }
  if (request.method === "POST" && url.pathname === "/api/announcements") {
    const result = await saveAnnouncement(await parseRequestBody(request));
    return response({ ok: true, announcement: result }, 201);
  }
  const deleteAnnouncementMatch = /^\/api\/announcements\/([A-Za-z0-9_-]{1,100})$/.exec(url.pathname);
  if (request.method === "DELETE" && deleteAnnouncementMatch) {
    const result = await removeAnnouncement(deleteAnnouncementMatch[1]);
    return response({ ok: true, result }, 200);
  }
  if (request.method === "POST" && url.pathname === "/api/notifications") {
    const notification = await saveNotification(env, await parseRequestBody(request));
    return response({ ok: true, notification }, 201);
  }
  const deleteNotificationMatch = /^\/api\/notifications\/(notification-[a-z0-9-]+)$/.exec(url.pathname);
  if (request.method === "DELETE" && deleteNotificationMatch) {
    await removeNotification(env, deleteNotificationMatch[1]); return response({ ok: true }, 200);
  }
  if (request.method === "GET" && url.pathname === "/api/packages") {
    const snapshot = await getRepositoryTree(env);
    const packages = await parsePackageFiles(env, snapshot.entries);
    return response({ packages: packages.sort((a, b) => b.date.localeCompare(a.date)) }, 200);
  }
  if (request.method === "POST" && url.pathname === "/api/packages") {
    const input = await parseRequestBody(request);
    const commit = await publish(env, input);
    return response({ ok: true, commit }, 201);
  }
  const deleteMatch = /^\/api\/packages\/([a-z0-9-]+)$/.exec(url.pathname);
  if (request.method === "DELETE" && deleteMatch) {
    const commit = await removePackage(env, deleteMatch[1]);
    return response({ ok: true, commit }, 200);
  }
  return response({ error: "API endpoint tapılmadı." }, 404);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = corsHeaders(origin, env);
    try {
      const result = await route(request, env);
      const merged = new Headers(result.headers);
      for (const [key, value] of Object.entries(headers)) merged.set(key, value);
      merged.set("X-Content-Type-Options", "nosniff");
      return new Response(result.body, { status: result.status, headers: merged });
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      const message = error instanceof HttpError ? error.message : "Server xətası baş verdi.";
      return response({ error: message }, status, headers);
    }
  },
};
