/* Radomsko w telefonie – logika portalu.
   Treści (aplikacje, filmy, grafiki, nowości, porady) są w pliku dane-portalu.js. */
(function () {
  "use strict";
  var P = window.PORTAL || {};
  var Z = P.zrodla || {};
  var $ = function (id) { return document.getElementById(id); };
  var DNI = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
  var DNI_K = ["nd", "pon", "wt", "śr", "czw", "pt", "sob"];
  var MIES = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  var MIES_K = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
  var APP_NAZWY = { lastminute: "Last Minute", smieci: "Wywóz", wydarzenia: "Wydarzenia", talerzyk: "Talerzyk", rozklad: "Rozkład", czynne: "Czynne teraz", awaria: "Awaria", spacer: "Spacer", prad: "Prąd i woda", fachowcy: "Fachowcy", zguby: "Zguby", kilowatek: "Kilowatek", terminy: "Terminy", salony: "Salony", wszystkie: "Portal", kocieoko: "Kocie oko" };
  var APP_IKONY = { lastminute: "ikona-lm.png", smieci: "ikona-smieci.png", wydarzenia: "ikona-wydarzenia.png", talerzyk: "ikona-talerzyk.png", salony: "ikona-lm.png", wszystkie: "ikona-192.png" };
  (P.aplikacje || []).forEach(function (a) { if (!APP_NAZWY[a.id]) APP_NAZWY[a.id] = a.nazwa; if (!APP_IKONY[a.id]) APP_IKONY[a.id] = a.ikona; });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dt(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diff(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function addDays(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return iso(d); }
  var TESTDZIS = new URLSearchParams(location.search).get("dzis");
  var TODAY = TESTDZIS && /^\d{4}-\d{2}-\d{2}$/.test(TESTDZIS) ? TESTDZIS : iso(new Date());
  function nowHM() { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function shortDate(s) { var d = dt(s); return DNI_K[d.getDay()] + ", " + d.getDate() + " " + MIES_K[d.getMonth()]; }
  function whenWord(s) {
    var n = diff(TODAY, s);
    if (n === 0) return "Dziś"; if (n === 1) return "Jutro"; if (n === 2) return "Pojutrze";
    if (n > 0 && n < 7) return DNI[dt(s).getDay()].replace(/^./, function (c) { return c.toUpperCase(); });
    return shortDate(s);
  }
  function src(f) { return f || ""; }

  function getJSON(url, timeout, headers) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, timeout || 8000) : null;
    return fetch(url, { cache: "no-cache", signal: ctl ? ctl.signal : undefined, headers: headers || {} }).then(function (r) {
      if (t) clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  function getWithFallback(url, zapas) {
    return getJSON(url).catch(function () { if (!zapas) throw new Error("brak"); return getJSON(zapas); });
  }
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2200);
  }
  function copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast("Skopiowano link"); }, function () { prompt("Skopiuj link:", text); });
    else prompt("Skopiuj link:", text);
  }
  function share(title, text, url) {
    if (navigator.share) navigator.share({ title: title, text: text, url: url }).catch(function () { });
    else copy(url);
  }

  /* ================= NAGŁÓWEK ================= */
  function hero() {
    $("heroApps").innerHTML = (P.aplikacje || []).filter(function (a) { return a.status !== "wkrotce"; }).map(function (a) {
      return '<a href="' + esc(!a.adres || a.wkrotce || a.status === "wkrotce" ? "#app-" + a.id : a.adres) + '"><img src="' + esc(a.ikona) + '" alt="" width="76" height="76">' + esc(a.nazwa) + "</a>";
    }).join("");
    var d = dt(TODAY);
    $("dzisData").textContent = DNI[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + ", " + d.getDate() + " " + MIES[d.getMonth()] + " " + d.getFullYear();
  }

  /* ================= WYWÓZ ŚMIECI ================= */
  var FR = {
    zmieszane: { n: "Zmieszane", ic: "🗑️", c: "#374151" },
    segregowane: { n: "Szkło, papier, plastik", ic: "♻️", c: "#2563eb" },
    bio: { n: "Bio i zielone", ic: "🍂", c: "#92400e" },
    popiol: { n: "Popiół", ic: "🔥", c: "#78716c" },
    gabaryty: { n: "Gabaryty i elektrośmieci", ic: "🛋️", c: "#b45309" }
  };
  var SM = null;
  function smAdr() { try { return JSON.parse(ls("portal_smieci") || "null"); } catch (e) { return null; } }
  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l")
      .replace(/^(ulica|ul\.?)\s+/, "").replace(/^ul\./, "").replace(/[.,\-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function numVal(s) { var m = String(s).match(/\d+/); return m ? +m[0] : NaN; }
  function numMatch(list, nr) {
    if (!nr) return false;
    var N = nr.toUpperCase().replace(/\s+/g, "");
    for (var i = 0; i < list.length; i++) {
      var x = String(list[i]).toUpperCase().replace(/\s+/g, "");
      if (x === "*" || x === N) return true;
      var r = x.match(/^(\d+)[A-Z]?[-–](\d+)[A-Z]?$/);
      if (r) { var v = numVal(N); if (v >= +r[1] && v <= +r[2]) return true; }
    }
    return false;
  }
  function needsNumber(e) {
    if (e.w && e.w.indexOf("*") < 0) return true;
    for (var f in e.f) if (e.f[f].some(function (v) { return v[1].length; })) return true;
    return false;
  }
  function scheduleFor(e, nr) {
    var out = {};
    Object.keys(e.f).forEach(function (f) {
      var vars = e.f[f], pick = vars.filter(function (v) { return v[1].length && numMatch(v[1], nr); });
      if (!pick.length) pick = vars.filter(function (v) { return !v[1].length; });
      var set = {};
      pick.forEach(function (v) { (SM.groups[v[0]] || []).forEach(function (x) { set[x] = 1; }); });
      out[f] = Object.keys(set).sort();
    });
    return out;
  }
  function smPlaces(gm) { return SM.places.filter(function (p) { return p.gm === gm; }); }
  function smFind(gm, name) { var k = norm(name), l = smPlaces(gm); for (var i = 0; i < l.length; i++) if (norm(l[i].n) === k) return l[i]; return null; }
  /* „Andersa 5” -> ulica i numer; „anders” -> podpowiedzi */
  function smSplit(gm, txt) {
    var t = String(txt || "").trim();
    if (smFind(gm, t)) return { ul: t, nr: "" };
    var m = t.match(/^(.*[^\s,])[\s,]+(?:nr\.?\s*)?(\d+\s*[a-zA-Z]?(?:\s*\/\s*\d+[a-zA-Z]?)?)$/);
    return m ? { ul: m[1], nr: m[2].replace(/\s+/g, "") } : { ul: t, nr: "" };
  }
  function smSuggest(gm, txt) {
    var q = norm(txt), a = [], b = [];
    if (!q) return [];
    smPlaces(gm).forEach(function (p) {
      var k = norm(p.n);
      if (k.indexOf(q) === 0) a.push(p);
      else if (k.indexOf(" " + q) >= 0) b.push(p);
    });
    return a.concat(b);
  }
  function smGmina(id) { return SM.gminy.filter(function (g) { return g.id === id; })[0]; }

  function smForm(a) {
    a = a || {};
    var gm = a.gm || "radomsko", G = smGmina(gm) || SM.gminy[0];
    var opts = SM.gminy.map(function (g) { return '<option value="' + esc(g.id) + '"' + (g.id === G.id ? " selected" : "") + ">" + esc(g.n) + "</option>"; }).join("");
    var lab = G.typ === "ulica" ? "Ulica" : "Miejscowość";
    $("smBody").innerHTML =
      '<p class="mut small" style="margin:0 0 8px">Wybierz adres raz – portal go zapamięta w Twoim telefonie.</p>' +
      '<div class="form"><label for="smGm">Gmina</label><select id="smGm">' + opts + "</select>" +
      '<label for="smUl">' + lab + '</label><input id="smUl" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Zacznij pisać…" value="' + esc(a.ul || "") + '"><div class="sug" id="smSug" hidden></div>' +
      '<div id="smNrBox" hidden><label for="smNr">Numer domu</label><input id="smNr" inputmode="text" placeholder="np. 12" value="' + esc(a.nr || "") + '"></div>' +
      '<button class="btn" type="button" id="smOk" style="background:var(--sm)">Pokaż moje wywozy</button>' +
      '<p class="mut small" id="smErr" style="margin:0"></p></div>';
    var ul = $("smUl"), sug = $("smSug"), err = $("smErr");
    function place() { return smFind($("smGm").value, smSplit($("smGm").value, ul.value).ul); }
    function chkNr() {
      var p = place(); $("smNrBox").hidden = !(p && needsNumber(p));
      if (p) { var x = smSplit($("smGm").value, ul.value); if (x.nr) $("smNr").value = x.nr; }
    }
    function pick(n) { ul.value = n; sug.hidden = true; err.textContent = ""; chkNr(); if (!$("smNrBox").hidden && !$("smNr").value) $("smNr").focus(); }
    function show() {
      var g = $("smGm").value, l = place() ? [] : smSuggest(g, smSplit(g, ul.value).ul).slice(0, 7);
      sug.innerHTML = l.map(function (p) { return '<button type="button" data-n="' + esc(p.n) + '">' + esc(p.n) + "</button>"; }).join("");
      sug.hidden = !l.length;
    }
    sug.onclick = function (ev) {
      var b = ev.target.closest("[data-n]"); if (!b) return;
      var x = smSplit($("smGm").value, ul.value); if (x.nr) $("smNr").value = x.nr;
      pick(b.getAttribute("data-n"));
    };
    $("smGm").onchange = function () { smForm({ gm: this.value }); };
    ul.oninput = function () { err.textContent = ""; chkNr(); show(); };
    ul.onkeydown = function (ev) { if (ev.key === "Enter") $("smOk").click(); };
    chkNr();
    $("smOk").onclick = function () {
      var g = $("smGm").value, x = smSplit(g, ul.value), p = smFind(g, x.ul);
      if (!x.ul) { err.textContent = "Wpisz nazwę: " + lab.toLowerCase() + "."; ul.focus(); return; }
      if (!p) { var l = smSuggest(g, x.ul); if (l.length === 1) { p = l[0]; if (x.nr) $("smNr").value = x.nr; pick(p.n); } }
      if (!p) {
        show();
        err.textContent = sug.hidden ? "Nie ma takiej nazwy w harmonogramie: " + (smGmina(g) || {}).n + ". Sprawdź pisownię i wybraną gminę." : "Wybierz z listy pod polem.";
        return;
      }
      var nr = needsNumber(p) ? ($("smNr").value.trim() || x.nr) : "";
      if (needsNumber(p) && !nr) { chkNr(); err.textContent = "Na tej ulicy terminy zależą od numeru domu. Wpisz numer."; $("smNr").focus(); return; }
      ls("portal_smieci", JSON.stringify({ gm: g, ul: p.n, nr: nr }));
      smRender();
    };
  }
  /* Dlaczego nie ma terminów – zamiast samego „Brak” */
  function smBrak(p, G, sch) {
    var tel = G && G.tel ? ' Zadzwoń: <a href="tel:' + esc(String(G.tel).replace(/[^\d+]/g, "")) + '"><b>' + esc(G.tel) + "</b></a>" + (G.firma ? " (" + esc(G.firma) + ")" : "") + "." : "";
    if (p.w && p.w.indexOf("*") >= 0) return "<b>Ta ulica ma osobny harmonogram (wąski wjazd).</b> Nie mamy jego terminów." + tel;
    if (!Object.keys(p.f).some(function (f) { return (sch[f] || []).length; })) return "<b>Dla tego numeru nie ma terminów w harmonogramie.</b> Sprawdź numer domu." + tel;
    return "<b>Ogłoszone terminy się skończyły.</b> Nowe dodamy, gdy tylko gmina je opublikuje." + tel;
  }
  function smRender() {
    var a = smAdr();
    if (!a) return smForm();
    var p = smFind(a.gm, a.ul);
    if (!p) { ls("portal_smieci", null); return smForm(); }
    var G = smGmina(a.gm), sch = scheduleFor(p, a.nr), rows = [];
    Object.keys(sch).forEach(function (f) {
      var nx = sch[f].filter(function (d) { return d >= TODAY; })[0];
      if (nx) rows.push({ f: f, d: nx });
    });
    rows.sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; });
    var link = "https://smieci.radomskolastminute.pl/?gmina=" + encodeURIComponent(a.gm) + "&ulica=" + encodeURIComponent(a.ul) + (a.nr ? "&nr=" + encodeURIComponent(a.nr) : "");
    var soon = rows.filter(function (r) { return diff(TODAY, r.d) <= 1; });
    var h = '<p style="margin:0 0 6px"><b>' + esc(a.ul) + (a.nr ? " " + esc(a.nr) : "") + "</b> <span class=\"mut small\">· " + esc(G ? G.n : "") + "</span></p>";
    if (soon.length) {
      var jutro = soon.filter(function (r) { return diff(TODAY, r.d) === 1; });
      var dzis = soon.filter(function (r) { return diff(TODAY, r.d) === 0; });
      if (jutro.length) h += '<div class="alert">🔔 Jutro wywóz: ' + jutro.map(function (r) { return FR[r.f] ? FR[r.f].n.toLowerCase() : r.f; }).join(", ") + ". Wystaw dziś wieczorem!</div>";
      if (dzis.length) h += '<div class="alert">🚛 Dziś wywóz: ' + dzis.map(function (r) { return FR[r.f] ? FR[r.f].n.toLowerCase() : r.f; }).join(", ") + (G && G.godz ? " (od " + esc(G.godz) + ")" : "") + ".</div>";
    }
    h += rows.slice(0, 5).map(function (r) {
      var f = FR[r.f] || { n: r.f, ic: "🗑️", c: "#555" }, n = diff(TODAY, r.d);
      return '<div class="row"><span class="ic" style="background:' + f.c + '">' + f.ic + '</span><span class="tx"><b>' + esc(f.n) + "</b><small>" + esc(shortDate(r.d)) + "</small></span>" +
        '<span class="badge' + (n <= 1 ? " hot" : "") + '">' + (n === 0 ? "dziś" : n === 1 ? "jutro" : "za " + n + " dni") + "</span></div>";
    }).join("") || '<div class="alert">' + smBrak(p, G, sch) + "</div>";
    if (rows.length && p.w && numMatch(p.w, a.nr)) h += '<div class="alert">Twój numer jest na liście adresów z wąskim wjazdem. Terminy mogą być inne.</div>';
    h += '<p style="margin:10px 0 0;display:flex;gap:14px;flex-wrap:wrap"><a class="more" style="margin:0" href="' + esc(link) + '">Przypomnienie w kalendarzu →</a> <button class="linkbtn" type="button" id="smZmien">Zmień adres</button></p>';
    $("smBody").innerHTML = h;
    $("smZmien").onclick = function () { smForm(a); };
  }
  function smieci() {
    SM_P = getWithFallback(Z.smieci, Z.smieciZapas).then(function (d) { SM = d; smRender(); }).catch(function () {
      $("smBody").innerHTML = '<p>Nie udało się wczytać harmonogramu.</p><a class="btn" style="background:var(--sm)" href="https://smieci.radomskolastminute.pl/">Otwórz „Kiedy wywóz?”</a>';
    });
  }

  /* ================= WYDARZENIA ================= */
  var CAT = {
    koncert: ["🎵", "#7c3aed"], teatr: ["🎭", "#db2777"], wystawa: ["🖼️", "#0e7490"], kino: ["🎬", "#ea580c"],
    sport: ["🏃", "#2563eb"], dzieci: ["🧸", "#ca8a04"], spotkanie: ["💬", "#16a34a"], warsztaty: ["✂️", "#a16207"], inne: ["✨", "#64748b"]
  };
  var MIASTA = [["radomsko", "Radomsko"], ["piotrkow", "Piotrków"], ["belchatow", "Bełchatów"], ["czestochowa", "Częstochowa"], ["all", "Wszystkie"]];
  var EV = null, miasto = ls("portal_miasto") || "radomsko";
  function isWeekend(s) { var d = dt(s).getDay(); return d === 0 || d === 6 || d === 5; }
  function wydRender() {
    $("wydMiasta").innerHTML = MIASTA.map(function (m) { return '<button type="button" class="chip' + (m[0] === miasto ? " on" : "") + '" data-m="' + m[0] + '">' + m[1] + "</button>"; }).join("");
    if (!EV) return;
    var list = EV.filter(function (e) {
      if (miasto !== "all" && e.city !== miasto) return false;
      var end = e.endDate || e.date; return end && end >= TODAY;
    });
    var dated = list.filter(function (e) { return e.date && e.date >= TODAY; }).sort(function (a, b) { return (a.date + (a.time || "99")).localeCompare(b.date + (b.time || "99")); });
    var ongoing = list.filter(function (e) { return !e.date || e.date < TODAY; });
    var dzis = dated.filter(function (e) { return e.date === TODAY; }).length + ongoing.length;
    // najbliższy weekend (pt–nd)
    var wk = []; for (var i = 0; i < 7; i++) { var s = addDays(TODAY, i); if (isWeekend(s)) wk.push(s); if (wk.length && dt(s).getDay() === 0) break; }
    var weekend = dated.filter(function (e) { return wk.indexOf(e.date) >= 0; }).length;
    var show = dated.slice(0, 5); if (show.length < 5) show = show.concat(ongoing.slice(0, 5 - show.length));
    var h = '<div class="stats"><div><div class="big">' + dzis + '</div><small class="mut">dziś</small></div><div><div class="big">' + weekend + '</div><small class="mut">w weekend</small></div><div><div class="big">' + list.length + '</div><small class="mut">wszystkich</small></div></div>';
    h += show.map(function (e) {
      var c = CAT[e.category] || CAT.inne;
      var when = e.date && e.date >= TODAY ? whenWord(e.date) + (e.time ? " " + e.time : "") : "Trwa do " + shortDate(e.endDate);
      return '<a class="row ev" href="https://wydarzenia.radomskolastminute.pl/#e=' + encodeURIComponent(e.id) + '"><span class="ic" style="background:' + c[1] + '">' + c[0] + '</span><span class="tx"><span class="when">' + esc(when) + "</span><b>" + esc(e.title) + "</b><small>" + esc(e.place || "") + "</small></span></a>";
    }).join("") || '<p class="mut">Brak nadchodzących wydarzeń w tym mieście. Wybierz inne miasto.</p>';
    $("wydBody").innerHTML = h;
  }
  function wydarzenia() {
    $("wydMiasta").onclick = function (ev) { var b = ev.target.closest("[data-m]"); if (!b) return; miasto = b.getAttribute("data-m"); ls("portal_miasto", miasto); wydRender(); };
    wydRender();
    EV_P = getWithFallback(Z.wydarzenia, Z.wydarzeniaZapas).then(function (d) { EV = d.events || []; wydRender(); }).catch(function () {
      $("wydBody").innerHTML = '<p>Nie udało się wczytać wydarzeń.</p>';
    });
  }

  /* ================= WOLNE TERMINY (Last Minute) ================= */
  var BR = { fryzjer: "✂️", uroda: "💅", masaz: "💆", stomatolog: "🦷" };
  var LM_DANE = null, LM_P = null, SM_P = null, EV_P = null;
  function lastMinute() {
    if (!Z.supabaseUrl || !Z.supabaseKey) return lmFallback();
    var H = { apikey: Z.supabaseKey };
    var base = Z.supabaseUrl.replace(/\/$/, "") + "/rest/v1/";
    LM_P = Promise.all([
      getJSON(base + "salons?select=*&approved=eq.true", 9000, H),
      getJSON(base + "slots?select=*&date=gte." + TODAY + "&order=date.asc,time.asc&limit=500", 9000, H)
    ]).then(function (r) {
      var sal = {}; r[0].forEach(function (s) { if (!s.hidden) sal[s.id] = s; });
      var now = nowHM();
      var sl = r[1].filter(function (x) {
        if (!sal[x.salon_id] || x.taken) return false;
        if (x.date === TODAY && x.time && String(x.time).slice(0, 5) < now) return false;
        return true;
      });
      LM_DANE = { s: sal, l: sl };
      var dzis = sl.filter(function (x) { return x.date === TODAY; }).length;
      var jutro = sl.filter(function (x) { return x.date === addDays(TODAY, 1); }).length;
      /* liczby pokazujemy tylko, gdy są większe od zera */
      var licz = [[dzis, "dziś"], [jutro, "jutro"], [sl.length, "w 14 dni"]].filter(function (x) { return x[0] > 0; });
      var h = licz.length ? '<div class="stats">' + licz.map(function (x) { return '<div><div class="big">' + x[0] + '</div><small class="mut">' + x[1] + "</small></div>"; }).join("") + "</div>" : "";
      if (!sl.length) h += '<p>Tu pojawiają się wolne okienka w salonach. Włącz powiadomienia w aplikacji, a dowiesz się pierwszy.</p>';
      h += sl.slice(0, 3).map(function (x) {
        var s = sal[x.salon_id], cat = String(s.category || "").split(",")[0];
        var href = "https://radomskolastminute.pl/" + (s.slug ? "#s/" + encodeURIComponent(s.slug) : (cat ? "#" + cat : ""));
        var price = x.price ? " · " + esc(x.price) + (String(x.price).match(/zł/) ? "" : " zł") : "";
        return '<a class="row ev" href="' + href + '"><span class="ic" style="background:var(--p2)">' + (BR[cat] || "✨") + '</span><span class="tx"><span class="when">' + esc(whenWord(x.date)) + (x.time ? " " + esc(String(x.time).slice(0, 5)) : "") + "</span><b>" + esc(x.service || "Wolny termin") + "</b><small>" + esc(s.name || "") + price + "</small></span></a>";
      }).join("");
      h += '<a class="more" href="https://radomskolastminute.pl/">Wszystkie wolne terminy →</a>';
      $("lmBody").innerHTML = h;
    }).catch(lmFallback);
  }
  function lmFallback() {
    $("lmBody").innerHTML = '<p style="margin:0 0 4px">Odwołana wizyta = wolny termin dla Ciebie. Salony z Radomska wpisują wolne okienka na 14 dni.</p><a class="more" href="https://radomskolastminute.pl/">Zobacz wolne terminy →</a>';
  }

  /* ================= PORADA DNIA ================= */
  function porada() {
    var L = P.porady || []; if (!L.length) return;
    var d = dt(TODAY), start = new Date(d.getFullYear(), 0, 0), nr = Math.floor((d - start) / 864e5);
    $("porada").textContent = L[nr % L.length];
  }

  /* ================= APLIKACJE ================= */
  function qrSvg(url, cell) {
    try { var q = qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag(cell || 4, 2); } catch (e) { return ""; }
  }
  function apps() {
    $("apps").innerHTML = (P.aplikacje || []).map(function (a) {
      var soon = a.status === "wkrotce";
      return '<article class="app' + (soon ? " soon" : "") + '" id="app-' + esc(a.id) + '">' +
        '<div class="app-row">' + (soon ? '<span class="app-top">' : '<a class="app-top" href="' + esc(a.adres) + '">') + '<img src="' + esc(a.ikona) + '" alt="" loading="lazy"><span><b>' + esc(a.nazwa) + "</b><small>" + esc(a.haslo) + "</small></span>" + (soon ? "</span>" : "</a>") +
        '<button type="button" class="app-i" data-wiecej="' + esc(a.id) + '" aria-expanded="false" aria-label="Więcej: ' + esc(a.nazwa) + '"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg></button></div>' +
        '<div class="app-body" hidden><p>' + esc(a.opis) + "</p>" +
        (a.cechy && a.cechy.length ? '<ul class="tags">' + a.cechy.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
        (a.ekrany && a.ekrany.length ? '<div class="strip">' + a.ekrany.map(function (e) { return '<img src="' + esc(src(e)) + '" alt="' + esc(a.nazwa) + '" loading="lazy" data-zoom="' + esc(src(e)) + '">'; }).join("") + "</div>" : "") +
        (a.linki && a.linki.length ? '<div class="app-links">' + a.linki.map(function (l) { return '<a href="' + esc(l.u) + '">' + esc(l.t) + "</a>"; }).join("") + "</div>" : "") +
        '<div class="qrmini" hidden data-qr="' + esc(a.id) + '"></div>' +
        '<div class="app-btns">' + (soon ? "" : '<a class="btn" style="background:' + esc(a.kolor) + '" href="' + esc(a.adres) + '">Otwórz aplikację</a>') +
        (soon ? "" : '<button class="btn ghost" type="button" data-share="' + esc(a.id) + '">📤 Poleć</button><button class="btn ghost" type="button" data-qrbtn="' + esc(a.id) + '">QR</button>') +
        "</div></div></article>";
    }).join("");
    $("apps").onclick = function (ev) {
      var t = ev.target, id, a, w = t.closest("[data-wiecej]");
      if (w) { var ot = w.getAttribute("aria-expanded") !== "true"; w.setAttribute("aria-expanded", ot); w.closest(".app").querySelector(".app-body").hidden = !ot; return; }
      if ((id = t.getAttribute("data-share"))) { a = appById(id); share(a.nazwa, a.haslo, a.adres); }
      else if ((id = t.getAttribute("data-qrbtn"))) {
        a = appById(id); var box = document.querySelector('[data-qr="' + id + '"]');
        if (box.hidden) box.innerHTML = qrSvg(a.adres, 3) + '<div><b>' + esc(a.nazwa) + '</b><br><small class="mut">' + esc(a.adres.replace(/^https:\/\//, "").replace(/\/$/, "")) + "</small><br><small class=\"mut\">Pokaż komuś do zeskanowania.</small></div>";
        box.hidden = !box.hidden;
      } else if (t.getAttribute("data-zoom")) openImg(t.getAttribute("data-zoom"), t.alt);
    };
  }
  function appById(id) { return (P.aplikacje || []).filter(function (a) { return a.id === id; })[0]; }

  /* ================= SALONY ================= */
  function salony() {
    var S = P.salony; if (!S) { $("salony").hidden = true; return; }
    $("salZaloz").href = S.zaloz;
    $("salFilmImg").src = S.filmOkladka;
    $("salFilm").onclick = function () { openVideo(S.film, "Dla salonów i gabinetów", S.filmOkladka); };
    $("salZalety").innerHTML = (S.zalety || []).map(function (z) { return "<div><span>" + z[0] + "</span><b>" + esc(z[1]) + "</b><small>" + esc(z[2]) + "</small></div>"; }).join("");
    $("salPodstrony").innerHTML = (S.podstrony || []).map(function (p) {
      return '<a href="' + esc(p.u) + '"><img src="' + esc(p.foto) + '" alt="" loading="lazy"><div><b>' + esc(p.t) + " →</b><small>" + esc(p.o) + "</small></div></a>";
    }).join("");
    $("salEkrany").innerHTML = (S.ekrany || []).map(function (e) { return '<img src="' + esc(e) + '" alt="Ekran aplikacji" loading="lazy" data-zoom="' + esc(e) + '">'; }).join("");
    $("salEkrany").onclick = function (ev) { var z = ev.target.getAttribute("data-zoom"); if (z) openImg(z, "Ekran aplikacji"); };
  }

  /* ================= GALERIA ================= */
  var galF = "all", galAll = false, GAL_LIMIT = 6;
  function galeria() {
    var G = P.galeria || [];
    var ids = []; G.forEach(function (g) { if (ids.indexOf(g.app) < 0) ids.push(g.app); });
    var chips = [["all", "Wszystko"], ["film", "🎬 Filmy"], ["grafika", "🖼️ Grafiki"]].concat(ids.map(function (i) { return [i, APP_NAZWY[i] || i]; }));
    function draw() {
      $("galFiltr").innerHTML = chips.map(function (c) { return '<button type="button" class="chip' + (c[0] === galF ? " on" : "") + '" data-f="' + esc(c[0]) + '">' + esc(c[1]) + "</button>"; }).join("");
      var shown = 0, total = 0, grupa = "";
      $("gal").innerHTML = G.map(function (g, i) {
        if (galF !== "all" && g.typ !== galF && g.app !== galF) return "";
        total++; if (!galAll && shown >= GAL_LIMIT) return ""; shown++;
        var thumb = g.typ === "film"
          ? (g.okladka ? '<img src="' + esc(g.okladka) + '" alt="" loading="lazy">' : '<video src="' + esc(g.plik) + '#t=0.8" preload="metadata" muted playsinline></video>')
          : '<img src="' + esc(g.plik) + '" alt="" loading="lazy" style="object-fit:contain;background:#241046;padding:32px 0 40px">';
        var nag = ""; if (galF === "all" && galAll && g.typ !== grupa) { grupa = g.typ; nag = '<h3 style="grid-column:1/-1;margin:10px 0 0;font-size:1.1rem">' + (g.typ === "film" ? "🎬 Filmy" : "🖼️ Grafiki do udostępnienia") + "</h3>"; }
        return nag + '<button type="button" class="gi' + (g.pion ? " pion" : "") + '" data-i="' + i + '">' + thumb +
          '<span class="ty">' + (g.typ === "film" ? "🎬 film" : "🖼️ " + esc(APP_NAZWY[g.app] || "")) + "</span>" +
          (g.typ === "film" ? '<span class="pl">▶</span>' : "") + '<span class="t">' + esc(g.t) + "</span></button>";
      }).join("");
      $("galMore").innerHTML = total > shown ? '<button class="btn ghost" type="button" id="galMoreBtn">Pokaż wszystkie (' + total + ")</button>" : "";
      if (total > shown) $("galMoreBtn").onclick = function () { galAll = true; draw(); };
    }
    $("galFiltr").onclick = function (ev) { var b = ev.target.closest("[data-f]"); if (b) { galF = b.getAttribute("data-f"); galAll = false; draw(); } };
    $("gal").onclick = function (ev) {
      var b = ev.target.closest("[data-i]"); if (!b) return;
      var g = G[+b.getAttribute("data-i")];
      if (g.typ === "film") openVideo(g.plik, g.t, g.okladka); else openImg(g.plik, g.t);
    };
    draw();
  }

  /* ================= OKNO PODGLĄDU ================= */
  function fileName(u) { return String(u).split("/").pop().split("?")[0]; }
  function mediaButtons(u, title) {
    return '<div class="mb"><a class="btn gold" href="' + esc(u) + '" download="' + esc(fileName(u)) + '">⬇️ Pobierz</a>' +
      '<button class="btn glass" type="button" id="mShare">📤 Udostępnij</button></div>';
  }
  function bindShareFile(u, title) {
    var b = $("mShare"); if (!b) return;
    b.onclick = function () {
      if (navigator.canShare) {
        fetch(u).then(function (r) { return r.blob(); }).then(function (bl) {
          var f = new File([bl], fileName(u), { type: bl.type });
          if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: title, text: title + " – " + P.adres });
          return share(title, title, P.adres);
        }).catch(function () { });
      } else share(title, title, P.adres);
    };
  }
  function openModal(html) { $("modalBody").innerHTML = html; $("modal").hidden = false; document.body.style.overflow = "hidden"; }
  function closeModal() { $("modal").hidden = true; $("modalBody").innerHTML = ""; document.body.style.overflow = ""; }
  function openImg(u, title) { openModal('<img src="' + esc(u) + '" alt="' + esc(title || "") + '"><h4>' + esc(title || "") + "</h4>" + mediaButtons(u, title)); bindShareFile(u, title || ""); }
  function openVideo(u, title, poster) {
    openModal('<video src="' + esc(u) + '"' + (poster ? ' poster="' + esc(poster) + '"' : "") + ' controls autoplay playsinline></video><h4>' + esc(title || "") + "</h4>" + mediaButtons(u, title));
    bindShareFile(u, title || "");
  }

  /* ================= NOWOŚCI ================= */
  function nowosci() {
    var prev = ls("portal_ostatnia"), L = P.nowosci || [];
    var granica = prev || addDays(TODAY, -7);
    $("news").innerHTML = L.map(function (n) {
      var d = dt(n.data), nowe = n.data > granica || (!prev && n.data >= granica);
      return '<li><img src="' + esc(APP_IKONY[n.app] || "ikona-192.png") + '" alt=""><div><time datetime="' + esc(n.data) + '">' + d.getDate() + " " + MIES[d.getMonth()] + " " + d.getFullYear() + "</time>" +
        "<b>" + esc(n.t) + (nowe ? '<span class="new">NOWE</span>' : "") + "</b><p>" + esc(n.o) + "</p></div></li>";
    }).map(function (x, i) { return i < 3 ? x : x.replace("<li>", "<li hidden>"); }).join("") + (L.length > 3 ? '<li class="nw"><button type="button" class="btn ghost" id="newsBtn">Starsze</button></li>' : "");
    if ($("newsBtn")) $("newsBtn").onclick = function () { $("news").querySelectorAll("li[hidden]").forEach(function (x) { x.hidden = false; }); this.parentNode.remove(); };
    ls("portal_ostatnia", TODAY);
  }

  /* ================= KAWA I POLEĆ ================= */
  function kawaPolec() {
    $("kawaBtn").href = P.kawaUrl; $("kawaQr").src = P.kawaQr;
    $("footMail").href = "mailto:" + P.kontakt; $("footMail").textContent = P.kontakt;
    var url = P.adres, txt = "Radomsko w telefonie – wolne terminy, wywóz śmieci, wydarzenia i licznik kalorii. Za darmo: ";
    $("shWa").href = "https://wa.me/?text=" + encodeURIComponent(txt + url);
    $("shFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
    $("shSms").href = "sms:?&body=" + encodeURIComponent(txt + url);
    $("shNative").onclick = function () { share("Radomsko w telefonie", txt, url); };
    $("shCopy").onclick = function () { copy(url); };
    $("qrPortal").innerHTML = qrSvg(url, 5);
  }

  /* ================= INSTALACJA, PASEK, SW ================= */
  function install() {
    var deferred = null, btn = $("btnInstall");
    var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone) return;
    window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; btn.hidden = false; });
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (ios) btn.hidden = false;
    btn.onclick = function () {
      if (deferred) { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; btn.hidden = true; }); }
      else openModal('<div class="card" style="max-width:360px"><h3>📲 Dodaj do ekranu</h3><p>Na iPhonie w Safari dotknij <b>Udostępnij</b> (kwadrat ze strzałką), potem <b>Do ekranu początkowego</b>.</p><p>Na Androidzie w Chrome: menu ⋮ → <b>Zainstaluj aplikację</b> lub <b>Dodaj do ekranu głównego</b>.</p></div>');
    };
  }
  function tabbar() {
    var links = [].slice.call(document.querySelectorAll(".tabbar a"));
    if (!window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id === "nowosci" ? "galeria" : e.target.id === "polec" ? "kawa" : e.target.id;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-s") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["dzis", "aplikacje", "salony", "galeria", "nowosci", "kawa", "polec"].forEach(function (id) { var el = $(id); if (el) io.observe(el); });
  }

  $("modalX").onclick = closeModal;
  $("modal").onclick = function (e) { if (e.target === this) closeModal(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("modal").hidden) closeModal(); });

  hero(); porada(); apps(); salony(); galeria(); nowosci(); kawaPolec(); install(); tabbar();
  smieci(); wydarzenia(); lastMinute();

  /* Dane i funkcje dla „Zapytaj Minutka” (minutek.js) */
  function gotowe(p, f) { return Promise.resolve(p).then(function () { var x = f(); if (!x) throw new Error("brak danych"); return x; }); }
  window.PORTAL_API = {
    esc: esc, getJSON: getJSON, smieci: function () { return SM; }, gmina: smGmina, adres: smAdr, miejsce: smFind, potrzebaNr: needsNumber, terminy: scheduleFor, numerNa: numMatch,
    odpad: function (f) { return FR[f] || { n: f, ic: "🗑️" }; },
    zapamietaj: function (a) { ls("portal_smieci", JSON.stringify(a)); if (SM) smRender(); },
    smieciGotowe: function () { return gotowe(SM_P, function () { return SM; }); },
    wydarzeniaGotowe: function () { return gotowe(EV_P, function () { return EV; }); },
    terminyLm: function () { return gotowe(LM_P, function () { return LM_DANE; }); }
  };

  if ("serviceWorker" in navigator && location.protocol === "https:" && /radomskolastminute\.pl$|github\.io$/.test(location.hostname)) {
    navigator.serviceWorker.register("sw.js").catch(function () { });
  }
})();
