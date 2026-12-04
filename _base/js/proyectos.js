/* Sensaciones — proyectos.html: selector de categorías (acordeón diagonal a pantalla completa) */
(function () {
  "use strict";
  var S = window.SENSACIONES;

  /* Enlaces antiguos (proyectos.html#casas o #nombre-del-proyecto) → página de la categoría */
  var h = decodeURIComponent(location.hash.slice(1));
  if (h) {
    var p = S.projects.filter(function (x) { return x.slug === h; })[0];
    var c = S.categories.filter(function (x) { return x.id === (p ? p.cat : h); })[0];
    if (c) { location.replace(c.page + (p ? "#" + p.slug : "")); return; }
  }

  var acc = document.getElementById("acc");
  if (!acc) return;
  var panels = Array.prototype.slice.call(acc.querySelectorAll(".acc-panel"));
  var noHover = window.matchMedia("(hover: none)");
  var activate = function (p) {
    panels.forEach(function (x) { x.classList.toggle("is-active", x === p); });
    acc.classList.toggle("has-active", !!p);
  };
  panels.forEach(function (p) {
    p.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") activate(p); });
    p.addEventListener("focus", function () { activate(p); });
    p.addEventListener("click", function (e) {
      /* En pantallas táctiles: el primer toque abre el panel, el segundo entra a la categoría */
      if (noHover.matches && !p.classList.contains("is-active")) { e.preventDefault(); activate(p); }
    });
  });
  acc.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") activate(null); });
  acc.addEventListener("focusout", function (e) { if (!acc.contains(e.relatedTarget)) activate(null); });
})();
