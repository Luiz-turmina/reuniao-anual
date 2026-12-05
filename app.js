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

  /* ---- valores (cultura) ---- */
  var VALS = ["Coragem consciente", "Altíssima tensão", "Propriedade (ownership)", "Lealdade", "Direto ao ponto", "Antifragilidade", "Rigor ético", "Perfeição da entrega", "Inconformismo", "Anti burocracia", "Meritocracia bruta", "Resiliência"];
  $("#vals").innerHTML = VALS.map(function (v, i) { return '<div class="vl" style="--o:' + i + '"><em>' + pad(i + 1) + "</em>" + v + "</div>"; }).join("");

  /* ---- organogramas ---- */
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function pill(p, o) {
    if (typeof p === "string") p = { n: p };
    var c = "pp og" + (p.k ? " k" : "") + (p.ph ? " pph" : "") + (p.lead ? " lead" : "");
    return '<div class="' + c + '" style="--o:' + o.toFixed(2) + '"><i class="dot' + (p.k || p.lead ? " hl" : "") + '"></i><span><b>' + esc(p.n) + "</b>" + (p.r ? "<small>" + esc(p.r) + "</small>" : "") + "</span></div>";
  }
  function stem(o) { return '<i class="ost" style="--o:' + o.toFixed(2) + '"></i>'; }
  function bdrs(n) { var a = []; for (var i = 0; i < n; i++) a.push({ n: "BDR", ph: 1 }); return a; }
  var ORGS = {
    movida: {
      root: { n: "Luiz Turmina", r: "Gestão do projeto", k: 1 },
      cols: [
        { t: "Outbound", s: "8 BDRs", w: 2.1, c: 2, lead: { n: "Pedro Lobo", r: "Gestor comercial" }, ppl: ["Bryan Silva", "Felipe Oliveira", "Gustavo Lima", "Vinícius Matsuda", "Nemércio", "Pedro", "Victor", "Everton"], note: "Pedro Lobo também fala com os executivos da Movida" },
        { t: "Inbound", s: "3 pessoas", ppl: ["Ingrid", "Mylena", "Juliana"], note: "Pedro Lobo também acompanha" },
        { t: "Vendas B2B", s: "2 vendedores", ppl: ["Pedro Rocha", "Luan Schuster"], note: "Luiz fala direto com os diretores" },
        { t: "Seminovos", s: "SDRs", ppl: ["Júlia", "Suzane"], note: "Atendem os leads do QR Code dos carros alugados, no Brasil todo" }
      ]
    },
    unidas: {
      root: { n: "Luiz Turmina", r: "Gestão do projeto", k: 1 },
      cols: [
        { t: "Grandes contas", s: "Outbound", lead: { n: "João Castral", r: "Gestão direta" }, ppl: ["Guilherme", "Gabriel", "Neto"], note: "Luiz também acompanha" },
        { t: "Pesados", s: "Outbound", lead: { n: "João Castral", r: "Gestão direta" }, ppl: ["Natália", "Astor", "Beatriz", "Rafael"], note: "Luiz também acompanha" },
        { t: "PME", s: "Prospecção", lead: { n: "João Castral", r: "Acompanha" }, ppl: ["Lucas", "Ana"], note: "Luiz também acompanha" },
        { t: "Seminovos", s: "SDRs", ppl: ["Daniele", "Gabriela"], note: "Gestão do Luiz" },
        { t: "Closers", s: "Fechamento", ppl: ["João Gama", "Luiz Peixoto"], note: "Gestão do Luiz" }
      ]
    },
    verdelli: {
      root: { n: "João Gonçalves", r: "Gestão do projeto", k: 1 },
      mid: { n: "Aline", r: "Gestora direta", lead: 1 },
      cols: [
        { t: "BDRs", s: "7 a 8 pessoas", w: 1.7, c: 2, ppl: bdrs(8) },
        { t: "Closers", s: "Fechamento", ppl: [{ n: "Daniel Guenther", r: "Closer" }, { n: "Closer", ph: 1 }] }
      ]
    }
  };
  ORGS.tech = {
    root: { n: "João Gonçalves", r: "Lidera a tecnologia", k: 1 },
    cols: [{ t: "Time de tecnologia", s: "Desenvolvimento", c: 3, ppl: ["Pedro Ferri", "Rebeca", { n: "Cauã", r: "Recém-contratado" }], note: "Tecnologia no centro da BLU" }]
  };
  function renderOrg(d) {
    var h = pill(d.root, 0);
    if (d.mid) h += stem(.4) + pill(d.mid, .8);
    h += stem(1.4) + '<div class="ocols" style="grid-template-columns:' + d.cols.map(function (c) { return (c.w || 1) + "fr"; }).join(" ") + '">';
    d.cols.forEach(function (c, ci) {
      var b = 2.4 + ci * 1.1;
      h += '<div class="oc"><div class="ohead og" style="--o:' + b.toFixed(2) + '"><b>' + esc(c.t) + "</b>" + (c.s ? "<small>" + esc(c.s) + "</small>" : "") + "</div>";
      if (c.lead) { var l = {}; for (var k in c.lead) l[k] = c.lead[k]; l.lead = 1; h += pill(l, b + .4); }
      h += '<div class="ppls" data-c="' + (c.c || 1) + '">' + c.ppl.map(function (p, j) { return pill(p, b + .8 + j * .3); }).join("") + "</div>";
      if (c.note) h += '<div class="onote og" style="--o:' + (b + 1.2 + c.ppl.length * .3).toFixed(2) + '">' + esc(c.note) + "</div>";
      h += "</div>";
    });
    return h + "</div>";
  }
  $$("[data-org]").forEach(function (el) { el.innerHTML = renderOrg(ORGS[el.getAttribute("data-org")]); });

  var MINIS = {
    minis1: [
      { l: "logo-zenvia.jpg", bg: "#000", n: "Zenvia", lv: [[{ n: "João Gonçalves", r: "Gestão do projeto", k: 1 }], [{ n: "Davi", r: "Líder de BDR", lead: 1 }], [{ n: "Matheus", r: "BDR" }, { n: "Wesley", r: "BDR" }]] },
      { l: "logo-puj.jpg", bg: "#171918", n: "PUJ Advogados", lv: [[{ n: "Luiz Turmina", r: "Acompanha", k: 1 }], [{ n: "Davi", r: "Líder de BDR", lead: 1 }], [{ n: "Fábio", r: "BDR" }]] },
      { l: "logo-xone.jpg", bg: "#fff", n: "xOne Cloud", lv: [[{ n: "Luiz Turmina", r: "Acompanha", k: 1 }, { n: "João Gonçalves", r: "Acompanha", k: 1 }], [{ n: "Davi", r: "Líder de BDR", lead: 1 }], [{ n: "Bruno", r: "Prospecção" }]] }
    ],
    minis2: [
      { l: "logo-global.jpg", bg: "#fff", n: "Global América", lv: [[{ n: "João Gonçalves", r: "Gestão comercial", k: 1 }]], note: "Gestão comercial do projeto." },
      { l: "logo-sanpietro.jpg", bg: "#5b0011", n: "San Pietro", lv: [[{ n: "João Gonçalves", r: "Gestão", k: 1 }]], note: "Gestão do projeto." },
      { l: "logo-morestoni.jpg", bg: "#081023", n: "Morestoni Advogados", lv: [[{ n: "Luiz Turmina", r: "Acompanha", k: 1 }, { n: "João Gonçalves", r: "Acompanha", k: 1 }]], note: "Desenvolvimento de tecnologia e frentes em desenvolvimento." }
    ]
  };
  Object.keys(MINIS).forEach(function (id) {
    $("#" + id).innerHTML = MINIS[id].map(function (m, mi) {
      var o = mi * .8, h = '<div class="mini og" style="--o:' + o.toFixed(2) + '"><div class="lt2" style="background:' + m.bg + '"><img src="' + m.l + '" alt="' + m.n + '" /></div>';
      m.lv.forEach(function (lv, li) {
        if (li) h += stem(o + li * .8);
        h += '<div class="lv">' + lv.map(function (p, pi) { return pill(p, o + .6 + li * .8 + pi * .2); }).join("") + "</div>";
      });
      if (m.note) h += '<p class="mnote og" style="--o:' + (o + 2.4).toFixed(2) + '">' + esc(m.note) + "</p>";
      return h + "</div>";
    }).join("");
  });

  /* ---- blog ---- */
  var POSTS = [["Como organizamos uma cadência de contato", "Prospecção · Time BLU"], ["O que aprendi no meu primeiro mês", "Aprendizado · Time BLU"], ["3 erros ao qualificar um lead", "Qualificação · Time BLU"], ["Seu texto entra aqui", "Você pode ser o próximo autor"]];
  $("#blogFeed").innerHTML = POSTS.map(function (p, i) { return '<div class="bp' + (i === 3 ? " you" : "") + '" style="--o:' + i + '"><i class="dot' + (i === 3 ? " hl" : "") + '"></i><div><b>' + esc(p[0]) + "</b><small>" + esc(p[1]) + "</small></div></div>"; }).join("");

  /* ---- confete de pontos ---- */
  function confetti(layer, x, y, n) {
    var cf = document.createElement("div"); cf.className = "cf"; cf.style.left = x + "px"; cf.style.top = y + "px";
    var cols = ["#E0B77E", "#F4F0E8", "#F0C98F", "#ffffff"];
    for (var i = 0; i < (n || 60); i++) {
      var e = document.createElement("i"), a = Math.random() * 6.283, r = 200 + Math.random() * 560;
      e.style.setProperty("--x", Math.cos(a) * r + "px"); e.style.setProperty("--y", (Math.sin(a) * r * 0.7 - 100) + "px");
      e.style.setProperty("--w", (8 + Math.random() * 18) + "px"); e.style.setProperty("--c", cols[i % cols.length]);
      e.style.animationDelay = (Math.random() * 0.25) + "s"; cf.appendChild(e);
    }
    layer.appendChild(cf); setTimeout(function () { if (cf.parentNode) cf.parentNode.removeChild(cf); }, 2600);
  }

  /* ---- sorteio (parece que todo mundo está no sorteio; sai um dos cinco, sem repetir) ---- */
  var RF_WIN = ["Pedro Lobo", "João Castral", "Lucas Araújo", "Aline", "João Gama"];
  var QUESTIONS = ["O que você mais evoluiu em 2026?", "O que você aprendeu este ano que leva para a vida?", "Qual foi a sua maior conquista pessoal em 2026?", "Qual momento de 2026 te deixou mais orgulhoso de estar na BLU?", "O que a BLU pode fazer para você crescer ainda mais em 2027?", "Quem do time te ajudou este ano, e como?", "Qual é o seu objetivo para 2027?"];
  var POOL = (function () {
    var seen = {}, out = [];
    function add(n) { if (n && n !== "BDR" && n !== "Closer" && !seen[n]) { seen[n] = 1; out.push(n); } }
    Object.keys(ORGS).forEach(function (k) {
      var d = ORGS[k]; add(d.root.n); if (d.mid) add(d.mid.n);
      d.cols.forEach(function (c) { if (c.lead) add(c.lead.n); c.ppl.forEach(function (p) { add(typeof p === "string" ? p : p.n); }); });
    });
    Object.keys(MINIS).forEach(function (k) { MINIS[k].forEach(function (m) { m.lv.forEach(function (lv) { lv.forEach(function (p) { add(p.n); }); }); }); });
    RF_WIN.forEach(add); return out;
  })();
  var rfName = $("#rfName"), rfQ = $("#rfQ"), rfBtn = $("#rfDraw"), rfQb = $("#rfQb"), burst = $("#burst"), usedW = [], usedQ = [], rfBusy = false;
  function pickNew(arr, used) {
    var left = arr.filter(function (x) { return used.indexOf(x) < 0; });
    if (!left.length) { used.length = 0; left = arr.slice(); }
    var v = left[Math.floor(Math.random() * left.length)]; used.push(v); return v;
  }
  function spin(el, texts, fin, ticks, base, spread, done) {
    var i = 0;
    (function step() {
      var s = document.createElement("span");
      if (i >= ticks) { s.className = "fin"; s.textContent = fin; el.innerHTML = ""; el.appendChild(s); if (done) done(); return; }
      var t; do { t = texts[Math.floor(Math.random() * texts.length)]; } while (t === fin && texts.length > 1);
      s.textContent = t; el.innerHTML = ""; el.appendChild(s); i++;
      setTimeout(step, base + Math.pow(i / ticks, 3) * spread);
    })();
  }
  function drawName() {
    if (rfBusy) return; rfBusy = true; rfBtn.disabled = true;
    var w = pickNew(RF_WIN, usedW);
    spin(rfName, POOL, w, REDUCE ? 1 : 30, 45, 430, function () { rfBusy = false; rfBtn.disabled = false; if (!REDUCE) confetti(burst, 520, 700, 70); });
  }
  function drawQ() { if (rfQb.disabled) return; rfQb.disabled = true; spin(rfQ, QUESTIONS, pickNew(QUESTIONS, usedQ), REDUCE ? 1 : 12, 70, 300, function () { rfQb.disabled = false; }); }
  rfBtn.addEventListener("click", function (e) { e.stopPropagation(); drawName(); rfBtn.blur(); });
  rfQb.addEventListener("click", function (e) { e.stopPropagation(); drawQ(); rfQb.blur(); });

  /* ---- passos dentro do slide (data-steps) ---- */
  var step = 0, maxStep = 0, stpEl = document.createElement("div"); stpEl.className = "stp"; stage.appendChild(stpEl);
  function stpDraw() {
    if (!maxStep) { stpEl.className = "stp"; return; }
    var h = ""; for (var i = 0; i <= maxStep; i++) h += '<i class="' + (i <= step ? "on" : "") + '"></i>';
    stpEl.innerHTML = h; stpEl.className = "stp on";
  }
  function setStep(k, quiet) {
    var sl = slides[cur]; step = k;
    for (var i = 1; i <= 6; i++) sl.classList.toggle("s" + i, i <= k);
    var fin = maxStep > 0 && k === maxStep; sl.classList.toggle("rv", fin);
    stpDraw();
    if (fin && !quiet && !REDUCE && !sl.hasAttribute("data-nocf")) setTimeout(function () { if (slides[cur] === sl && step === maxStep) confetti(sl, 960, 520, 90); }, 500);
  }
  function clearSteps(sl) { for (var i = 1; i <= 6; i++) sl.classList.remove("s" + i); sl.classList.remove("rv"); }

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
  function show(i, instant, atEnd) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur || lock) return;
    var dir = i > cur ? "f" : "b", old = slides[cur], nw = slides[i];
    THEMES.forEach(function (t) { stage.classList.remove(t); });
    stage.classList.add(Array.prototype.filter.call(nw.classList, function (c) { return THEMES.indexOf(c) > -1; })[0]);
    if (old) {
      old.classList.remove("on"); old.classList.add("leave", "leave-" + dir);
      lock = 1; setTimeout(function () { old.classList.remove("leave", "leave-f", "leave-b"); lock = 0; if (slides[cur] !== old) clearSteps(old); }, instant ? 0 : 1000);
    }
    nw.classList.add("on"); if (!instant && old) { nw.classList.add("enter-" + dir); setTimeout(function () { nw.classList.remove("enter-f", "enter-b"); }, 1050); }
    cur = i; clearSteps(nw); maxStep = +nw.getAttribute("data-steps") || 0; step = 0; stpDraw(); if (atEnd && maxStep) setStep(maxStep, true);
    $("#cn").textContent = pad(i + 1);
    $$("i", pbar).forEach(function (b, k) { b.classList.toggle("on", k <= i); });
    counters(nw);
    fieldCtl.forEach(function (f) { if (f.sl === nw) f.start(); else setTimeout(f.stop, 1050); });
    if (nw.getAttribute("data-t") === "O nome") reelStart(); else setTimeout(reelStop, 1050);
    try { history.replaceState(null, "", "#" + (i + 1)); } catch (e) {}
  }
  function next() { if (maxStep > 0 && step < maxStep) { setStep(step + 1); return; } show(cur + 1); }
  function prev() { if (maxStep > 0 && step > 0) { setStep(step - 1); return; } show(cur - 1, false, true); }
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
    else if ((k === "s" || k === "S") && slides[cur].classList.contains("raffle")) drawName();
    else if ((k === "q" || k === "Q") && slides[cur].classList.contains("raffle")) drawQ();
  });
  stage.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("button")) return;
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
