/* app.js — palco 1920×1080, cortina entre slides, pontos, contadores e animações. Sem dependências. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = $("#stage"), slides = $$(".sl"), N = slides.length, cur = -1, lock = 0, auto = null, fieldCtl = [];
  var THEMES = ["t-navy", "t-paper", "t-teal", "t-gold"];

  /* ---- escala do palco ---- */
  function fit() { stage.style.setProperty("--s", Math.min(innerWidth / 1920, innerHeight / 1080)); }
  addEventListener("resize", fit); fit();

  /* ---- títulos palavra por palavra ---- */
  function splitNode(node, c) {
    Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
      if (ch.nodeType === 3) {
        var frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = document.createElement("span"); w.className = "w";
          var i = document.createElement("i"); i.textContent = p; i.style.setProperty("--i", c.n++);
          w.appendChild(i); frag.appendChild(w);
        });
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1 && ch.tagName !== "BR") splitNode(ch, c);
    });
  }
  $$(".hd").forEach(function (h) { splitNode(h, { n: 0 }); });

  /* ---- escalonamento automático dos elementos [data-a] ---- */
  slides.forEach(function (s) {
    var k = 0;
    $$("[data-a]", s).forEach(function (el) { if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (k * 0.09).toFixed(2) + "s"); k++; });
  });

  /* ---- pontos ---- */
  function dot(i, hl) { var d = document.createElement("i"); d.className = "dot" + (hl ? " hl" : ""); d.style.setProperty("--i", i); return d; }
  $$(".st[data-rows]").forEach(function (b) {
    var n = (+b.getAttribute("data-rows")) * 2, hl = b.getAttribute("data-hl") === "1";
    for (var i = 0; i < n; i++) b.appendChild(dot(i, hl));
  });
  $$("[data-ppl]").forEach(function (b) {
    var p = b.getAttribute("data-ppl").split(":"), t = +p[0], old = +p[1];
    for (var i = 0; i < t; i++) b.appendChild(dot(i, i >= old));
  });
  /* pontos decorativos já têm --i; garante ordem */
  $$(".dr").forEach(function (g) { $$(".dot", g).forEach(function (d, i) { d.style.setProperty("--i", i + 6); }); });

  /* ---- faixas de logos ---- */
  var LOGOS = [["logo-movida.jpg", "Movida", "#ff5102"], ["logo-unidas.jpg", "Unidas", "#005095"], ["logo-zenvia.jpg", "Zenvia", "#000"], ["logo-gupy.jpg", "Gupy", "#e5e5e5"], ["logo-xone.jpg", "xOne Cloud", "#fff"],
    ["logo-global.jpg", "Global América", "#fff"], ["logo-sanpietro.jpg", "San Pietro", "#5b0011"], ["logo-verdelli.jpg", "Verdelli Advocacia", "#e5e5e5", 1], ["logo-puj.jpg", "PUJ Advogados", "#171918"], ["logo-morestoni.jpg", "Morestoni Advogados", "#081023"]];
  function tile(l) { return '<div class="lg' + (l[3] ? " sq" : "") + '" style="background:' + l[2] + '"><img src="' + l[0] + '" alt="' + l[1] + '" /></div>'; }
  function fill(el, arr) { var h = arr.map(tile).join(""); el.innerHTML = h + h; }
  fill($("#mq1"), LOGOS.slice(0, 5).concat(LOGOS.slice(5)));
  fill($("#mq2"), LOGOS.slice(5).concat(LOGOS.slice(0, 5)).reverse());

  /* ---- ticker ---- */
  var tk = $("#tk"); tk.innerHTML += tk.innerHTML;

  /* ---- roleta de nomes ---- */
  var reel = $("#reel"), ri = $$("i", reel), rn = -1, rt = null;
  function nextName() {
    var old = rn; rn = (rn + 1) % ri.length;
    if (old >= 0) { ri[old].className = ri[old].className.replace(" cur", "") + " out"; (function (o) { setTimeout(function () { o.className = o.className.replace(" out", ""); }, 800); })(ri[old]); }
    ri[rn].className += " cur";
  }
  function reelStart() { reelStop(); rn = -1; ri.forEach(function (e) { e.className = e.className.replace(/ ?(cur|out)/g, ""); }); setTimeout(nextName, 900); rt = setInterval(nextName, 2300); }
  function reelStop() { if (rt) { clearInterval(rt); rt = null; } }

  /* ---- campo de pontos (capa e final) ---- */
  function Field(cv) {
    var c = cv.getContext("2d"), W = 1920, H = 1080, G = 48, raf = 0, mx = -999, my = -999, run = false;
    function frame(ts) {
      var t = ts / 1000; c.clearRect(0, 0, W, H);
      for (var y = G / 2; y < H + G; y += G) for (var x = G / 2; x < W + G; x += G) {
        var wv = Math.sin(x * 0.006 + t * 0.8) + Math.cos(y * 0.008 - t * 0.6) + Math.sin((x + y) * 0.004 + t * 0.5);
        var k = (wv + 3) / 6, d = Math.hypot(x - mx, y - my), b = d < 260 ? 1 - d / 260 : 0;
        var r = 1.6 + k * k * 9 + b * 11, a = 0.2 + k * 0.7;
        var gold = k > 0.7 || b > 0.35;
        c.fillStyle = gold ? "rgba(224,183,126," + a + ")" : "rgba(244,240,232," + a * 0.5 + ")";
        c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
        if (r > 8) { c.strokeStyle = gold ? "rgba(224,183,126," + a * 0.6 + ")" : "rgba(244,240,232,.3)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 6, 0, 6.283); c.stroke(); }
      }
      if (run) raf = requestAnimationFrame(frame);
    }
    return {
      start: function () { if (run) return; run = true; raf = requestAnimationFrame(frame); },
      stop: function () { run = false; cancelAnimationFrame(raf); },
      move: function (x, y) { mx = x; my = y; }
    };
  }
  $$(".field").forEach(function (cv) { var f = Field(cv); f.sl = cv.parentNode; fieldCtl.push(f); if (REDUCE) { f.start(); setTimeout(f.stop, 200); } });
  addEventListener("pointermove", function (e) {
    var r = stage.getBoundingClientRect(), s = r.width / 1920, x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
    fieldCtl.forEach(function (f) { f.move(x, y); });
  });

  /* ---- contadores ---- */
  function counters(s) {
    $$("[data-count]", s).forEach(function (el) {
      var to = +el.getAttribute("data-count");
      if (REDUCE) { el.textContent = to; return; }
      el.textContent = "0";
      setTimeout(function () {
        var t0 = performance.now();
        (function st(t) { var k = Math.min(1, (t - t0) / 1500); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); })(t0);
      }, 800);
    });
  }

  /* ---- navegação ---- */
  var pbar = $("#pbar"); pbar.innerHTML = slides.map(function () { return "<i></i>"; }).join(""); $("#ct").textContent = pad(N);
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function show(i, instant) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur || lock) return;
    var dir = i > cur ? "f" : "b", old = slides[cur], nw = slides[i];
    THEMES.forEach(function (t) { stage.classList.remove(t); });
    stage.classList.add(Array.prototype.filter.call(nw.classList, function (c) { return THEMES.indexOf(c) > -1; })[0]);
    if (old) {
      old.classList.remove("on"); old.classList.add("leave", "leave-" + dir);
      lock = 1; setTimeout(function () { old.classList.remove("leave", "leave-f", "leave-b"); lock = 0; }, instant ? 0 : 1000);
    }
    nw.classList.add("on"); if (!instant && old) { nw.classList.add("enter-" + dir); setTimeout(function () { nw.classList.remove("enter-f", "enter-b"); }, 1050); }
    cur = i;
    $("#cn").textContent = pad(i + 1);
    $$("i", pbar).forEach(function (b, k) { b.classList.toggle("on", k <= i); });
    counters(nw);
    fieldCtl.forEach(function (f) { if (f.sl === nw) f.start(); else setTimeout(f.stop, 1050); });
    if (nw.getAttribute("data-t") === "O nome") reelStart(); else setTimeout(reelStop, 1050);
    try { history.replaceState(null, "", "#" + (i + 1)); } catch (e) {}
  }
  function next() { show(cur + 1); } function prev() { show(cur - 1); }
  function setAuto(on) {
    if (auto) { clearInterval(auto); auto = null; }
    if (on) auto = setInterval(function () { if (cur >= N - 1) { clearInterval(auto); auto = null; } else next(); }, 9000);
  }

  addEventListener("keydown", function (e) {
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " " || k === "Enter") { e.preventDefault(); setAuto(false); next(); }
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp" || k === "Backspace") { e.preventDefault(); setAuto(false); prev(); }
    else if (k === "Home") show(0); else if (k === "End") show(N - 1);
    else if (k === "f" || k === "F") { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
    else if (k === "a" || k === "A") setAuto(!auto);
  });
  stage.addEventListener("click", function (e) {
    var r = stage.getBoundingClientRect(); setAuto(false);
    if (e.clientX - r.left < r.width * 0.22) prev(); else next();
  });
  var tx = 0;
  addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) { setAuto(false); dx < 0 ? next() : prev(); } }, { passive: true });

  var hint = $("#hint"); setTimeout(function () { hint.classList.add("off"); }, 6000);
  var start = parseInt((location.hash || "").slice(1), 10);
  show(start > 0 && start <= N ? start - 1 : 0, true);
})();
