/* Sensaciones — páginas de categoría (proyectos-*.html): cuadrícula, ficha y galería */
(function () {
  "use strict";
  var S = window.SENSACIONES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ic = function (id, cls) { return '<svg class="ic ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };

  var catId = document.body.getAttribute("data-cat");
  var cat = S.categories.filter(function (c) { return c.id === catId; })[0];
  var catById = function (id) { return S.categories.filter(function (c) { return c.id === id; })[0]; };
  var bySlug = function (slug) { return S.projects.filter(function (p) { return p.slug === slug; })[0]; };
  var list = S.projects.filter(function (p) { return p.cat === catId; });
  var grid = $("#grid");
  var state = { open: null };
  if (!cat || !grid) return;

  /* ---------- Cuadrícula (se vuelve a dibujar desde js/data.js) ---------- */
  grid.innerHTML = list.length ? list.map(function (p, i) {
    var im = p.images[0];
    return '<button class="pcard" type="button" data-slug="' + p.slug + '" aria-expanded="false" aria-controls="ficha" style="--i:' + (i % 3) + '">' +
      '<img src="' + esc(im[0]) + '" alt="' + esc(im[1]) + '" loading="lazy">' +
      '<span class="pcard-body"><span><span class="nm">' + esc(p.name) + '</span><span class="mt">' + esc(p.place) + " · " + esc(p.year) + "</span></span>" +
      '<span class="pcard-pill">Ver ficha ' + ic("chevron-down", "ic-down") + ic("chevron-up", "ic-up") + "</span></span></button>";
  }).join("") : '<p class="empty">Pronto agregaremos proyectos en esta categoría.</p>';
  if (!reduceMotion) grid.classList.add("fade");
  $$(".pcard", grid).forEach(function (b) {
    b.addEventListener("click", function () {
      var slug = b.getAttribute("data-slug");
      if (state.open === slug) closeFicha(); else openFicha(slug, true);
    });
  });

  /* ---------- Ficha del proyecto ---------- */
  function fichaMarkup(p) {
    var many = p.images.length > 1;
    var shown = p.images.length > 5 ? 4 : p.images.length;
    var thumbs = "";
    if (many) {
      for (var i = 0; i < shown; i++) thumbs += '<button class="thumb" type="button" data-i="' + i + '" aria-label="Foto ' + (i + 1) + '" aria-current="' + (i === 0) + '"><img src="' + esc(p.images[i][0]) + '" alt=""></button>';
      if (p.images.length > 5) thumbs += '<button class="thumb" type="button" data-i="4" aria-label="Ver todas las fotos"><img src="' + esc(p.images[4][0]) + '" alt=""><span class="more">+' + (p.images.length - 4) + " fotos</span></button>";
    }
    var wa = window.waUrl("Hola, vi el proyecto «" + p.name + "» en su sitio web y quiero un proyecto así.");
    return '<div class="ficha-clip"><div class="ficha-in"><i class="caret"></i><article class="ficha">' +
      '<div class="gal"><div class="gal-main"><img id="gal-img" src="' + esc(p.images[0][0]) + '" alt="' + esc(p.images[0][1]) + '">' +
      (many ? '<button class="round prev" type="button" aria-label="Foto anterior">' + ic("chevron-left") + '</button><button class="round next" type="button" aria-label="Foto siguiente">' + ic("chevron-right") + "</button>" : "") +
      '<button class="round full" type="button" aria-label="Ver a pantalla completa">' + ic("maximize") + "</button>" +
      (many ? '<span class="counter" id="gal-count">1 / ' + p.images.length + "</span>" : "") + "</div>" +
      (many ? '<div class="thumbs">' + thumbs + "</div>" : "") + "</div>" +
      '<div class="ficha-info"><div class="ficha-top"><span class="ficha-chip">' + esc(cat.name) + '</span><button class="ficha-close" type="button" aria-label="Cerrar ficha">' + ic("x") + "</button></div>" +
      "<div><h3>" + esc(p.name) + "</h3><p>" + esc(p.type) + "</p></div>" +
      '<dl class="data"><div><dt>Ubicación</dt><dd>' + esc(p.place) + "</dd></div><div><dt>Año</dt><dd>" + esc(p.year) + "</dd></div>" +
      "<div><dt>" + esc(cat.areaLabel) + "</dt><dd>" + esc(p.area) + "</dd></div><div><dt>Servicios</dt><dd>" + esc(p.services) + "</dd></div></dl>" +
      '<div class="did"><span>QUÉ SE HIZO</span><p>' + esc(p.did) + "</p></div>" +
      '<div class="ficha-actions"><a class="btn btn-light" href="' + wa + '" target="_blank" rel="noopener"><svg class="ic ic-fill" aria-hidden="true" style="width:18px;height:18px"><use href="#i-whatsapp"/></svg>Quiero un proyecto así</a>' +
      '<button class="btn-copy" type="button">' + ic("link") + "<span>Copiar enlace de la ficha</span></button></div></div>" +
      "</article></div></div>";
  }

  function wireFicha(wrap, p) {
    var idx = 0;
    var img = $("#gal-img", wrap), count = $("#gal-count", wrap);
    var go = function (i) {
      idx = (i + p.images.length) % p.images.length;
      img.classList.add("swap");
      setTimeout(function () { img.src = p.images[idx][0]; img.alt = p.images[idx][1]; img.classList.remove("swap"); }, reduceMotion ? 0 : 160);
      if (count) count.textContent = (idx + 1) + " / " + p.images.length;
      $$(".thumb", wrap).forEach(function (t) { t.setAttribute("aria-current", String(parseInt(t.getAttribute("data-i"), 10) === idx)); });
    };
    var prev = $(".prev", wrap), next = $(".next", wrap);
    if (prev) { prev.addEventListener("click", function () { go(idx - 1); }); next.addEventListener("click", function () { go(idx + 1); }); }
    $$(".thumb", wrap).forEach(function (t) {
      t.addEventListener("click", function () {
        var i = parseInt(t.getAttribute("data-i"), 10);
        if (t.querySelector(".more")) openLightbox(p, i); else go(i);
      });
    });
    $(".full", wrap).addEventListener("click", function () { openLightbox(p, idx); });
    $(".ficha-close", wrap).addEventListener("click", function () { closeFicha(); });
    var copy = $(".btn-copy", wrap);
    copy.addEventListener("click", function () {
      var url = location.href.split("#")[0] + "#" + p.slug;
      var done = function () {
        var s = $("span", copy), t0 = s.textContent;
        s.textContent = "¡Enlace copiado!";
        setTimeout(function () { s.textContent = t0; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done); else done();
    });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" && prev) go(idx - 1);
      if (e.key === "ArrowRight" && next) go(idx + 1);
    });
  }

  function cardFor(slug) { return $('.pcard[data-slug="' + slug + '"]', grid); }
  function setCaret(wrap, card) { wrap.style.setProperty("--caret-x", card.offsetLeft + card.offsetWidth / 2 + "px"); }
  function cols() { return getComputedStyle(grid).gridTemplateColumns.split(" ").length; }

  function openFicha(slug, scroll) {
    var p = bySlug(slug), card = cardFor(slug);
    if (!p || !card) return;
    var cards = $$(".pcard", grid), n = cols();
    var rowEnd = Math.min(cards.length - 1, Math.floor(cards.indexOf(card) / n) * n + n - 1);
    var old = $("#ficha", grid);
    if (old) {
      if (cards.indexOf(old.previousElementSibling) === rowEnd) {
        /* Misma fila: se cambia el contenido sin cerrar */
        old.innerHTML = fichaMarkup(p);
        old.setAttribute("aria-label", "Ficha del proyecto: " + p.name);
        wireFicha(old, p); setCaret(old, card);
        updateOpenState(slug);
        if (scroll) scrollToCard(card);
        return;
      }
      old.remove();
    }
    var wrap = document.createElement("div");
    wrap.className = "ficha-wrap"; wrap.id = "ficha"; wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Ficha del proyecto: " + p.name);
    wrap.innerHTML = fichaMarkup(p);
    cards[rowEnd].after(wrap);
    setCaret(wrap, card);
    wireFicha(wrap, p);
    void wrap.offsetWidth;
    requestAnimationFrame(function () { wrap.classList.add("open"); });
    updateOpenState(slug);
    if (scroll) setTimeout(function () { scrollToCard(card); }, 60);
  }

  function updateOpenState(slug) {
    state.open = slug;
    $$(".pcard", grid).forEach(function (b) { b.setAttribute("aria-expanded", String(b.getAttribute("data-slug") === slug)); });
    try { history.replaceState(null, "", "#" + slug); } catch (e) {}
  }

  function closeFicha() {
    var wrap = $("#ficha", grid), slug = state.open;
    state.open = null;
    $$(".pcard", grid).forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    if (wrap) { wrap.classList.remove("open"); setTimeout(function () { wrap.remove(); }, reduceMotion ? 0 : 420); }
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    var card = slug && cardFor(slug); if (card) card.focus({ preventScroll: true });
  }

  function scrollToCard(card) {
    /* Deja libre el menú fijo y las pestañas pegadas arriba */
    var nav = $(".nav"), tabsBar = $(".tabs");
    var offset = (nav ? nav.offsetHeight : 0) + (tabsBar ? tabsBar.offsetHeight : 0) + 16;
    var top = card.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.open && !$(".lightbox[open]")) closeFicha(); });

  /* ---------- Galería a pantalla completa ---------- */
  var lb = null, lbState = { p: null, i: 0 };
  function openLightbox(p, i) {
    if (!lb) {
      lb = document.createElement("dialog");
      lb.className = "lightbox"; lb.setAttribute("aria-label", "Galería de fotos");
      lb.innerHTML = '<img alt=""><button class="round full" type="button" aria-label="Cerrar galería">' + ic("x") + '</button><button class="round prev" type="button" aria-label="Foto anterior">' + ic("chevron-left") + '</button><button class="round next" type="button" aria-label="Foto siguiente">' + ic("chevron-right") + '</button><span class="counter"></span>';
      document.body.appendChild(lb);
      var step = function (d) { var n = lbState.p.images.length; showLb((lbState.i + d + n) % n); };
      $(".full", lb).addEventListener("click", function () { lb.close(); });
      $(".prev", lb).addEventListener("click", function () { step(-1); });
      $(".next", lb).addEventListener("click", function () { step(1); });
      lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
      lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    }
    lbState.p = p;
    $(".prev", lb).hidden = $(".next", lb).hidden = $(".counter", lb).hidden = p.images.length < 2;
    showLb(i);
    if (!lb.open) lb.showModal();
  }
  function showLb(i) {
    lbState.i = i;
    var im = lbState.p.images[i];
    var el = $("img", lb); el.src = im[0]; el.alt = im[1];
    $(".counter", lb).textContent = (i + 1) + " / " + lbState.p.images.length;
  }

  /* ---------- Enlace directo a una ficha (#nombre-del-proyecto) ---------- */
  function fromHash() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    var p = bySlug(h);
    if (!p) return;
    if (p.cat !== catId) { location.replace(catById(p.cat).page + "#" + p.slug); return; }
    if (state.open !== p.slug) openFicha(p.slug, true);
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("resize", function () {
    var wrap = $("#ficha", grid);
    if (wrap && state.open) { var card = cardFor(state.open); if (card) setCaret(wrap, card); }
  });
})();
