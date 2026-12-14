/* Əsas səhifədəki "Paketlər" çərçivəsi: məlumat birbaşa /paketler səhifəsindən gəlir */
(function () {
  var box = document.querySelector(".package-showcase .package-list");
  if (!box) return;
  var phone = matchMedia("(max-width:700px)");
  var packages = [], types = {};

  var style = document.createElement("style");
  style.textContent =
    ".package-list .showcase-card{height:120px}" +
    ".showcase-type,.showcase-date{font-size:var(--pd);line-height:1.2;font-weight:500;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".package-list>:nth-child(n+5){animation-delay:calc(var(--pb) + 1s)}" +
    "@media(max-width:700px){.package-list .showcase-card{height:96px}.showcase-type,.showcase-date{font-size:11px}}" +
    "@media(max-width:420px){.package-list .showcase-card{height:90px}.showcase-type,.showcase-date{font-size:10px}}";
  document.head.appendChild(style);

  function esc(v) {
    return String(v || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function card(p) {
    var d = String(p.date).split("-").reverse().join(".");
    return '<a class="showcase-card" href="' + esc(p.link) + '"><img src="' + esc(p.icon) + '" alt="">' +
      '<div class="showcase-copy"><span class="showcase-name">' + esc(p.title) + "</span>" +
      '<span class="showcase-type">' + esc(types[p.type] || p.type) + "</span>" +
      '<span class="showcase-date">' + esc(d) + "</span></div></a>";
  }

  /* Bulanıq kart: həqiqi ad, növ, tarix və link səhifəyə yazılmır */
  function hidden(p) {
    return '<a class="showcase-blur-wrap" href="/paketler" aria-label="Bütün paketlər">' +
      '<div class="showcase-card blurred" aria-hidden="true"><img src="' + esc(p.icon) + '" alt="">' +
      '<div class="showcase-copy"><span class="showcase-name">Paketin adı</span>' +
      '<span class="showcase-type">Yarış növü</span><span class="showcase-date">00.00.0000</span></div></div></a>';
  }

  function render() {
    if (!packages.length) return;
    var limit = phone.matches ? 5 : 8;
    var list = packages.slice(0, limit);
    box.innerHTML = list.map(function (p, i) {
      return i === limit - 1 ? hidden(p) : card(p);
    }).join("");
  }

  /* /paketler kodundakı massivi götürür */
  function cut(html, start, end) {
    var a = html.indexOf(start);
    var b = html.indexOf(end, a);
    if (a < 0 || b < 0) throw new Error("/paketler daxilində tapılmadı: " + start);
    return Function("return [" + html.slice(a + start.length, b) + "]")();
  }

  function published() {
    return new Promise(function (done) {
      if (window.PUBLISHED_PACKAGES) return done();
      var s = document.createElement("script");
      s.src = "/published-packages.js?t=" + Date.now();
      s.onload = s.onerror = done;
      document.head.appendChild(s);
    });
  }

  var page = fetch("/paketler", { cache: "no-store" }).then(function (r) {
    if (!r.ok) throw new Error("/paketler açılmadı: " + r.status);
    return r.text();
  });

  Promise.all([page, published()]).then(function (res) {
    var html = res[0];
    cut(html, "TYPES=[", "],packages=[").forEach(function (t) { types[t.key] = t.full; });
    packages = cut(html, "packages=[", "].concat(window.PUBLISHED_PACKAGES")
      .concat(window.PUBLISHED_PACKAGES || [])
      .map(function (p, i) { p.order = i; return p; })
      /* /paketler ilə eyni sıralama */
      .sort(function (a, b) { return b.date.localeCompare(a.date) || b.order - a.order; });
    render();
    phone.addEventListener("change", render);
  }).catch(function (e) {
    console.error("Son paketlər yüklənmədi.", e);
  });
})();
