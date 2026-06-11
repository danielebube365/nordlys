/* NORDLYS — parallax + motion (vanilla JS, no deps) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var y = $("#year"); if (y) y.textContent = String(new Date().getFullYear());

  /* sticky nav */
  var nav = $("#nav");
  var onNav = function () { if (nav) nav.classList.toggle("is-scrolled", window.pageYOffset > 40); };
  onNav();
  window.addEventListener("scroll", onNav, { passive: true });

  /* snowfall (hero) — generated, GPU-only transforms */
  var snow = $("#snow");
  if (snow && !reduce) {
    var COUNT = window.innerWidth < 700 ? 26 : 50;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < COUNT; i++) {
      var f = document.createElement("i");
      var size = 1.5 + Math.random() * 2.4;
      f.style.left = (Math.random() * 100) + "%";
      f.style.width = size + "px";
      f.style.height = size + "px";
      f.style.opacity = String(0.25 + Math.random() * 0.5);
      f.style.setProperty("--sx", (Math.random() * 120 - 60) + "px");
      f.style.animationDuration = (9 + Math.random() * 14) + "s";
      f.style.animationDelay = (-Math.random() * 20) + "s";
      frag.appendChild(f);
    }
    snow.appendChild(frag);
  }

  /* reveal on scroll */
  var reveals = $$(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* parallax — translate3d based on distance from viewport center */
  var layers = $$("[data-plx]");
  if (!reduce && layers.length) {
    var vh = window.innerHeight, ticking = false;
    var items = layers.map(function (el) {
      return { el: el, speed: parseFloat(el.getAttribute("data-plx")) || 0.1 };
    });
    var apply = function () {
      ticking = false;
      var mid = vh / 2;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var host = it.el.parentElement || it.el;
        var r = host.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) continue;
        var delta = (mid - (r.top + r.height / 2)) * it.speed;
        it.el.style.transform = "translate3d(0," + delta.toFixed(1) + "px,0)";
      }
    };
    var req = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(apply); } };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", function () { vh = window.innerHeight; req(); });
    apply();
  }
})();
