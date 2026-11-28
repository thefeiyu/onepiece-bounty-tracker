/* One Piece Bounty Tracker — vanilla JS, no dependencies. */
(function () {
  "use strict";

  var DATA = window.BOUNTY_DATA;
  var SVGNS = "http://www.w3.org/2000/svg";
  var SERIES_COLORS = ["#D1495B", "#2E86AB", "#E09F3E", "#3BA55C", "#8E5DB8",
                       "#1B998B", "#C05299", "#6C8EAD", "#B5651D", "#7A8B2F"];
  var FLASHBACK_COLOR = "#8C9399";
  var WIKI_BASE = "https://onepiece.fandom.com/wiki/";

  // ---------- Data prep ----------
  var arcs = DATA.arcs.map(function (a) { return { name: a[0], start: a[1], end: a[2], color: a[3] }; });
  var chars = {};
  var order = [];

  function arcFor(ep) {
    for (var i = 0; i < arcs.length; i++) if (ep >= arcs[i].start && ep <= arcs[i].end) return arcs[i];
    return arcs[arcs.length - 1];
  }
  function fileAmount(n) {
    if (n >= 1e6) return String(+(n / 1e6).toFixed(3)).replace(".", "p") + "m";
    return String(n);
  }

  DATA.crews.forEach(function (crew) {
    crew.members.forEach(function (m) {
      m.crew = crew.name;
      m.bounties.sort(function (a, b) { return a.ep - b.ep; });
      m.bounties.forEach(function (b) {
        b.arc = arcFor(b.ep);
        if (b.year == null) b.year = b.ep < DATA.storyYears[1524][0] ? 1522 : 1524;
        if (!b.img) b.img = "images/" + m.id + "_" + fileAmount(b.amount) + ".jpg";
      });
      chars[m.id] = m;
      order.push(m.id);
    });
  });

  // ---------- Formatting ----------
  function berry(n) { return "฿" + Math.round(n).toLocaleString("en-US"); }
  function short(n) {
    if (n >= 1e9) return trim(n / 1e9) + "B";
    if (n >= 1e6) return trim(n / 1e6) + "M";
    if (n >= 1e3) return trim(n / 1e3) + "K";
    return String(n);
  }
  function trim(x) { return String(+x.toFixed(3)); }
  function epLabel(b) { return (b.approx ? "≈ " : "") + "Ep. " + b.ep; }

  // ---------- State ----------
  var state = { selected: ["luffy", "zoro", "law", "kid"], x: "episode", y: "linear",
                shield: { on: false, ep: null } };
  try {
    var saved = JSON.parse(localStorage.getItem("opbounty-shield") || "null");
    if (saved && typeof saved.on === "boolean") state.shield = saved;
  } catch (e) { /* storage unavailable */ }

  // Spoiler shield: the last episode the viewer has seen, or Infinity when off.
  function limit() {
    return state.shield.on && state.shield.ep ? state.shield.ep : Infinity;
  }
  function vis(m) {
    var L = limit();
    return m.bounties.filter(function (b) { return b.ep <= L; });
  }
  var colorOf = {};
  function assignColors() {
    var used = {};
    state.selected.forEach(function (id) { if (colorOf[id]) used[colorOf[id]] = true; });
    state.selected.forEach(function (id) {
      if (!colorOf[id]) {
        var c = SERIES_COLORS.find(function (col) { return !used[col]; }) ||
                SERIES_COLORS[Object.keys(colorOf).length % SERIES_COLORS.length];
        colorOf[id] = c; used[c] = true;
      }
    });
  }

  // ---------- DOM ----------
  var $ = function (id) { return document.getElementById(id); };
  var chartEl = $("chart"), tooltip = $("tooltip"), panel = chartEl.parentElement;
  $("latestEp").textContent = DATA.latestEpisode;

  function buildSelect() {
    var sel = $("charSelect");
    sel.innerHTML = "";
    var ph = new Option("Choose a character…", "");
    ph.disabled = true; ph.selected = true;
    sel.appendChild(ph);
    DATA.crews.forEach(function (crew, ci) {
      var g = document.createElement("optgroup");
      g.label = crew.name;
      var shown = crew.members.filter(function (m) { return vis(m).length > 0; });
      if (!shown.length) return;
      if (shown.length > 1) g.appendChild(new Option("Add all " + shown.length + " from " + crew.name, "crew:" + ci));
      shown.forEach(function (m) {
        var v = vis(m);
        g.appendChild(new Option(m.name + " (" + short(v[v.length - 1].amount) + ")", m.id));
      });
      sel.appendChild(g);
    });
  }
  function bindSelect() {
    var sel = $("charSelect");
    sel.addEventListener("change", function () {
      var v = sel.value;
      if (v.indexOf("crew:") === 0) {
        DATA.crews[+v.slice(5)].members.forEach(function (m) { if (vis(m).length) addChar(m.id, true); });
        render();
      } else if (v) addChar(v);
      sel.value = "";
    });
  }

  function addChar(id, silent) {
    if (state.selected.indexOf(id) === -1) state.selected.push(id);
    if (!silent) render();
  }
  function removeChar(id) {
    state.selected = state.selected.filter(function (s) { return s !== id; });
    delete colorOf[id];
    render();
  }

  function renderChips() {
    var ul = $("chips");
    ul.innerHTML = "";
    state.selected.forEach(function (id) {
      var m = chars[id];
      if (!vis(m).length) return; // not revealed yet under the spoiler shield
      var li = document.createElement("li");
      li.className = "chip";
      li.innerHTML = '<span class="swatch"></span><span></span><button type="button"></button>';
      li.children[0].style.background = colorOf[id];
      li.children[1].textContent = m.name;
      var btn = li.children[2];
      btn.textContent = "×";
      btn.setAttribute("aria-label", "Remove " + m.name);
      btn.addEventListener("click", function () { removeChar(id); });
      ul.appendChild(li);
    });
    $("clearAll").hidden = state.selected.length === 0;
  }

  document.querySelectorAll(".toggle button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.dataset.x ? "x" : "y";
      state[key] = btn.dataset[key];
      btn.parentElement.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-checked", String(b === btn));
      });
      render();
    });
  });
  $("clearAll").addEventListener("click", function () { state.selected = []; colorOf = {}; render(); });

  // ---------- Spoiler shield controls ----------
  var epInput = $("spoilerEp"), shieldBtn = $("spoilerToggle");
  epInput.max = DATA.latestEpisode;
  function syncShieldUI() {
    if (state.shield.ep) epInput.value = state.shield.ep;
    shieldBtn.setAttribute("aria-checked", String(state.shield.on));
    shieldBtn.querySelector(".switch-text").textContent = state.shield.on ? "On" : "Off";
    var st = $("shieldStatus");
    if (state.shield.on && state.shield.ep) {
      st.textContent = "Spoiler shield on: showing bounties up to episode " + state.shield.ep + ".";
      st.className = "shield-status on";
    } else if (state.shield.on) {
      st.textContent = "Enter the episode you're on to hide later bounties.";
      st.className = "shield-status";
    } else {
      st.textContent = "";
      st.className = "shield-status";
    }
  }
  function applyShield() {
    try { localStorage.setItem("opbounty-shield", JSON.stringify(state.shield)); } catch (e) {}
    syncShieldUI();
    buildSelect();
    render();
  }
  epInput.addEventListener("input", function () {
    var n = parseInt(epInput.value, 10);
    var ok = n >= 1 && n <= DATA.latestEpisode;
    epInput.setAttribute("aria-invalid", String(epInput.value !== "" && !ok));
    var next = ok ? n : null;
    if (next !== state.shield.ep) { state.shield.ep = next; applyShield(); }
  });
  shieldBtn.addEventListener("click", function () {
    state.shield.on = !state.shield.on;
    applyShield();
    if (state.shield.on && !state.shield.ep) epInput.focus();
  });

  // ---------- Scales ----------
  function makeXScale(left, width, points) {
    if (state.x === "episode") {
      var max = DATA.latestEpisode;
      var fn = function (b) { return left + (b.ep / max) * width; };
      var ticks = [];
      for (var t = 0; t <= max; t += 100) ticks.push({ x: left + (t / max) * width, label: String(t) });
      var bands = arcs.map(function (a) {
        return { x0: left + ((a.start - 1) / max) * width, x1: left + (a.end / max) * width, color: a.color, name: a.name, arc: a };
      });
      return { fn: fn, ticks: ticks, bands: bands, breaks: [], end: left + width, title: "Anime episode the bounty was revealed" };
    }

    // Year mode: each year present gets its own segment; main story years are wider.
    var yearSet = {};
    points.forEach(function (b) { yearSet[b.year] = true; });
    Object.keys(DATA.storyYears).forEach(function (y) {
      if (DATA.storyYears[y][0] <= limit()) yearSet[y] = true; // don't reveal later story years
    });
    var years = Object.keys(yearSet).map(Number).sort(function (a, b) { return a - b; });
    var GAP = 0.45;
    var units = 0, layout = [];
    years.forEach(function (y, i) {
      if (i > 0) units += GAP;
      var w = DATA.storyYears[y] ? 6 : 1;
      layout.push({ year: y, u0: units, u1: units + w });
      units += w;
    });
    var px = width / units;
    var seg = {};
    var ticks = [], bands = [], breaks = [];
    layout.forEach(function (s, i) {
      s.x0 = left + s.u0 * px; s.x1 = left + s.u1 * px; seg[s.year] = s;
      var showSkip = limit() >= DATA.storyYears[1524][0]; // the timeskip itself is a spoiler
      var sub = DATA.storyYears[s.year] && showSkip ? (s.year === 1522 ? "before timeskip" : "after timeskip") : "";
      ticks.push({ x: (s.x0 + s.x1) / 2, label: String(s.year), sub: sub });
      if (i > 0) breaks.push((layout[i - 1].x1 + s.x0) / 2);
      var range = DATA.storyYears[s.year];
      if (range) {
        arcs.forEach(function (a) {
          if (a.end < range[0] || a.start > range[1]) return;
          var f0 = (Math.max(a.start, range[0]) - range[0]) / (range[1] - range[0] + 1);
          var f1 = (Math.min(a.end, range[1]) - range[0] + 1) / (range[1] - range[0] + 1);
          bands.push({ x0: s.x0 + f0 * (s.x1 - s.x0), x1: s.x0 + f1 * (s.x1 - s.x0), color: a.color, name: a.name, arc: a });
        });
      } else {
        bands.push({ x0: s.x0, x1: s.x1, color: FLASHBACK_COLOR, name: "Before the story (" + s.year + ")" });
      }
    });
    var fnY = function (b) {
      var s = seg[b.year], range = DATA.storyYears[b.year];
      if (!range) return (s.x0 + s.x1) / 2;
      var f = (b.ep - range[0]) / (range[1] - range[0] + 1);
      f = Math.min(0.97, Math.max(0.03, f));
      return s.x0 + f * (s.x1 - s.x0);
    };
    return { fn: fnY, ticks: ticks, bands: bands, breaks: breaks, end: left + width, title: "Year issued (Sea Circle calendar)" };
  }

  function makeYScale(top, height, points) {
    var amounts = points.map(function (b) { return b.amount; });
    var maxA = Math.max.apply(null, amounts.concat([1]));
    if (state.y === "log") {
      var minA = Math.min.apply(null, amounts.concat([maxA]));
      var lo = Math.floor(Math.log10(Math.max(1, minA)));
      var hi = Math.ceil(Math.log10(maxA * 1.05));
      if (hi === lo) hi = lo + 1;
      var fn = function (v) { return top + height - ((Math.log10(Math.max(v, 1)) - lo) / (hi - lo)) * height; };
      var ticks = [];
      var step = hi - lo > 8 ? 2 : 1;
      for (var p = lo; p <= hi; p += step) ticks.push(Math.pow(10, p));
      return { fn: fn, ticks: ticks };
    }
    var nice = niceStep(maxA * 1.08 / 5);
    var top2 = Math.ceil(maxA * 1.08 / nice) * nice;
    var lin = function (v) { return top + height - (v / top2) * height; };
    var t2 = [];
    for (var v = 0; v <= top2 + 1e-6; v += nice) t2.push(v);
    return { fn: lin, ticks: t2 };
  }
  function niceStep(raw) {
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var n = raw / mag;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  }

  // ---------- Render ----------
  function el(name, attrs, parent) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function render() {
    assignColors();
    renderChips();
    hideTip();

    var W = chartEl.clientWidth, H = chartEl.clientHeight;
    var narrow = W < 560;
    var M = { top: 18, right: narrow ? 14 : 24, bottom: 78, left: narrow ? 52 : 70 };
    var w = Math.max(100, W - M.left - M.right), h = Math.max(100, H - M.top - M.bottom);

    var allPoints = [];
    state.selected.forEach(function (id) { allPoints = allPoints.concat(vis(chars[id])); });
    $("empty").hidden = allPoints.length > 0;

    var xs = makeXScale(M.left, w, allPoints);
    var ys = makeYScale(M.top, h, allPoints);

    var L = limit(), cutX = null;
    if (L !== Infinity && L < DATA.latestEpisode) {
      cutX = state.x === "episode" ? xs.fn({ ep: L + 0.5 })
        : xs.fn({ ep: L + 0.5, year: L < DATA.storyYears[1524][0] ? 1522 : 1524 });
      if (state.x === "year" && L < DATA.storyYears[1524][0]) {
        // Everything from the end of 1522 onward is hidden, including the 1524 segment.
        cutX = Math.min(cutX, xs.fn({ ep: DATA.storyYears[1522][1], year: 1522 }));
      }
      var kept = [];
      xs.bands.forEach(function (b) {
        if (b.x1 <= cutX) kept.push(b);
        else if (b.x0 < cutX) kept.push(Object.assign({}, b, { x1: cutX }));
      });
      kept.push({ x0: cutX, x1: xs.end, color: FLASHBACK_COLOR, name: "Hidden by spoiler shield" });
      xs.bands = kept;
      xs.end = cutX;
    }

    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "Bounty chart. Each marker is a bounty update; activate a marker to open its poster." });

    // Faint arc backgrounds in the plot area
    var bg = el("g", { class: "arc-bg" }, svg);
    xs.bands.forEach(function (b) {
      el("rect", { x: b.x0, y: M.top, width: Math.max(0, b.x1 - b.x0), height: h, fill: b.color, opacity: 0.07 }, bg);
    });

    // Grid + y axis
    var grid = el("g", { class: "grid" }, svg);
    var axis = el("g", { class: "axis" }, svg);
    ys.ticks.forEach(function (t) {
      var y = ys.fn(t);
      el("line", { x1: M.left, x2: M.left + w, y1: y, y2: y }, grid);
      var tx = el("text", { x: M.left - 8, y: y + 4, "text-anchor": "end" }, axis);
      tx.textContent = t === 0 ? "0" : short(t);
    });
    var yt = el("text", { class: "axis-title", transform: "translate(14," + (M.top + h / 2) + ") rotate(-90)", "text-anchor": "middle" }, svg);
    yt.textContent = "Bounty (berries)";

    el("line", { class: "baseline", x1: M.left, x2: M.left + w, y1: M.top + h, y2: M.top + h }, svg);

    // Arc strip under the x axis (the colored axis)
    var strip = el("g", { class: "arc-band" }, svg);
    var stripY = M.top + h + 6;
    xs.bands.forEach(function (b) {
      var r = el("rect", { x: b.x0, y: stripY, width: Math.max(0.5, b.x1 - b.x0), height: 12, fill: b.color }, strip);
      var tt = el("title", {}, r);
      tt.textContent = b.name + (b.arc ? " (ep. " + b.arc.start + "–" + b.arc.end + ")" : "");
    });
    xs.breaks.forEach(function (bx) {
      el("path", { class: "break", d: "M" + (bx - 5) + "," + (stripY + 16) + " l4,-20 M" + (bx + 1) + "," + (stripY + 16) + " l4,-20", fill: "none" }, svg);
    });

    // X ticks
    var tickEvery = narrow && state.x === "episode" ? 2 : 1;
    xs.ticks.forEach(function (t, i) {
      if (i % tickEvery) return;
      var tx = el("text", { x: t.x, y: stripY + 30, "text-anchor": "middle" }, axis);
      tx.textContent = t.label;
      if (t.sub && !narrow) {
        var s = el("text", { x: t.x, y: stripY + 45, "text-anchor": "middle" }, axis);
        s.textContent = t.sub;
      }
    });
    var xt = el("text", { class: "axis-title", x: M.left + w / 2, y: H - 6, "text-anchor": "middle" }, svg);
    xt.textContent = xs.title;

    // Series
    var placed = [];
    var linesG = el("g", {}, svg), markersG = el("g", {}, svg);
    state.selected.forEach(function (id) {
      var m = chars[id], col = colorOf[id];
      var pts = vis(m).map(function (b, i) { return { b: b, i: i, x: xs.fn(b), y: ys.fn(b.amount) }; })
                          .sort(function (a, c) { return a.x - c.x; });
      pts.forEach(function (p) {
        var guard = 0;
        while (guard++ < 6 && placed.some(function (q) { return Math.abs(q.x - p.x) < 7 && Math.abs(q.y - p.y) < 7; })) p.x += 9;
        placed.push(p);
      });
      if (pts.length) {
        var d = "M" + pts[0].x + "," + pts[0].y;
        for (var i = 1; i < pts.length; i++) d += " H" + pts[i].x + " V" + pts[i].y;
        el("path", { class: "series-line", d: d, stroke: col }, linesG);
        var last = pts[pts.length - 1];
        if (xs.end - last.x > 4) el("path", { class: "series-tail", d: "M" + last.x + "," + last.y + " H" + xs.end, stroke: col }, linesG);
      }
      pts.forEach(function (p) {
        var g = el("g", { class: "marker", tabindex: "0", role: "button",
          "aria-label": m.name + ", " + berry(p.b.amount) + ", " + epLabel(p.b) + ", " + p.b.arc.name + " arc" }, markersG);
        el("circle", { cx: p.x, cy: p.y, r: 7, fill: p.b.arc.color, stroke: col }, g);
        g.addEventListener("mouseenter", function () { showTip(g, m, p.b); });
        g.addEventListener("focus", function () { showTip(g, m, p.b); });
        g.addEventListener("mouseleave", hideTip);
        g.addEventListener("blur", hideTip);
        g.addEventListener("click", function () { openPoster(id, p.i); });
        g.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPoster(id, p.i); }
        });
      });
    });

    if (cutX !== null) {
      var hz = el("g", { class: "hidden-zone" }, svg);
      var right = M.left + w;
      el("rect", { class: "veil", x: cutX, y: M.top, width: Math.max(0, right - cutX), height: h }, hz);
      el("line", { class: "cutline", x1: cutX, x2: cutX, y1: M.top, y2: M.top + h + 18 }, hz);
      if (right - cutX > 90) {
        var t1 = el("text", { x: (cutX + right) / 2, y: M.top + h / 2, "text-anchor": "middle" }, hz);
        t1.textContent = "Hidden after ep. " + L;
      }
    }

    chartEl.innerHTML = "";
    chartEl.appendChild(svg);
    renderArcLegend(allPoints);
  }

  function renderArcLegend(points) {
    var ul = $("arcLegend");
    ul.innerHTML = "";
    var seen = {};
    points.forEach(function (b) { seen[b.arc.name] = true; });
    var list = arcs.filter(function (a) { return seen[a.name]; });
    if (!list.length) { ul.innerHTML = "<li>None yet.</li>"; return; }
    list.forEach(function (a) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="sw"></span><span></span><span class="eps"></span>';
      li.children[0].style.background = a.color;
      li.children[1].textContent = a.name;
      li.children[2].textContent = "ep. " + a.start + "–" + a.end;
      ul.appendChild(li);
    });
  }

  // ---------- Tooltip ----------
  function showTip(node, m, b) {
    var r = node.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    tooltip.innerHTML = "<strong></strong><span></span>";
    tooltip.firstChild.textContent = m.name;
    tooltip.lastChild.textContent = berry(b.amount) + " · " + epLabel(b) + " · " + b.arc.name;
    var x = r.left + r.width / 2 - pr.left;
    x = Math.min(pr.width - 120, Math.max(120, x));
    tooltip.style.left = x + "px";
    tooltip.style.top = (r.top - pr.top) + "px";
    tooltip.hidden = false;
  }
  function hideTip() { tooltip.hidden = true; }

  // ---------- Poster dialog ----------
  var dialog = $("posterDialog");
  var current = null;
  function openPoster(id, idx) {
    var m = chars[id], list = vis(m), b = list[idx];
    if (!b) return;
    current = { id: id, idx: idx };
    var img = $("posterImg"), missing = $("posterMissing");
    img.hidden = true; missing.hidden = true;
    img.onload = function () { missing.hidden = true; img.hidden = false; };
    img.onerror = function () { img.hidden = true; missing.hidden = false; };
    $("posterPath").textContent = b.img;
    img.alt = "Bounty image of " + m.name;
    img.src = b.img;

    $("posterTerms").textContent = b.alive ? "Only alive" : "Dead or alive";
    $("posterName").textContent = m.name;
    $("posterAmount").textContent = berry(b.amount);
    $("metaCrew").textContent = m.crew;
    $("metaArc").textContent = b.arc.name;
    $("metaEp").textContent = (b.approx ? "≈ " : "") + b.ep;
    $("metaYear").textContent = b.year;
    var note = $("metaNote");
    note.hidden = !b.note;
    note.textContent = b.note || "";
    $("wikiLink").href = WIKI_BASE + m.wiki;
    $("prevBounty").disabled = idx === 0;
    $("nextBounty").disabled = idx === list.length - 1;
    if (!dialog.open) dialog.showModal();
  }
  $("closePoster").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  $("prevBounty").addEventListener("click", function () { if (current) openPoster(current.id, current.idx - 1); });
  $("nextBounty").addEventListener("click", function () { if (current) openPoster(current.id, current.idx + 1); });

  // ---------- Boot ----------
  syncShieldUI();
  buildSelect();
  bindSelect();
  render();
  var raf;
  new ResizeObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }).observe(chartEl);

  // Exposed for integration: window.OPBounty.add("sanji")
  window.OPBounty = { add: addChar, remove: removeChar, chars: chars, render: render };
})();
