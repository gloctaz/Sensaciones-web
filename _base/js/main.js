/* Sensaciones — comportamiento compartido (inicio y proyectos) */
(function () {
  "use strict";
  var S = window.SENSACIONES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var waUrl = function (msg) { return "https://wa.me/" + S.site.whatsapp + "?text=" + encodeURIComponent(msg); };
  window.waUrl = waUrl;

  /* ---------- Enlaces de WhatsApp y contacto ---------- */
  $$("[data-wa]").forEach(function (a) {
    var key = a.getAttribute("data-wa");
    a.href = waUrl(S.messages[key] || key);
    a.target = "_blank";
    a.rel = "noopener";
    if (a.getAttribute("data-text") === "whatsapp") a.textContent = S.site.whatsappText;
  });
  $$("[data-mail]").forEach(function (a) { a.href = "mailto:" + S.site.email; a.textContent = S.site.email; });

  /* ---------- Menú fijo: se compacta y toma fondo al bajar ---------- */
  var navBar = $(".nav");
  if (navBar) {
    var ticking = false;
    var onScroll = function () {
      navBar.classList.toggle("is-scrolled", window.pageYOffset > 24);
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  /* ---------- Menú en celular ---------- */
  var toggle = $(".nav-toggle"), menu = $("#menu");
  if (toggle && menu) {
    var setMenu = function (open) {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };
    toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".nav")) setMenu(false); });
  }

  /* ---------- Botón de WhatsApp fijo + aviso ---------- */
  var wa = $("#wa"), note = $("#wa-note");
  if (wa) {
    setTimeout(function () { wa.classList.add("ready"); }, 600);
    var seen = false;
    try { seen = sessionStorage.getItem("sensaciones-wa-note") === "1"; } catch (e) {}
    var hideNote = function () {
      if (!note) return;
      note.classList.remove("show");
      setTimeout(function () { note.hidden = true; }, 400);
      try { sessionStorage.setItem("sensaciones-wa-note", "1"); } catch (e) {}
    };
    if (note && !seen) {
      setTimeout(function () {
        note.hidden = false;
        requestAnimationFrame(function () { requestAnimationFrame(function () { note.classList.add("show"); }); });
      }, 20000);
      $("#wa-note-close").addEventListener("click", hideNote);
      $("#wa-btn").addEventListener("click", hideNote);
    }
  }

  /* ---------- Aparición al hacer scroll ---------- */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Preguntas frecuentes ---------- */
  $$(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      $$(".faq-q").forEach(function (b) { b.setAttribute("aria-expanded", "false"); b.closest(".faq-item").classList.remove("open"); });
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      btn.closest(".faq-item").classList.toggle("open", !open);
    });
  });

  /* ---------- Cómo trabajamos: pestañas ---------- */
  var tabs = $$(".seg [role=tab]");
  if (tabs.length) {
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        panel.hidden = !on;
        if (on) { panel.classList.remove("fade"); void panel.offsetWidth; panel.classList.add("fade"); }
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          selectTab(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
  }

  /* ---------- Antes y después ---------- */
  var slider = $("#slider");
  if (slider) {
    var handle = $("#ba-handle"), imgB = $("#ba-before"), imgA = $("#ba-after");
    var pairs = S.pairs, idx = 0, pos = 50, peekFrame = null;
    var setPos = function (p) {
      pos = Math.max(0, Math.min(100, p));
      slider.style.setProperty("--pos", pos + "%");
      handle.setAttribute("aria-valuenow", Math.round(pos));
    };
    var stopPeek = function () { if (peekFrame) { cancelAnimationFrame(peekFrame); peekFrame = null; } };
    var fromEvent = function (e) {
      var r = slider.getBoundingClientRect();
      setPos(((e.clientX - r.left) / r.width) * 100);
    };
    slider.addEventListener("pointerdown", function (e) {
      stopPeek();
      slider.setPointerCapture(e.pointerId);
      slider.classList.add("dragging");
      fromEvent(e);
    });
    slider.addEventListener("pointermove", function (e) { if (slider.hasPointerCapture(e.pointerId)) fromEvent(e); });
    var endDrag = function (e) { slider.classList.remove("dragging"); if (slider.hasPointerCapture(e.pointerId)) slider.releasePointerCapture(e.pointerId); };
    slider.addEventListener("pointerup", endDrag);
    slider.addEventListener("pointercancel", endDrag);
    handle.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 10 : 5;
      if (e.key === "ArrowLeft") { stopPeek(); setPos(pos - step); e.preventDefault(); }
      else if (e.key === "ArrowRight") { stopPeek(); setPos(pos + step); e.preventDefault(); }
      else if (e.key === "Home") { stopPeek(); setPos(0); e.preventDefault(); }
      else if (e.key === "End") { stopPeek(); setPos(100); e.preventDefault(); }
    });

    /* Pequeña animación inicial para que se note que se puede arrastrar */
    if (!reduceMotion && "IntersectionObserver" in window) {
      var peekIO = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        peekIO.disconnect();
        var t0 = null, dur = 1800;
        var tick = function (t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / dur);
          setPos(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k * 0.3));
          if (k < 1) peekFrame = requestAnimationFrame(tick); else { setPos(50); peekFrame = null; }
        };
        peekFrame = requestAnimationFrame(tick);
      }, { threshold: 0.6 });
      peekIO.observe(slider);
    }

    var count = $("#ba-count"), prev = $("#ba-prev"), next = $("#ba-next");
    var render = function (i) {
      idx = i;
      var p = pairs[i];
      imgB.src = p.before; imgB.alt = p.beforeAlt;
      imgA.src = p.after; imgA.alt = p.afterAlt;
      $("#ba-area").textContent = p.area;
      $$("#ba-table [data-k]").forEach(function (el) { el.textContent = p[el.getAttribute("data-k")]; });
      count.textContent = pad2(i + 1) + " / " + pad2(pairs.length);
      prev.disabled = i === 0; next.disabled = i === pairs.length - 1;
      stopPeek(); setPos(50);
    };
    prev.addEventListener("click", function () { if (idx > 0) render(idx - 1); });
    next.addEventListener("click", function () { if (idx < pairs.length - 1) render(idx + 1); });
    if (pairs.length < 2) { prev.hidden = next.hidden = true; }
    render(0);
  }

  /* ---------- Formulario → WhatsApp ---------- */
  var form = $("#form");
  if (form) {
    var field = function (name) { return form.elements[name]; };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["nombre", "servicio"].forEach(function (n) {
        var el = field(n), bad = !el.value.trim();
        el.closest(".field").classList.toggle("invalid", bad);
        if (bad && ok) { el.focus(); }
        if (bad) ok = false;
      });
      if (!ok) return;
      var parts = ["Hola, soy " + field("nombre").value.trim() + ". Quiero cotizar: " + field("servicio").value + "."];
      if (field("lugar").value.trim()) parts.push("Ubicación: " + field("lugar").value.trim());
      if (field("area").value.trim()) parts.push("Área aproximada: " + field("area").value.trim() + " m²");
      if (field("fecha").value) parts.push("Para cuándo: " + field("fecha").value);
      if (field("tel").value.trim()) parts.push("Mi WhatsApp: " + field("tel").value.trim());
      if (field("msg").value.trim()) parts.push("\n" + field("msg").value.trim());
      var w = window.open(waUrl(parts.join("\n")), "_blank", "noopener");
      if (!w) window.location.href = waUrl(parts.join("\n"));
    });
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field"); if (f) f.classList.remove("invalid");
    });
  }
})();
