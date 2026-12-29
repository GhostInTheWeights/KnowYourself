// Place search: every Indian taluk and major cities abroad. The lists in places/ load only when the box is used.
(function (root) {
  "use strict";
  var all = [], loading = null, picked = null, regionName = null;
  try { regionName = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  function country(cc) { try { return regionName ? regionName.of(cc) : cc; } catch (e) { return cc; } }
  function plain(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ø/g, "o").replace(/ł/g, "l").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim(); }
  // Rough sound of a name, so Sullia / Sulya or Thirthahalli / Tirthahalli still match.
  function sound(s) { return s.replace(/ /g, "").replace(/oo/g, "u").replace(/ee/g, "i").replace(/w/g, "v").replace(/y/g, "i").replace(/([bcdgjkpt])h/g, "$1").replace(/z/g, "s").replace(/(.)\1+/g, "$1"); }

  function add(meta, text) {
    text.split("\n").forEach(function (line) {
      var f = line.split("|"), p = { lat: +f[3], lon: +f[4], pop: +f[5], alias: f[6] ? f[6].split(",") : [] }, rest;
      p.name = f[0];
      if (meta.cc === "IN") { p.tz = "Asia/Kolkata"; rest = [meta.districts[+f[1]], meta.states[+f[2]]]; }
      else { p.tz = meta.zones[+f[7]]; rest = [meta.regions[+f[1]], country(meta.countries[+f[2]])]; }
      rest = rest.filter(function (x, i, a) { return x && x !== p.name && a.indexOf(x) === i; });
      if (meta.cc === "IN") rest.push("India");
      p.rest = rest.join(", "); p.label = p.rest ? p.name + ", " + p.rest : p.name;
      p.india = meta.cc === "IN";
      p.key = plain(p.name); p.full = " " + plain(p.label); p.snd = sound(p.key);
      all.push(p);
    });
  }
  function script(src) {
    return new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src;
      s.onload = ok; s.onerror = function () { s.remove(); bad(new Error(src)); };
      document.head.appendChild(s);
    });
  }
  function load() {
    if (!loading) {
      all = [];
      loading = Promise.all([script("places/india.js"), script("places/world.js")]).catch(function (e) { loading = null; throw e; });
    }
    return loading;
  }

  function search(text, limit) {
    var parts = text.split(","), q = plain(parts[0]), more = plain(parts.slice(1).join(" ")).split(" ").filter(Boolean), words = plain(text).split(" "), qs = sound(q), hits = [];
    if (!q) return [];
    all.forEach(function (p) {
      var r = -1;
      if (p.key === q) r = 0;
      else if (p.alias.indexOf(q) >= 0) r = 1;
      else if (p.key.indexOf(q) === 0) r = 2;
      else if (q.length > 2 && p.alias.some(function (a) { return a.indexOf(q) === 0; })) r = 4;
      else if (q.length > 3 && p.snd === qs) r = 3;
      else if (q.length > 3 && p.snd.indexOf(qs) === 0) r = 5;
      else if ((" " + p.key).indexOf(" " + q) > 0) r = 5;
      else if (words.length > 1 && p.full.indexOf(" " + words[0]) === 0 && words.every(function (w) { return p.full.indexOf(" " + w) >= 0; })) r = 2;
      if (r < 0 || !more.every(function (w) { return p.full.indexOf(" " + w) >= 0; })) return;
      if (r === 4 && p.india && p.pop >= 50) r = 2; // "bang" should reach Bengaluru
      // Bigger places first; Indian places get a small lift because most users are in India.
      hits.push({ p: p, s: r * 20 - p.pop * 1.6 - (p.india ? (r < 2 ? 40 : 25) : 0) });
    });
    hits.sort(function (a, b) { return a.s - b.s || (a.p.label < b.p.label ? -1 : 1); });
    return hits.slice(0, limit || 12).map(function (h) { return h.p; });
  }
  // The place meant by the typed text, or null when it could be more than one.
  function resolve(text) {
    if (picked && picked.label === text.trim()) return picked;
    var q = plain(text); if (!q) return null;
    var same = all.filter(function (p) { return p.full === " " + q; });
    if (!same.length) same = all.filter(function (p) { return p.key === q || p.alias.indexOf(q) >= 0; });
    if (same.length > 1) { same.sort(function (a, b) { return b.pop - a.pop; }); if (same[0].pop < 50 || same[0].pop - same[1].pop < 5) return null; }
    return same[0] || null;
  }

  function attach(input, list, status) {
    var items = [], at = -1, turn = 0;
    function close() { list.hidden = true; at = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }
    function mark(i) {
      at = i;
      Array.prototype.forEach.call(list.children, function (li, n) { li.setAttribute("aria-selected", n === i); if (n === i) li.scrollIntoView({ block: "nearest" }); });
      if (i >= 0) input.setAttribute("aria-activedescendant", "place-" + i); else input.removeAttribute("aria-activedescendant");
    }
    function choose(i) { picked = items[i]; input.value = picked.label; status.textContent = ""; close(); }
    function show() {
      var text = input.value, mine = ++turn;
      if (plain(text).length < 2) { status.textContent = ""; close(); return Promise.resolve(); }
      if (!all.length) status.textContent = "Loading places…";
      return load().then(function () {
        if (mine !== turn) return;
        items = search(text); list.textContent = "";
        status.textContent = items.length ? "" : "No match. Try another spelling or the nearest town, or tick the box below.";
        items.forEach(function (p, i) {
          var li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
          li.id = "place-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
          b.textContent = p.name; s.textContent = p.rest; li.appendChild(b); li.appendChild(s); list.appendChild(li);
        });
        at = -1; list.hidden = !items.length; input.setAttribute("aria-expanded", String(!!items.length));
      }, function () { if (mine === turn) status.textContent = "The place list did not load. Check your internet and type again."; });
    }
    input.addEventListener("focus", function () { load().catch(function () {}); });
    input.addEventListener("input", function () { picked = null; show(); });
    input.addEventListener("blur", function () { turn++; close(); if (/^Loading/.test(status.textContent)) status.textContent = ""; });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") return close();
      if (list.hidden) { if (e.key === "ArrowDown") { e.preventDefault(); show(); } return; }
      if (e.key === "ArrowDown") { e.preventDefault(); mark((at + 1) % items.length); }
      else if (e.key === "ArrowUp") { e.preventDefault(); mark(at <= 0 ? items.length - 1 : at - 1); }
      else if (e.key === "Enter") { e.preventDefault(); choose(at < 0 ? 0 : at); }
    });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); }); // keep focus, so the tap is not lost
    list.addEventListener("click", function (e) { var li = e.target.closest("li"); if (li) choose(+li.id.slice(6)); });
    return { show: show };
  }
  root.Places = { add: add, load: load, search: search, resolve: resolve, attach: attach,
    pick: function (p) { picked = p; }, count: function () { return all.length; } };
})(window);
