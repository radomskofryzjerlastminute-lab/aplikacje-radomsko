/* „Zapytaj Minutka” – odpowiedzi z danych naszych aplikacji.
   Wszystko liczy się w telefonie: pytania nigdzie nie są wysyłane ani zapisywane.
   To nie jest sztuczna inteligencja, tylko rozpoznawanie słów. Nowy temat = nowy wpis w tablicy TEMATY. */
(function () {
  "use strict";
  if (window.MINUTEK) return;
  /* Poza portalem (w innych aplikacjach) Minutek sam pobiera dane. Funkcje takie same jak w portal.js. */
  var BAZA = "https://aplikacje.radomskolastminute.pl/", PORT = !!window.PORTAL_API;
  try { if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) BAZA = new URL(".", document.currentScript.src).href; } catch (x) { }
  function samodzielny() {
    var SM = null, P1 = null, P2 = null, P3 = null, SB = "https://mqocnmjzvysidskgoxrn.supabase.co/rest/v1/", KL = "sb_publishable_evKfPLuliY64gf7bnxFNXw_PtV1FUQr";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function getJSON(url, timeout, headers) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, timeout || 8000) : null;
    return fetch(url, { cache: "no-cache", signal: ctl ? ctl.signal : undefined, headers: headers || {} }).then(function (r) {
      if (t) clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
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
  function smGmina(id) { return SM.gminy.filter(function (g) { return g.id === id; })[0]; }
  var FR = {
    zmieszane: { n: "Zmieszane", ic: "🗑️", c: "#374151" },
    segregowane: { n: "Szkło, papier, plastik", ic: "♻️", c: "#2563eb" },
    bio: { n: "Bio i zielone", ic: "🍂", c: "#92400e" },
    popiol: { n: "Popiół", ic: "🔥", c: "#78716c" },
    gabaryty: { n: "Gabaryty i elektrośmieci", ic: "🛋️", c: "#b45309" }
  };
    function raz(p, ust, f) { var x = p(); if (!x) { x = f(); ust(x); x.catch(function () { ust(null); }); } return x; }
    function adres() { try { if (ls("smieci_ulica")) return { gm: ls("smieci_gm") || "radomsko", ul: ls("smieci_ulica"), nr: ls("smieci_nr") || "" }; /* adres z „Kiedy wywóz?” */ var a = JSON.parse(ls("portal_smieci") || "null"); if (a) return a; a = JSON.parse(ls("awarie_adres") || "null"); return a && norm(a.m) === "radomsko" && a.u && SM && smFind("radomsko", a.u) ? { gm: "radomsko", ul: smFind("radomsko", a.u).n, nr: a.nr || "" } : null; } catch (e) { return null; } }
    return {
      esc: esc, getJSON: getJSON, smieci: function () { return SM; }, gmina: smGmina, adres: adres, miejsce: smFind, potrzebaNr: needsNumber, terminy: scheduleFor, numerNa: numMatch,
      odpad: function (f) { return FR[f] || { n: f, ic: "🗑️" }; }, zapamietaj: function (a) { ls("portal_smieci", JSON.stringify(a)); if (/^smieci\./.test(location.hostname)) { ls("smieci_gm", a.gm); ls("smieci_ulica", a.ul); ls("smieci_nr", a.nr || null); } },
      smieciGotowe: function () { return raz(function () { return P1; }, function (x) { P1 = x; }, function () { return getJSON("https://smieci.radomskolastminute.pl/dane.json", 9000).then(function (d) { SM = d; return d; }); }); },
      wydarzeniaGotowe: function () { return raz(function () { return P2; }, function (x) { P2 = x; }, function () { return getJSON("https://wydarzenia.radomskolastminute.pl/events.json", 9000).then(function (d) { return d.events || []; }); }); },
      terminyLm: function () {
        var H = { apikey: KL }, d = dzis(), m = hm(gm(teraz())).padStart(5, "0");
        return Promise.all([getJSON(SB + "salons?select=*&approved=eq.true", 9000, H), getJSON(SB + "slots?select=*&date=gte." + d + "&order=date.asc,time.asc&limit=500", 9000, H)]).then(function (r) {
          var s = {}; r[0].forEach(function (x) { if (!x.hidden) s[x.id] = x; });
          return { s: s, l: r[1].filter(function (x) { return s[x.salon_id] && !x.taken && !(x.date === d && x.time && String(x.time).slice(0, 5) < m); }) };
        });
      }
    };
  }
  var A = window.PORTAL_API || samodzielny();
  var KORZEN = null, $ = function (i) { return KORZEN.getElementById(i); }, e = A.esc;
  var DOBA = 864e5, DNI = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"], W_DNI = ["w niedzielę", "w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę"];
  var U = { czynne: "https://czynne.radomskolastminute.pl/", prad: "https://prad.radomskolastminute.pl/", rozklad: "https://rozklad.radomskolastminute.pl/", awaria: "https://awaria.radomskolastminute.pl/", fach: "https://fachowcy.radomskolastminute.pl/", zguby: "https://zguby.radomskolastminute.pl/", spacer: "https://spacer.radomskolastminute.pl/", smieci: "https://smieci.radomskolastminute.pl/", wyd: "https://wydarzenia.radomskolastminute.pl/", lm: "https://radomskolastminute.pl/", tal: "https://talerzyk.radomskolastminute.pl/", kilo: "https://kilowatek.radomskolastminute.pl/", term: "https://terminy.radomskolastminute.pl/", oko: "https://kocieoko.radomskolastminute.pl/" };

  /* ---- czas polski jako „udawane UTC” ---- */
  function teraz() {
    var q = new URLSearchParams(location.search).get("teraz"); if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(q)) return new Date(q + ":00Z");
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return new Date(Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute));
  }
  function iso(t) { return t.toISOString().slice(0, 10); }
  function dzis() { return iso(teraz()); }
  function data(s) { return new Date(s + "T00:00Z"); }
  function plus(s, n) { return iso(new Date(+data(s) + n * DOBA)); }
  function gm(t) { return t.getUTCHours() * 60 + t.getUTCMinutes(); }
  function hm(m) { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); }
  function dm(s) { return +s.slice(8) + "." + s.slice(5, 7); }
  function kiedy(s) { var d = dzis(); return s === d ? "dziś" : s === plus(d, 1) ? "jutro" : DNI[data(s).getUTCDay()] + " " + dm(s); }
  function wielka(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* dni wolne – te same zasady co w „Czynne teraz” */
  function wielkanoc(r) { var a = r % 19, b = Math.floor(r / 100), c = r % 100, d = Math.floor(b / 4), f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), l = (32 + 2 * (b % 4) + 2 * i - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return Date.UTC(r, Math.floor(n / 31) - 1, n % 31 + 1); }
  function swieto(s) {
    var k = { "01-01": "Nowy Rok", "01-06": "Trzech Króli", "05-01": "1 maja", "05-03": "3 maja", "08-15": "15 sierpnia", "11-01": "Wszystkich Świętych", "11-11": "11 listopada", "12-24": "Wigilia", "12-25": "Boże Narodzenie", "12-26": "drugi dzień świąt" }[s.slice(5)];
    return k || { 0: "Wielkanoc", 1: "Poniedziałek Wielkanocny", 49: "Zielone Świątki", 60: "Boże Ciało" }[Math.round((data(s) - wielkanoc(+s.slice(0, 4))) / DOBA)] || "";
  }
  function wolny(s) { var d = data(s).getUTCDay(); return d === 0 || d === 6 || !!swieto(s); }

  /* ---- słowa ---- */
  function norm(s) { return String(s || "").toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function wsp(a, b) { var i = 0; while (i < a.length && a[i] === b[i]) i++; return i; }
  /* to samo słowo w innym przypadku: Piastowska – Piastowskiej, Łódź – Łodzi */
  function odmiana(a, b) { if (a === b) return true; if (/\d/.test(a + b)) return false; var w = wsp(a, b), kr = Math.min(a.length, b.length); return w >= 3 && (kr > 4 || Math.max(a.length, b.length) - w < 3) && w >= Math.min(a.length, b.length) - 2 && w >= Math.max(a.length, b.length) - 3; }
  var POMIN = " ul ulica ulicy ulice na przy w we z ze do od o i a u jest sa bedzie beda czy co kiedy gdzie jak kto ile jaka jaki jakie mi moj moja moje mnie dla nie ma dzis dzisiaj teraz jutro pojutrze smieci smieciarka smieciarke wywoz wywozu wywoza wywozka odbior odbiory szklo plastik papier bio popiol gabaryty zmieszane segregowane zielone odpady kosz kubel prad pradu woda wody wode cieplo ciepla przerwa przerwy wylaczenie wylaczenia wylacza awaria awarii radomsko radomsku radomska dzien dobry prosze godzina godzinie najblizszy nastepny termin gmina gminie gm ";

  function dzienZ(q) {
    var d = dzis(), m, n = data(d).getUTCDay();
    if (/\bpojutrze\b/.test(q)) return { a: plus(d, 2), b: plus(d, 2), n: "pojutrze" };
    if (/\bjutr/.test(q)) return { a: plus(d, 1), b: plus(d, 1), n: "jutro" };
    if (/\b(dzis|dzisiaj|dzisiejsz\w*|teraz)\b/.test(q)) return { a: d, b: d, n: "dziś" };
    if (/weekend/.test(q)) { var s = n === 0 ? 0 : 6 - n; return { a: n === 0 ? d : plus(d, Math.max(0, s - 1)), b: plus(d, n === 0 ? 0 : s + 1), n: "w weekend" }; }
    if (/sylwest/.test(q)) return { a: d.slice(0, 4) + "-12-31", b: d.slice(0, 4) + "-12-31", n: "w sylwestra" };
    var ds = [/\bniedziel/, /\bponiedzial/, /\bwtor/, /\bsrod[aey]\b/, /\bczwart/, /\bpiat(ek|ku|ki)\b/, /\bsobot/];
    for (var i = 0; i < 7; i++) if (ds[i].test(q)) { var k = plus(d, (i - n + 7) % 7); return { a: k, b: k, n: W_DNI[i] }; }
    if ((m = q.match(/\b(\d{1,2}) (styczni|lut|marc|kwietni|maja|czerw|lipc|sierpni|wrzesni|pazdziernik|listopad|grudni)/))) {
      var mi = ["styczni", "lut", "marc", "kwietni", "maja", "czerw", "lipc", "sierpni", "wrzesni", "pazdziernik", "listopad", "grudni"].indexOf(m[2]) + 1, r = +d.slice(0, 4), x = "-" + String(mi).padStart(2, "0") + "-" + m[1].padStart(2, "0");
      if (+m[1] > 0 && +m[1] < 32) { var y = r + x < d ? r + 1 + x : r + x; if (!isNaN(data(y)) && iso(data(y)) === y) return { a: y, b: y, n: dm(y) }; }
    }
    return null;
  }

  /* ---- dane z innych aplikacji, pobierane dopiero przy pytaniu ---- */
  var PAM = {};
  function pobierz(u) { return PAM[u] || (PAM[u] = A.getJSON(u, 9000).catch(function (x) { delete PAM[u]; throw x; })); }

  /* ---- klocki odpowiedzi ---- */
  function tel(t) { t = String(t).replace(/\D/g, ""); return t; }
  function telT(t) { return t.length !== 9 ? t.replace(/^(\d{3})(\d{3})$/, "$1 $2") : /^(44|34)/.test(t) ? t.replace(/(..)(...)(..)(..)/, "$1 $2 $3 $4") : t.replace(/(...)(?=.)/g, "$1 "); }
  function dzwon(t, op) { t = tel(t); return '<a class="mk-tel" href="tel:' + (t.length === 9 ? "+48" : "") + t + '">📞 ' + (op ? e(op) + " " : "") + telT(t) + "</a>"; }
  function k(n, st, o, dol, kl) { return '<li class="mk-k">' + (st ? '<span class="mk-st ' + (kl || "") + '">' + e(st) + "</span>" : "") + "<b>" + e(n) + "</b>" + (o ? "<small>" + e(o) + "</small>" : "") + (dol ? '<div class="mk-dol">' + dol + "</div>" : "") + "</li>"; }
  function link(u, t) { return '<a class="mk-link" href="' + e(u) + '">' + e(t) + " →</a>"; }
  function odp(t, l, dol, pyt) { return { h: "<p>" + t + "</p>" + (l && l.length ? "<ul>" + l.join("") + "</ul>" : "") + (dol || ""), p: pyt || [] }; }
  function uw(t) { return '<p class="mk-uw">' + t + "</p>"; }
  function blad(u, n) { return odp("Nie udało mi się teraz sprawdzić. Zajrzyj prosto do aplikacji:", [], link(u, n)); }

  /* ================= TEMATY ================= */

  /* ---- zagrożenie i kryzys ---- */
  function kryzys() {
    return { h: "<p>To brzmi bardzo ciężko. Dobrze, że o tym piszesz. Proszę, porozmawiaj teraz z kimś, kto pomaga na co dzień. Odbierają całą dobę, za darmo.</p><ul>" + k("Dorośli", "", "Centrum wsparcia", dzwon("800702222")) + k("Dzieci i młodzież", "", "Telefon zaufania", dzwon("116111")) + k("Życie jest zagrożone", "", "Zadzwoń od razu", dzwon("112")) + "</ul>", p: [], c: 1 };
  }
  function ratunek() { return { h: "<p><b>Dzwoń od razu.</b> Dyspozytor powie, co robić.</p><ul>" + k("Pogotowie", "", "", dzwon("112") + dzwon("999")) + k("SOR", "całą dobę", "Szpital, Jagiellońska 36", dzwon("446810822"), "tak") + "</ul>", p: [], c: 1 }; }
  function pilne(kl, t, tele) { return { h: "<p><b>" + t + "</b></p><ul>" + k("Zadzwoń", "", "", tele.map(function (x) { return dzwon(x); }).join("")) + "</ul>" + link(U.awaria + "#" + kl, "Co robić krok po kroku"), p: [], c: 1 }; }

  /* ---- apteki ---- */
  function zakres(a, s) { var d = data(s).getUTCDay(), g = a.g[d === 0 ? 2 : d === 6 ? 1 : 0]; if (!g) return null; g = g.split("-").map(function (x) { x = x.split(":"); return x[0] * 60 + +x[1]; }); return { o: g[0], z: g[1] }; }
  function apteka(q) {
    var t = teraz(), d = dzis(), dz = dzienZ(q), s = dz ? dz.a : d, teraz_ = s === d && !/wieczor|noc/.test(q), m = gm(t), noc = /\bnoc|calodob|cala dobe/.test(q);
    return pobierz(U.czynne + "dane.json").then(function (D) {
      var L = D.apteki, sl = q.split(" ").filter(function (x) { return x.length > 3 && !/^aptek|^aptec|otwart|czynn|radomsk|najbliz|dyzur/.test(x) && POMIN.indexOf(" " + x + " ") < 0; });
      var im = L.filter(function (a) { return norm(a.n).split(" ").some(function (x) { return !/^aptek|^zdrow/.test(x) && x.length > 3 && sl.some(function (y) { return odmiana(x, y); }); }); });
      var mi = L.filter(function (a) { return a.m !== "Radomsko" && norm(a.m).split(" ").every(function (x) { return x.length < 4 || sl.some(function (y) { return odmiana(x, y); }); }); });
      var Z = im.length ? im : mi.length ? mi : L.filter(function (a) { return a.m === "Radomsko"; }), konkret = im.length || mi.length, sw = swieto(s), nd = data(s).getUTCDay() === 0;
      var w = Z.map(function (a) {
        var z = zakres(a, s), r = { a: a, kl: "nie", st: "zamknięta", p: 5 };
        if (a.doba) return { a: a, kl: "tak", st: "całą dobę", p: 0 };
        if (sw) return { a: a, kl: "moze", st: "święto: zadzwoń", p: 6 };
        if (z && nd && a.nduw) return { a: a, kl: "moze", st: "niepewne: zadzwoń", p: 3 };
        if (z && teraz_) { if (m >= z.o && m < z.z) return { a: a, kl: "tak", st: "do " + hm(z.z), p: 1 - z.z / 1e4 }; if (m < z.o) return { a: a, kl: "nie", st: "od " + hm(z.o), p: 4 }; }
        else if (z) return { a: a, kl: "tak", st: hm(z.o) + "–" + hm(z.z), p: 1 - z.z / 1e4 };
        return r;
      }).sort(function (x, y) { return x.p - y.p; });
      var o = noc ? w.filter(function (x) { return x.p === 0; }) : konkret ? w : w.filter(function (x) { return x.p < 4; });
      if (!o.length) o = w.slice(0, 2);
      var kto = teraz_ && !sw ? "Teraz" : wielka(kiedy(s));
      var tx = noc ? "W nocy zacznij od tej apteki:" : sw ? kto + " " + (sw === "Wigilia" ? "jest Wigilia" : "święto (" + e(sw) + ")") + ", więc godziny mogą być inne. " + (konkret ? "Najpierw zadzwoń:" : "Zacznij od tej apteki:") : konkret ? kto + ":" : o[0].p < 4 ? kto + (teraz_ ? " otwarte w Radomsku:" : ", godziny aptek w Radomsku:") : "Teraz nie widzę otwartej apteki.";
      return odp(tx, o.slice(0, 4).map(function (x) { return k(x.a.n, x.st, x.a.u + (x.a.m === "Radomsko" ? "" : ", " + x.a.m), dzwon(x.a.t), x.kl); }), link(U.czynne + (teraz_ ? "" : "#z-apteki"), "Wszystkie i najbliższa"), teraz_ && !sw ? ["Apteka jutro", "Lekarz w nocy"] : ["Lekarz w nocy"]);
    }).catch(function () { return blad(U.czynne, "Otwórz „Czynne teraz”"); });
  }

  /* ---- lekarz, dentysta, weterynarz ---- */
  function dyzur(od, dok) {
    var t = teraz(), m = gm(t), s = dzis(); if (!wolny(s) && m >= dok && m < od) return { j: 0, t: "od " + hm(od) + " dziś" };
    if (!wolny(s) && m < dok) return { j: 1, t: "czynne do " + hm(dok) }; do { s = plus(s, 1); } while (wolny(s)); return { j: 1, t: "czynne do " + hm(dok) + ", " + (s === plus(dzis(), 1) ? "jutro" : DNI[data(s).getUTCDay()]) };
  }
  function lekarz() {
    var d = dyzur(1080, 480);
    return Promise.resolve(odp(d.j ? "Teraz przyjmuje lekarz dyżurny w szpitalu. Bez zapisów i skierowania:" : "Do 18:00 idź do swojej przychodni. Potem przyjmuje lekarz w szpitalu:",
      [k("Lekarz nocny i świąteczny", d.t, "Szpital, Jagiellońska 36", dzwon("513035565") + dzwon("443061639"), d.j ? "tak" : "nie"), k("SOR: wypadek, ciężki stan", "całą dobę", "Szpital, Jagiellońska 36", dzwon("446810822"), "tak")],
      uw("Duszność, ból w klatce, utrata przytomności: dzwoń <a href=\"tel:112\">112</a>.") + link(U.czynne + "#z-lekarz", "Kiedy tu iść?"), ["Otwarta apteka", "Dentysta"]));
  }
  function dentysta(q) {
    var d = dyzur(1140, 420);
    return terminy(q, "stomatolog").then(function (r) {
      return odp("Nagły ból zęba po 19:00 i w dni wolne, bezpłatnie na NFZ. W Radomsku nie ma dyżuru, najbliżej:", [k("Piotrków Trybunalski, Duodent", d.t, "ul. Rwańska 5", dzwon("730188991"), d.j ? "tak" : "nie"), k("Częstochowa, Dziś i Jutro", d.t, "ul. Botaniczna 28", dzwon("668003785"), d.j ? "tak" : "nie")], r.h, ["Otwarta apteka"]);
    });
  }
  function wet() {
    return pobierz(U.czynne + "dane.json").then(function (D) {
      return odp("Najpierw zadzwoń, bo godziny bywają różne:", D.wet.slice(0, 4).map(function (w) { return k(w.n, "", "ul. " + w.u + (w.uw ? ". " + w.uw : ""), dzwon(w.t)); }), link(U.czynne + "#z-wet", "Wszyscy weterynarze"), ["Zaginął mi pies"]);
    }).catch(function () { return blad(U.czynne + "#z-wet", "Weterynarze"); });
  }

  /* ---- adres w pytaniu: ulica w Radomsku albo miejscowość w gminie ---- */
  function szukajAdresu(q) {
    var S = A.smieci(); if (!S) return null;
    var sl = q.split(" ").filter(function (x) { return x && POMIN.indexOf(" " + x + " ") < 0; }).map(function (x) { return { kodrebie: "kodrab", lgocie: "lgota", gminne: "" }[x] || x; }); if (!sl.length) return null;
    var naj = 0, l = [];
    S.places.forEach(function (p) {
      var cz = p.n.split(", "), w1 = cz[1] ? norm(cz[0]).split(" ") : null; if (w1 && !w1.every(function (x) { return sl.some(function (y) { return odmiana(x, y); }); })) return;
      var nz = norm(p.n).split(" ").filter(function (x) { return !/^(ul|ks|sw|plk|gen|bl|swietego|swietej|plac|aleje)$/.test(x); }), uz = [], kara = 0, traf = 0, ost = false;
      nz.forEach(function (x, i) { for (var j = 0; j < sl.length; j++) if (uz.indexOf(j) < 0 && odmiana(x, sl[j])) { uz.push(j); traf++; kara += (x.length + sl[j].length - 2 * wsp(x, sl[j])) * .05; if (i === nz.length - 1) ost = true; break; } });
      if (w1 && traf === w1.length) { var wb = traf * 3 - kara - .02; if (wb > naj + .001) { naj = wb; l = [{ p: p, u: uz, bez: cz[0] }]; } return; }
      if (!traf || (traf < nz.length && !ost) || (traf === 1 && nz.length > 1 && /^\d+$/.test(sl[uz[0]]))) return;
      var w = traf * 3 - (nz.length - traf) - kara + (p.gm === "radomsko" ? .01 : 0);
      if (w > naj + .001) { naj = w; l = [{ p: p, u: uz }]; } else if (Math.abs(w - naj) <= .02) l.push({ p: p, u: uz });
    });
    if (!l.length) return null;
    var reszta = sl.filter(function (x, i) { return l[0].u.indexOf(i) < 0; }), nr = reszta.filter(function (x) { return /^\d+[a-z]?$/.test(x); })[0] || "";
    if (l[0].bez) return { l: [], nr: nr, bez: l[0].bez, gm: l[0].p.gm };
    /* nazwa gminy w pytaniu rozstrzyga powtarzające się miejscowości */
    var gmi = l.filter(function (x) { return norm(A.gmina(x.p.gm).n).split(" ").some(function (y) { return y.length > 3 && !/^(gmina|miasto)$/.test(y) && reszta.some(function (z) { return odmiana(y, z); }); }); });
    return { l: (gmi.length ? gmi : l).map(function (x) { return x.p; }), nr: nr };
  }
  function moj() { return A.adres(); }
  function gdzie(a) { return a.ul + (a.nr ? " " + a.nr : "") + (a.gm === "radomsko" ? "" : " (" + A.gmina(a.gm).n.replace(/^Miasto i /, "") + ")"); }

  /* ---- śmieci ---- */
  var FR = [["bio", /\bbio|zielon|lisc|traw/], ["popiol", /popio/], ["gabaryty", /gabaryt|wielkogabaryt|elektrosmiec|mebl|kanap/], ["zmieszane", /zmieszan/], ["segregowane", /szkl|plastik|papier|segreg|zolt/]];
  function smieci(q) {
    return A.smieciGotowe().then(function (S) {
      var z = szukajAdresu(q), a = moj(), f = FR.filter(function (x) { return x[1].test(q); })[0];
      if (z && z.bez) return czekaj("smieci", e(z.bez) + ": terminy zależą od ulicy. Jaka to ulica?", z.bez, f);
      if (z && z.l.length > 1) return odp("Która to miejscowość albo ulica?", [], "", z.l.slice(0, 6).map(function (p) { return { t: p.n + (p.gm === "radomsko" ? ", Radomsko" : ", " + A.gmina(p.gm).n), q: "Śmieci " + p.n + " " + z.nr + " gmina " + A.gmina(p.gm).n.replace(/^(Miasto i Gmina|Miasto|Gmina) /, "") }; }));
      if (z) { a = { gm: z.l[0].gm, ul: z.l[0].n, nr: z.nr }; }
      if (!a) return czekaj("smieci", "Podaj mi ulicę i numer, na przykład „Reymonta 12”. Poza Radomskiem wystarczy miejscowość.", "", f);
      var p = A.miejsce(a.gm, a.ul); if (!p) return czekaj("smieci", "Nie znam tego adresu. Napisz ulicę i numer.", "", f);
      if (A.potrzebaNr(p) && !a.nr) return czekaj("smieci", e(p.n) + ": terminy zależą od numeru domu. Jaki numer?", p.n, f);
      if (!A.potrzebaNr(p)) a.nr = z ? z.nr : a.nr;
      var h = A.terminy(p, a.nr), d = dzis(), w = [];
      Object.keys(h).forEach(function (x) { if (f && x !== f[0]) return; var n = h[x].filter(function (y) { return y >= d; }); if (n[0]) w.push({ f: x, d: n[0] }); });
      w.sort(function (x, y) { return x.d < y.d ? -1 : 1; });
      var G = A.gmina(a.gm), u = U.smieci + "?gmina=" + encodeURIComponent(a.gm) + "&ulica=" + encodeURIComponent(a.ul) + (a.nr ? "&nr=" + encodeURIComponent(a.nr) : "");
      if (!w.length) return odp("<b>" + e(gdzie(a)) + "</b>: " + (f && Object.keys(h).some(function (x) { return h[x].some(function (y) { return y >= d; }); }) ? "nie mam terminu dla tych odpadów." : "nie mam już ogłoszonych terminów. Nowe dodamy, gdy gmina je opublikuje.") + (G.tel ? " Możesz zadzwonić: " + dzwon(G.tel) : ""), [], link(u, "Otwórz harmonogram"));
      var M = moj(), sam = M && M.gm === a.gm && M.ul === a.ul && (M.nr || "") === (a.nr || "");
      return odp("<b>" + e(gdzie(a)) + "</b>" + (w[0].d === plus(d, 1) ? ". Jutro wywóz, wystaw dziś wieczorem!" : w[0].d === d ? ". Wywóz jest dziś!" : ", najbliższe wywozy:"), w.slice(0, 5).map(function (x) { return k(A.odpad(x.f).ic + " " + A.odpad(x.f).n, kiedy(x.d), "", "", x.d <= plus(d, 1) ? "tak" : ""); }),
        (p.w && A.numerNa(p.w, a.nr) ? uw("Ten numer jest na liście adresów z wąskim wjazdem. Terminy mogą być inne.") : "") + (sam ? "" : '<button type="button" class="mk-zap" data-zap="' + e(JSON.stringify(a)) + '">📌 Zapamiętaj ten adres</button>') + link(u, "Przypomnienie w telefonie"));
    }).catch(function () { return blad(U.smieci, "Otwórz „Kiedy wywóz?”"); });
  }

  /* ---- prąd, woda ---- */
  function normU(s) { return norm(s).replace(/\b(ul|al|aleja|aleje|pl|plac|os|osiedle|ks|ksiedza|gen|generala|sw|swietego|swietej|dr|prof)\b/g, " ").replace(/\s+/g, " ").trim(); }
  function taSama(a, b) { a = normU(a).split(" "); b = normU(b).split(" "); if (!a[0] || !b[0]) return false; var s = a.length < b.length ? a : b, d = s === a ? b : a; return s.every(function (x, i) { var y = d[d.length - s.length + i]; return x === y || (i < s.length - 1 && x[0] === y[0] && (x.length === 1 || y.length === 1)); }); }
  /* najpierw wprost z PGE (jak w „Braku prądu”), a gdy się nie uda, zapisana lista */
  function skroc(j) { function p(a) { return a.teryt && a.teryt.countyCode === "1012"; } return j.filter(function (x) { return !x.revoked && (x.addresses || []).some(p); }).map(function (x) { return { t: x.type, s: x.startAt, e: x.stopAt, a: x.addresses.filter(p).map(function (a) { return [a.teryt.communeName, a.teryt.cityName, a.teryt.streetName || "", a.numbers || ""]; }) }; }); }
  var PGE = null;
  function listaPge() {
    var t = teraz().toISOString().slice(0, 16).replace("T", " "); if (PGE && Date.now() - PGE.ms < 6e5) return Promise.resolve(PGE);
    var q = new URLSearchParams([["startAtTo", plus(t.slice(0, 10), 45) + " 23:59:59"], ["stopAtFrom", t + ":00"], ["types[]", "1"], ["types[]", "2"]]);
    return A.getJSON("https://power-outage.gkpge.pl/api/power-outage?" + q, 7000).then(function (j) { if (!Array.isArray(j)) throw 0; return (PGE = { kiedy: t, l: skroc(j), ms: Date.now(), zywe: 1 }); }).catch(function () { return pobierz(U.prad + "prad.json"); });
  }
  function prad(q) {
    var t = teraz().toISOString().slice(0, 16).replace("T", " ");
    return Promise.all([listaPge(), A.smieciGotowe().catch(function () { })]).then(function (r) {
      var P = r[0], z = szukajAdresu(q), a = z && z.bez ? { gm: z.gm, ul: z.bez, nr: "" } : z && z.l.length === 1 ? { gm: z.l[0].gm, ul: z.l[0].n, nr: z.nr } : z ? null : moj(), wid = {};
      var L = P.l.filter(function (x) { return x.e.slice(0, 16) > t; }).sort(function (x, y) { return x.s < y.s ? -1 : 1; });
      var wiesN = a && a.ul.split(", ul. ")[0], wiesU = a && a.ul.split(", ul. ")[1];
      if (a && /^(klomnice|kruszyna)$/.test(a.gm)) return odp("<b>" + e(gdzie(a)) + "</b>: tej gminy nie mam na liście. Awarię prądu zgłosisz tu: " + dzwon("991"), [], link(U.prad, "Otwórz „Brak prądu”"));
      var wies = a && a.gm !== "radomsko", M = a ? L.filter(function (x) { return x.a.some(function (b) { return pasuje(b); }); }) : L;
      function pasuje(b) { return wies ? norm(b[1]) === norm(wiesN) && (!wiesU || !b[2] || taSama(b[2], wiesU)) : norm(b[1]) === "radomsko" && taSama(b[2], a.ul); }
      var w = []; M.forEach(function (x) {
        var b = x.a.filter(function (y) { return !a || pasuje(y); }), op = b.slice(0, 3).map(function (y) { return (y[2] ? y[2] + (norm(y[1]) === "radomsko" ? "" : ", " + y[1]) : y[1]) + (a && y[3] ? ", nr " + y[3] : ""); }).join("; ") + (b.length > 3 ? " i inne" : "");
        var kt = x.s + b.map(function (y) { return y[1] + y[2]; }).sort().join(); if (wid[kt]) return; wid[kt] = 1;
        var jeden = x.s.slice(0, 10) === x.e.slice(0, 10); w.push(k(x.s.slice(0, 16) <= t ? (x.t === 1 ? "Trwa awaria" : "Trwa wyłączenie") + (jeden ? ", do " + x.e.slice(11, 16).replace(/^0/, "") : "") : wielka(kiedy(x.s.slice(0, 10))) + ", " + x.s.slice(11, 16).replace(/^0/, "") + (jeden ? "–" + x.e.slice(11, 16).replace(/^0/, "") : ""), "", op));
      });
      var gd = a ? "<b>" + e(gdzie(a)) + "</b>: " : "";
      return odp(w.length ? gd + "PGE zapowiada przerwy w prądzie" + (a ? ". Sprawdź swój numer:" : ":") : gd + "nie widzę zapowiedzianej przerwy w prądzie.", [k("Nie ma prądu teraz?", "całą dobę", "Pogotowie energetyczne", dzwon("991"), "tak")].concat(w.slice(0, 4)),
        (P.zywe ? "" : uw("Nie połączyłem się z PGE. To lista z " + e(P.kiedy.replace(/^(\d+)-(\d+)-(\d+) /, "$3.$2.$1, ")) + ".")) + link(U.prad, "Przypomnienie i cała lista"), a ? ["Brak wody"] : ["Prąd " + (moj() ? gdzie(moj()) : "Reymonta 12")]);
    }).catch(function () { return odp("Nie mogę teraz pobrać listy. Awarię prądu zgłosisz tu: " + dzwon("991"), [], link(U.prad, "Otwórz „Brak prądu”")); });
  }
  function woda(q) {
    var c = /cieplo|ciepl|kaloryfer|grzej|ogrzew/.test(q);
    return pobierz(U.prad + "woda.json").then(function (W) {
      var g = plus(dzis(), -14), l = (W.wpisy || []).filter(function (x) { return x.d >= g; }), stare = (Date.now() - Date.parse(W.kiedy)) / 36e5 > 26;
      return odp(l.length ? "Ostatnie komunikaty PGK Radomsko:" : stare ? "Komunikaty PGK nie były ostatnio odświeżane. Najpewniej zadzwoń." : "PGK nie ogłosiło niczego nowego w ostatnich 2 tygodniach.", l.slice(0, 3).map(function (x) { return k(x.t, "", "Ogłoszono " + dm(x.d), '<a class="mk-link" target="_blank" rel="noopener" href="' + e(/^https:\/\//.test(x.l) ? x.l : U.prad) + '">Cały komunikat →</a>'); }).concat([c ? k("Nie grzeje? Pogotowie ciepłownicze", "całą dobę", "PGK Radomsko", dzwon("600973627"), "tak") : k("Nie ma wody? Pogotowie wodociągowe", "całą dobę", "PGK Radomsko", dzwon("446824644"), "tak")]), link(U.prad + "#z-woda", "Woda i ciepło"));
    }).catch(function () { return odp("Pogotowie PGK Radomsko, całą dobę:", [k("Woda", "", "", dzwon("446824644")), k("Ciepło", "", "", dzwon("600973627"))]); });
  }

  /* ---- wydarzenia ---- */
  var KAT = [["koncert", /koncert|muzyk|spiew|koled/, "Koncerty"], ["teatr", /teatr|spektakl|kabaret|stand ?up|przedstawien/, "Teatr i kabaret"], ["wystawa", /wystaw|galeri|muzeum/, "Wystawy"], ["kino", /\bkin|\bfilm/, "Kino"], ["sport", /sport|mecz|bieg|turniej|pilk/, "Sport"], ["dzieci", /dzieci|dzieck|bajk|jaselk/, "Dla dzieci"], ["warsztaty", /warsztat/, "Warsztaty"], ["spotkanie", /spotkani|wyklad/, "Spotkania"]];
  var MIA = [["piotrkow", /piotrk/, "w Piotrkowie"], ["belchatow", /belchat/, "w Bełchatowie"], ["czestochowa", /czestoch/, "w Częstochowie"], ["radomsko", /radomsk/, "w Radomsku"]];
  var IKO = { koncert: "🎵", teatr: "🎭", wystawa: "🖼️", kino: "🎬", sport: "🏃", dzieci: "🧸", spotkanie: "💬", warsztaty: "✂️", inne: "✨" };
  function wydarzenia(q, szuk) {
    return A.wydarzeniaGotowe().then(function (E) {
      var dz = dzienZ(q), ka = KAT.filter(function (x) { return x[1].test(q); })[0], mi = MIA.filter(function (x) { return x[1].test(q); })[0], d = dzis(), m = hm(gm(teraz())).padStart(5, "0");
      var a = dz ? dz.a : d, b = dz ? dz.b : "9999";
      function lista(miasto, kat) {
        return E.filter(function (x) {
          var od = x.date || d, dok = x.endDate || x.date; if (!dok || dok < a || od > b || dok < d) return false; if (miasto && x.city !== miasto) return false; if (kat && x.category !== kat) return false;
          return !(x.date === d && dok === d && x.time && x.time < m);
        }).sort(function (x, y) { var p = x.date && x.date >= d ? x.date + (x.time || "99") : "9998", r = y.date && y.date >= d ? y.date + (y.time || "99") : "9998"; return p < r ? -1 : p > r ? 1 : 0; });
      }
      /* słowo z tytułu: „jarmark”, „Enej” */
      { var sl = q.split(" ").filter(function (x) { return x.length > 3 && !/^(wydarz|imprez|dziej|robic|pojsc|wyjsc|gdzie|ciekaw|weekend|sylwest|bilet|atrakcj|radomsk|jutro|dzis|kiedy|bedzi|okolic)/.test(x) && !(ka && ka[1].test(x)) && !dzienZ(x) && !MIA.some(function (y) { return y[1].test(x); }); });
        var ty = sl.length ? lista(mi && mi[0], "").filter(function (x) { return norm(x.title + " " + x.place).split(" ").some(function (y) { return sl.some(function (s) { return odmiana(y, s); }); }); }) : [];
        if (ty.length) return odp("Znalazłem:", ty.slice(0, 5).map(function (x) { return wiersz(x, true); }), link(U.wyd + "#odkrywaj", "Wszystkie wydarzenia")); if (szuk) return null; }
      var c = mi ? mi[0] : "radomsko", l = lista(c, ka && ka[0]), gd = mi ? mi[2] : "w Radomsku", tx = (ka ? ka[2] + " " : "Wydarzenia ") + gd + (dz ? " " + dz.n : "") + ":", inne = false;
      if (!l.length) { l = lista("", ka && ka[0]); inne = true; tx = (ka ? ka[2] : "Wydarzenia") + " " + gd + (dz ? " " + dz.n : "") + ": nic nie znalazłem." + (l.length ? " W okolicy jest:" : ""); }
      return odp(tx, l.slice(0, 5).map(function (x) { return wiersz(x, inne); }), link(U.wyd + "#odkrywaj", "Wszystkie wydarzenia"), dz ? ["Koncerty", "Dla dzieci"] : ["Co robić w weekend?", "Dla dzieci"]);
      function wiersz(x, inne) {
        var trwa = !x.date || x.date < d, ms = inne || x.city !== "radomsko" ? { czestochowa: "Częstochowa", piotrkow: "Piotrków", belchatow: "Bełchatów" }[x.city] : "";
        return '<li class="mk-k mk-w"><a href="' + U.wyd + "#e=" + encodeURIComponent(x.id) + '"><span class="mk-st">' + e(trwa ? "trwa do " + dm(x.endDate) : kiedy(x.date) + (x.time ? ", " + x.time : "")) + "</span><b>" + (IKO[x.category] || "✨") + " " + e(x.title) + "</b><small>" + e([x.place, ms && norm(x.place).indexOf(norm(ms)) < 0 ? ms : ""].filter(Boolean).join(", ")) + "</small></a></li>";
      }
    }).catch(function () { return blad(U.wyd, "Otwórz „Wydarzenia”"); });
  }

  /* ---- wolne terminy ---- */
  var BR = { fryzjer: ["fryzjera", "#fryzjer"], uroda: ["kosmetyczki", "#uroda"], masaz: ["masażysty", "#masaz"], stomatolog: ["dentysty", "#stomatolog"] };
  function terminy(q, br) {
    br = br || (/fryzj|barber|strzyz|wlos|brod/.test(q) ? "fryzjer" : /masaz|fizjo/.test(q) ? "masaz" : /paznok|kosmet|rzes|brwi|manicur|pedicur|uroda|makijaz|depilac/.test(q) ? "uroda" : "");
    var u = U.lm + (br ? BR[br][1] : "");
    return A.terminyLm().then(function (r) {
      var dz = dzienZ(q), l = r.l.filter(function (x) { var s = r.s[x.salon_id]; return (!br || String(s.category || "").split(",").indexOf(br) >= 0) && (!dz || (x.date >= dz.a && x.date <= dz.b)); });
      var kto = br ? "u " + BR[br][0] : "w salonach";
      return odp(l.length ? "Wolne terminy " + kto + ":" : "Nie widzę teraz wolnych okienek " + kto + (dz ? " " + dz.n : "") + ". Włącz powiadomienia w aplikacji, a dowiesz się pierwszy.", l.slice(0, 4).map(function (x) {
        var s = r.s[x.salon_id]; return k(x.service || "Wolny termin", kiedy(x.date) + (x.time ? ", " + String(x.time).slice(0, 5) : ""), s.name + (x.price ? ", " + x.price + (/zł/.test(x.price) ? "" : " zł") : ""), link(U.lm + (s.slug ? "#s/" + encodeURIComponent(s.slug) : ""), "Zobacz"), "tak");
      }), link(u, br ? "Wszystkie salony i gabinety" : "Otwórz „Last Minute”"));
    }).catch(function () { return blad(u, "Otwórz „Last Minute”"); });
  }

  /* ---- odjazdy: pociągi i PKS bez przesiadki ---- */
  var GL = ["Łódź Fabryczna", "Łódź Kaliska", "Warszawa Centralna", "Warszawa Gdańska", "Bełchatów Szpital"], CZTERY = ["Łódź", "Warszawa", "Bełchatów", "Kraków"];
  function stacja(kk, cel) {
    var w = kk[6].filter(function (s) { return s[0] === cel; }); if (w.length) return w[0]; w = kk[6].filter(function (s) { return s[0].indexOf(cel + " ") === 0; });
    return w.filter(function (s) { return GL.indexOf(s[0]) >= 0; }).sort(function (a, b) { return GL.indexOf(a[0]) - GL.indexOf(b[0]); })[0] || w[w.length - 1] || null;
  }
  function celZ(R, q) {
    var sl = q.split(" ").filter(function (x) { return x.length > 2 && !/^(radomsk\w*|pociag\w*|autobus\w*|pks|odjazd\w*|jedzie|jechac|kiedy|najblizsz\w*|nastepn\w*|ostatni\w*|bus\w*|jutro|dzis|dzisiaj|rano|wieczorem|koleja?|glown\w*)$/.test(x) && POMIN.indexOf(" " + x + " ") < 0; }), naj = 0, w = "", o = {};
    R.k.concat(R.p).forEach(function (x) { x[6].forEach(function (s) { o[s[0]] = 1; }); }); CZTERY.forEach(function (x) { o[x] = 1; });
    Object.keys(o).forEach(function (n) {
      var nz = norm(n).split(" "), t = 0, kr = 0; nz.forEach(function (x, i) { sl.forEach(function (y) { if (odmiana(x, y) || (y === "wawy" && x === "warszawa")) { t += i ? 1 : 3; kr += (x.length + y.length - 2 * wsp(x, y)) * .05; } }); });
      if (t < 3) return; var v = t - kr - (nz.length - 1) * .3 + (/ Główn/.test(n) ? .2 : 0); if (v > naj) { naj = v; w = n; }
    });
    return w;
  }
  function odjazdy(q) {
    var poc = /pociag|kolej|pkp|intercity|polregio/.test(q), pks = /\bpks/.test(q);
    return pobierz(U.rozklad + "okolice.json").then(function (R) {
      var cel = celZ(R, q), m0 = gm(teraz()), d = dzienZ(q), s = d ? d.a : dzis(), pow = false;
      if (!cel) return odp(/szpital|dworz|centrum|miejsk|mpk|przystan/.test(q) ? "Po mieście jeździ MPK. Wpisz w aplikacji, dokąd jedziesz, a pokaże przystanek i godzinę:" : "Dokąd chcesz jechać? Napisz na przykład „pociąg do Częstochowy”.", [], link(U.rozklad + "#dojazd=", "Autobusy po Radomsku"), ["Pociąg do Częstochowy", "Pociąg do Łodzi", "Pociąg do Warszawy"]);
      var c1 = norm(cel).split(" ")[0]; q.split(" ").forEach(function (x, i, t) { if (i && odmiana(x, c1) && /^(z|ze)$/.test(t[i - 1])) pow = true; });
      var K = pow ? R.p : R.k, dni = pow ? R.dniP : R.dni, ty = pow ? R.typyP : R.typy;
      function kursy(x) { var o = []; (pow ? [x, plus(x, 1)] : [x]).forEach(function (y, j) { (y in dni ? ty[dni[y]] : []).forEach(function (i) { var kk = K[i], c = stacja(kk, cel), au = R.przew[kk[0]].t === "autobus"; if (!c || (poc && au) || (pks && !au)) return; var t = pow ? c[1] : kk[4]; if (t === null || (j ? t >= 0 : t < 0)) return; o.push([t + j * 1440, kk, c]); }); }); return o.sort(function (a, b) { return a[0] - b[0]; }); }
      var l = kursy(s).filter(function (x) { return s !== dzis() || x[0] >= m0; }), prz = false; if (!l.length && s === dzis()) { s = plus(s, 1); l = kursy(s); prz = true; }
      if (/ostatni/.test(q)) l = l.slice(-1); else if (d && d.a !== dzis() || prz) l = l.slice(0, 8);
      var kier = pow ? cel + " → Radomsko" : "Radomsko → " + cel, uwg = R.uwagi.filter(function (u) { return s >= u.od && s <= u.do && (u.a ? !pow && l.some(function (x) { return R.przew[x[1][0]].t === "autobus"; }) : u.p ? pow : l.some(function (x) { return R.przew[x[1][0]].t === "pociag"; })); });
      return odp("<b>" + e(kier) + "</b>" + (l.length ? (prz ? ". Dziś już nic nie jedzie, " : ", ") + kiedy(s) + ":" : s > R.do ? ". Nie mam jeszcze rozkładu na ten dzień." : ", " + kiedy(d ? d.a : s) + ": nie widzę kursu bez przesiadki."), l.slice(0, d && d.a !== dzis() || prz ? 8 : 4).map(function (x) {
        var kk = x[1], p = R.przew[kk[0]], na = pow ? kk[4] : x[2][1], za = s === dzis() ? x[0] - m0 : -1;
        return k(hm(x[0]) + (na !== null ? " → " + hm(na) : ""), za >= 0 && za < 100 ? "za " + za + " min" : "", p.n + (p.t === "pociag" ? " " + kk[1] : "") + (pow || x[2][0] === cel ? "" : ", " + x[2][0]) + (!pow && kk[5] ? ", " + kk[5] : "") + (kk[7] ? ". " + kk[7] : ""), "", "tak");
      }), uwg.map(function (u) { return uw(e(u.t)); }).join("") + link(U.rozklad + "#okolice=" + encodeURIComponent(cel) + (pow ? "&do=1" : ""), "Wszystkie kursy i ceny"), pow || !R.p.some(function (x) { return stacja(x, cel); }) ? [] : [{ t: "Powrót do Radomska", q: "Pociąg z " + cel + " do Radomska" + (d && !/dzis/.test(d.n) ? " " + d.n : "") }]);
    }).catch(function () { return blad(U.rozklad, "Otwórz „Kiedy odjazd?”"); });
  }

  /* ---- fachowcy i awarie domowe ---- */
  var FA = [["mechanik", /mechanik|samochod|\baut[oa]\b|warsztat samoch/, "Mechanik"], ["opony", /opon|wulkaniz/, "Opony"], ["blacharz", /blachar|lakiernik/, "Blacharz, lakiernik"], ["remont", /remont|wykoncz|gladz|tynk/, "Remonty"], ["malarz", /malarz|malowani|pomalow/, "Malarz"], ["plytki", /plytk|glazur|kafel/, "Płytki"], ["hydraulik", /hydraulik/, "Hydraulik"], ["elektryk", /elektryk/, "Elektryk"], ["stolarz", /stolarz|mebl/, "Stolarz, meble"], ["dach", /\bdach|dekarz/, "Dach"], ["okna", /\bokna\b|\bokien|wymiana drzwi/, "Okna i drzwi"], ["zlota", /zlota racz|zlotej racz|drobne napraw/, "Złota rączka"], ["ogrod", /ogrod|kosz\w* traw|zywoplot/, "Ogród"], ["sprzatanie", /sprzatan/, "Sprzątanie"], ["przewoz", /przeprowadz|przewoz|transport/, "Przeprowadzki"], ["agd", /pralk|lodowk|zmywark|\bagd/, "Naprawa AGD"], ["komputer", /komputer|laptop|napraw\w* telefon/, "Komputer, telefon"]];
  function fachowiec(q) {
    var f = FA.filter(function (x) { return x[1].test(q); })[0];
    return Promise.resolve(odp(f ? "<b>" + f[2] + "</b>: zobacz, kto jest wpisany, albo dodaj zlecenie. Fachowiec sam się odezwie." : "Zobacz fachowców z okolicy albo dodaj zlecenie. Fachowiec sam się odezwie.", [], link(U.fach + (f ? "#b=" + f[0] : ""), f ? f[2] : "Otwórz „Fachowcy”") + link(U.fach + "#zlecenie" + (f ? "=" + f[0] : ""), "Dodaj zlecenie")));
  }
  function awaria(kl, t, tele) { return function () { return Promise.resolve(odp(t, tele ? [k(tele[0], "całą dobę", "", dzwon(tele[1]), "tak")] : [], link(U.awaria + "#" + kl, "Co robić krok po kroku"))); }; }
  function prosto(t, u, n, p) { return function () { return Promise.resolve(odp(t, [], u ? link(u, n) : "", p)); }; }

  /* Kolejność ma znaczenie: pierwszy pasujący temat wygrywa. */
  var TEMATY = [
    ["", /samoboj|(zabic|zabije) sie|sie zabi(c|je)|nie chc\w* (\w+ )?zyc|odebra\w* sobie|skonczyc ze soba|ze soba skonczyc|sil\w* (\w+ )?zyc|sens\w* zy|chc\w* (\w+ )?umrzec|okalecz|tne sie|sie (tne|pociac)|pociac sie/, function () { return Promise.resolve(kryzys()); }],
    ["", /nie oddycha|(nie moge|trudno|ciezko|problem\w* z) oddycha|zemdl|omdl|przedawk|polkn|zatrul|otrul(?!\w* (pies|kot))|paraliz|atak serca|krwawi|\bwypadek|nieprzytom|traci? przytom|stracil\w* przytom|zawal|\budar|dusznos|dusi sie|dlawi|krwotok|klatce piers|bol\w* w klatce|bol serca|drgawk|porazil|\bratunk/, function () { return Promise.resolve(ratunek()); }],
    ["", /\bgaz(u|em|ie)?\b/, function () { return Promise.resolve(pilne("gaz", "Nie włączaj światła. Otwórz okna, wyprowadź wszystkich i zadzwoń z zewnątrz.", ["992", "112"])); }],
    ["", /\bczad|tlenek wegla/, function () { return Promise.resolve(pilne("czad", "Wyprowadź wszystkich na świeże powietrze i zadzwoń.", ["112", "998"])); }],
    ["", /\bpozar|pali (\w+ )?sie|sie pali|plonie|\bdym/, function () { return Promise.resolve(pilne("ogien", "Wyjdź, wyprowadź innych i zadzwoń.", ["112", "998"])); }],
    ["", /pogotowi\w* (ratunk|medycz)|^pogotowie$|karetk|numer\w* alarm/, function () { return Promise.resolve(ratunek()); }],
    ["", /(zagin|zgin|zgubi|uciek)\w* (\w+ )?(dzieck|syn|cork|mam[ay]|tat[ay]|babci|dziad|osob|maz|zona|zony|brat|siostr|czlowiek)|(dzieck\w*|syn|corka|mama|tata|babcia|dziadek|maz|zona|brat|siostra) (\w+ )?(zagin|zgin)/, function () { return Promise.resolve({ h: "<p><b>Zaginęła osoba? Dzwoń od razu.</b> Nie trzeba czekać 24 godzin.</p><ul>" + k("Policja", "", "", dzwon("112")) + "</ul>", p: [], c: 1 }); }],
    ["", /policj|wlaman|okrad|ukrad|pobi[lt]|bije mnie|przemoc/, function () { return Promise.resolve({ h: "<p>Zagrożenie albo przestępstwo właśnie teraz: dzwoń od razu.</p><ul>" + k("Policja", "", "", dzwon("112") + dzwon("997")) + "</ul>", p: [], c: 1 }); }],
    ["kocieoko", { test: function (q) { return (!APKA || APKA === "aplikacje") && /\blup[aeyo]\b|kocie oko|(slabo|niedo)\w* widz|(przeczytaj|czytaj|czyta)\w* .*na glos|opisz .*zdjec|drobn\w* (druk|liter|maczk|napis|tekst)|mal\w* (druk|literk|liter\b|napis)|powieksz\w*|(nie widze|nie moge|nie dam rady|trudno) .*(przeczyt|odczyt|liter|napis|druk)/.test(q); } }, prosto("Otwórz Kocie oko: powiększy napis i przeczyta go na głos.", U.oko, "Otwórz „Kocie oko”", ["Pamiętnik terminów"])],
    ["zguby", /zgin|zagin|zgub|znalaz|znalez|uciekl|schronisk|przyblak/, prosto("Dodaj ogłoszenie ze zdjęciem albo sprawdź, czy ktoś już nie znalazł.", U.zguby, "Otwórz „Zguby i zwierzaki”", ["Weterynarz"])],
    ["wet", /weteryn|\bwet\b|(chor\w*|kulej\w*|otru\w*) (\w+ )?(pies|psa|kot|kota)|(pies|kot) (jest )?(chor|kulej|wymiot)/, wet],
    ["dentysta", /dentyst|stomatolog|\bzab|\bzeb/, dentysta],
    ["apteka", /aptek|aptec|\bleki?\b|\blekow\b|recept/, apteka],
    ["odjazdy", /pociag|autobus|\bmpk\b|\bpks\b|dojad|dojech|\bwroc|\bpowrot/, odjazdy],
    ["lekarz", /lekar|doktor|przychodn|szpital|\bsor\b|nocna pomoc|goraczk|wymiot|chor[ya]\b|przezieb|pediatr/, lekarz],
    ["terminy", /(przypomn|zapamietaj|pilnuj|zapisz|zanotuj).*(termin|przeglad|\boc\b|polis|dowod|paszport|gwaranc|wizyt|dentyst|komin|dat[aey]\b)|(kiedy|konczy).*(moj|mam|mi sie).*(przeglad|\boc\b|polis|dowod|paszport|gwaranc)|pamietnik\w* termin|moje terminy/, prosto("Zapisz to w Pamiętniku terminów: powiedz na przykład „przegląd auta 14 marca” albo zrób zdjęcie polisy.", U.term, "Otwórz „Pamiętnik terminów”", ["Kilowatek"])],
    ["kilowatek", /(rachun|faktur|oszcz|taryf|zuzyc|zuzyw|zjada|kosztuj|bierze).*(prad|energi)|(prad|energi)\w* .*(rachun|oszcz|taryf|zuzyc|zuzyw|kosztuj|bierze)|\bkwh\b|kilowat|\bg12w?\b/, prosto("Policzysz to w Kilowatku: zaznacz urządzenia albo dodaj rachunek, a zobaczysz, co bierze prąd i gdzie oszczędzić.", U.kilo, "Otwórz „Kilowatek”", ["Brak prądu"])],
    ["prad", /\bprad|energi|\bpge\b|nie ma swiatla|wylaczeni/, prad],
    ["cieknie", /ciekn|zalan|zalewa|peknieta rura|peknela rura/, awaria("woda", "Zakręć główny zawór wody. Do prądu podchodź tylko suchą stopą.", ["Pogotowie wodociągowe PGK", "446824644"])],
    ["kanal", /zapchan|zatkan|\bkanaliz|sciek/, awaria("kanal", "Podpowiem, co zrobić samemu, a kiedy dzwonić.")],
    ["winda", /\bwind/, awaria("winda", "Ktoś utknął w windzie? Wciśnij w niej przycisk alarmu.")],
    ["drzwi", /zatrzas|slusarz|\bklucz/, awaria("drzwi", "Zatrzaśnięte drzwi: sprawdź, co zrobić, zanim zadzwonisz po ślusarza.")],
    ["wichura", /wichur|zerwan\w* dach|powalon|przewrocon\w* drzew/, awaria("wichura", "Nie podchodź do zerwanych przewodów. Zagrożenie zgłoś na 112.", ["Numer alarmowy", "112"])],
    ["szyba", /\bszyb/, awaria("szyba", "Najpierw zabezpiecz szkło.")],
    ["woda", /\bwod[aye]\b|kaloryfer|nie grzeje|ogrzewani|\bcieplo\b|\bpgk\b/, woda],
    ["smieci", /smiec|odpad|wywoz|kosz na|kubel|gabaryt|\bbio\b|popiol|szklo|plastik|papier\b|segreg/, smieci],
    ["odjazdy", /pociag|autobus|\bpks\b|\bmpk\b|\bbus|odjazd|odjezdza|rozklad jazdy|dojad|dojech|jechac|dworz|dworc|\bpkp\b|przystan|\bbilet\w* (do|na) (pociag|autobus|pks)/, odjazdy],
    ["fachowiec", new RegExp(FA.map(function (x) { return x[1].source; }).join("|") + "|fachow|majster|napraw"), fachowiec],
    ["terminy", /fryzj|barber|strzyz|\bwlos|\bbrod[ayey]|masaz|fizjo|paznok|kosmety|\brzes|\bbrwi|manicur|pedicur|makijaz|depilac|salon|wolne termin|wolny termin/, terminy],
    ["spacer", /spacer|gra miejsk|zagad|dyplom|\bmecie\b|\bmeta\b/, prosto("Start: <b>pomnik królowej Jadwigi, Plac 3 Maja</b>. Trasa ma 8 przystanków z zagadkami, około 1,5 km i godzinę drogi. Meta jest w Parku Świętojańskim, a na niej czeka dyplom z imieniem. Dzieci idą z dorosłym.", U.spacer, "Otwórz spacer")],
    ["kalorie", /kalor|\bdiet|talerzyk|odchudz|ile ma (pierog|jablk|chleb)/, prosto("Zrób zdjęcie posiłku, a Talerzyk policzy kalorie.", U.tal + "app.html", "Otwórz Talerzyk")],
    ["wydarzenia", /wydarz|imprez|\bdzieje|co robic|gdzie (pojsc|wyjsc)|atrakcj|jarmark|festyn|co (jest )?(dzis|jutro|w weekend|ciekawego)|^(dzis|jutro|weekend|w weekend)$|sylwest|bilet/, wydarzenia],
    ["wydarzenia", new RegExp(KAT.map(function (x) { return x[1].source; }).join("|")), wydarzenia],
    ["", /dodac do (telefon|ekran)|zainstal|na ekran/, prosto("W aplikacji dotknij „Dodaj do telefonu”. Pokażę wtedy, co nacisnąć. Bez sklepu i bez zakładania konta.", BAZA + "#aplikacje", "Nasze aplikacje")],
    ["", /kto (cie|to) (zrobil|stworzyl)|kontakt|napisac do was|zglosic blad/, prosto('Napisz do nas: <a href="mailto:kontakt@radomskolastminute.pl">kontakt@radomskolastminute.pl</a>')],
    ["", /kim jestes|kto ty|co (umiesz|potrafisz)|\bpomoc\b|sztuczn\w* intelig|\bai\b|jestes robot/, function () { return Promise.resolve(odp("Jestem Minutek, kotek z Radomska. Szukam odpowiedzi w naszych aplikacjach. Nie jestem sztuczną inteligencją, więc pytaj krótko.", [], "", start())); }],
    ["", /pogod|deszcz|temperatur/, prosto("Pogody nie znam. Zapytaj mnie o coś innego.", "", "", START)],
    ["", /^(dziek|dzieki|super|fajn|ok\b|spoko)/, prosto("Miau, proszę bardzo! 🐾")],
    ["", /^(czesc|hej|hejka|siema|witaj|witam|dzien dobry|dobry wieczor|halo|miau)/, function () { return Promise.resolve(odp("Miau! W czym pomóc?", [], "", startP())); }]
  ];
  var APKA = (/(\w+)\.radomskolastminute\.pl$/.exec(location.hostname) || [])[1] || window.MINUTEK_APP;
  /* Podpowiedzi: w każdej aplikacji tylko jej temat (tak chce właściciel). W portalu ogólne. */
  var START = {
    smieci: ["Kiedy śmieci?", "Kiedy bio?", "Kiedy szkło i plastik?", "Kiedy popiół?", "Kiedy gabaryty?"],
    wydarzenia: ["Co dziś?", "Co robić w weekend?", "Koncerty", "Kino", "Teatr", "Wystawy", "Dla dzieci"],
    rozklad: ["Pociąg do Częstochowy", "Pociąg do Łodzi", "Ostatni pociąg do Warszawy", "PKS do Bełchatowa", "Autobus do szpitala"],
    awaria: ["Nie ma prądu", "Nie ma wody", "Nie grzeje", "Cieknie rura", "Zatrzaśnięte drzwi", "Zepsuta winda"],
    czynne: ["Otwarta apteka", "Apteka jutro", "Lekarz w nocy", "Dentysta", "Weterynarz"],
    prad: ["Brak prądu", "Brak wody", "Nie grzeje"],
    fachowcy: ["Mechanik", "Hydraulik", "Elektryk", "Remont", "Malarz", "Naprawa pralki"],
    zguby: ["Zaginął mi pies", "Zaginął mi kot", "Zgubiłem klucze", "Znalazłem portfel"],
    spacer: ["Gdzie zaczyna się spacer?", "Ile trwa spacer?", "Co jest na mecie?"]
  }[APKA] || ["Otwarta apteka", "Kiedy śmieci?", "Co robić w weekend?", "Pociąg do Częstochowy", "Brak prądu", "Wolny fryzjer", "Lekarz w nocy"];

  /* Kto pyta: konta mają tylko fachowcy („Fachowcy” i „Mam awarię”). Sprawdzamy samo zalogowanie, bez czytania danych. */
  function fachowiecZalogowany() { if (!/^(fachowcy|awaria)$/.test(APKA)) return false; try { return Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); }); } catch (x) { return false; } }
  var STARTF = { fachowcy: ["Dodaj wolny termin", "Zlecenia od klientów", "Mam urlop", "Zmień mój wpis", "Termin zajęty"], awaria: ["Mam urlop", "Zmień mój wpis", "Zmień hasło", "Nie ma prądu", "Nie ma wody"] };
  function start() { return fachowiecZalogowany() ? STARTF[APKA] : START; }
  /* powitanie w portalu: dodatkowo historia (nigdy pod „tego nie wiem”, bo tam trafiają też zdania smutne i o bólu) */
  function startP() { return !APKA || APKA === "aplikacje" ? start().concat(["Opowiedz historię"]) : start(); }

  /* ================= WIEDZA O KAŻDEJ APLIKACJI =================
     [warunek, odpowiedź, odnośnik (opcjonalnie), nazwa odnośnika, "f" = tylko dla zalogowanego fachowca]
     Treści muszą zgadzać się z Pomocą w aplikacji. */
  var WLOG = "Najpierw zaloguj się w zakładce „Dla fachowca”. Potem: ", WIEDZA = {
    smieci: [
      [/(ile|jak\w*) .*(kosztuj|plac|oplat|stawk)|oplat\w* za (smiec|odpad)|cen\w* (smiec|wywoz)/, "Opłatę ustala każda gmina, płaci się miesięcznie od osoby. Kwoty są w zakładce „Pomoc”, w części „Ile kosztuje wywóz śmieci?”."],
      [/przypomn|powiadom|alarm/, "Wybierz gminę i ulicę, a potem dotknij „Przypomnij”. Telefon zapisze terminy w kalendarzu i da znać, na przykład dzień wcześniej o 20:00."],
      [/(o ktorej|do ktorej|kiedy|gdzie) (mam |trzeba )?(wystaw|postaw)|wystawic (kosz|worek|worki|kubel|pojemnik)/, "Wystaw pojemniki i zawiązane worki przed posesję w dniu wywozu. W Radomsku i większości gmin do 6:00. Godzinę dla Twojej gminy pokazujemy przy terminie."],
      [/gruz|budowlan|styropian|karton gips|pszok|remontow/, "Gruz, płytki i styropian budowlany oddasz bezpłatnie w PSZOK swojej gminy. Dla Radomska: Płoszów, ul. Jeżynowa 40."],
      [/(jaki|ktory|ktorego|jakiego|jakim|kolor) (kolor\w* )?(work|pojemnik|kosz)|kolor\w* work|gdzie wyrzuc/, "Zmieszane: czarny. Plastik i metal: żółty. Papier: niebieski. Szkło: zielony. Bio: brązowy. Popiół: szary."],
      [/(zglos|zamow)\w* .*(gabaryt|mebl|elektro|opon)|(gabaryt|mebl|elektro|opon)\w* .*(zglos|zamow)/, "Gabaryty odbierają zwykle po zgłoszeniu, najpóźniej dzień wcześniej do 14:00. Zgłoszenie przyjmuje firma odbierająca odpady albo urząd gminy."],
      [/\bblok(u|ach)?\b|wspolnot|altan/, "W bloku śmieci wyrzucasz do altanki, a terminów pilnuje zarządca. W Radomsku pokazujemy też odbiór mebli sprzed bloków: „Mieszkasz w bloku?”."],
      [/nie ma (mojej|mojego|na liscie)|brak\w* (mojej|mojego)|moja wies/, "Są wszystkie gminy powiatu radomszczańskiego oraz Kłomnice i Kruszyna. Sprawdź, czy wybrana jest właściwa gmina, albo dotknij „Wolisz wpisać nazwę?” i podaj początek nazwy."],
      [/skad .*(termin|dane|harmonogram)|aktualn|czy .*pewne/, "Terminy bierzemy z harmonogramów gmin i firm odbierających odpady. Gdy coś się nie zgadza, ważny jest harmonogram ogłoszony przez gminę."]],
    wydarzenia: [
      [/przypomn|kalendarz|powiadom/, "Otwórz wydarzenie i dotknij „Przypomnij”. Trafi do kalendarza w telefonie z alarmem."],
      [/(zapis\w*|ulubion\w*|gwiazdk\w*)/, "Gwiazdka przy wydarzeniu zapisuje je na tym telefonie. Znajdziesz je w zakładce „Zapisane”."],
      [/(zglos|dodac|dodaj|wpisac|opublik|usun)\w* .*(wydarzen|imprez|koncert)|organizuj/, "Dotknij zakładki „Dodaj” i wypełnij formularz. Potrzebny jest link do ogłoszenia organizatora. Błąd lub usunięcie zgłoś na kontakt@radomskolastminute.pl."],
      [/(kup|zarezerw|gdzie)\w* .*bilet|bilet\w* kup/, "Biletów nie sprzedajemy. Otwórz wydarzenie, a zobaczysz szczegóły i link do organizatora."],
      [/odleglos|jak daleko|blisko mnie|w poblizu/, "W zakładce Start ustaw, skąd liczyć odległość. Lokalizacja zostaje w telefonie."],
      [/skad .*(wydarzen|dane|info)/, "Z oficjalnych stron instytucji kultury, sportu i urzędów w Radomsku, Bełchatowie, Piotrkowie i Częstochowie. Szczegóły sprawdź u organizatora."]],
    rozklad: [
      [/na zywo|spozni|opozni|gdzie (jest|jedzie) (autobus|pociag)/, "Pokazuję godziny z rozkładu, a nie położenie na żywo. O opóźnieniach powie przewoźnik."],
      [/(ile|cen|gdzie|jak)\w* .*bilet|bilet\w* (mpk|ulgow|miesieczn|kosztuj)|^bilety$/, "Ceny i rodzaje biletów są w zakładce „Bilety”.", "#bilety=", "Bilety"],
      [/(powrot|z powrotem|wroc)\w* .*pks|pks .*(powrot|wroc)|prywatn\w* bus/, "Nie mamy powrotów PKS Radomsko ani prywatnych busów. Zapytaj o nie przewoźnika."],
      [/\blini[aei]\b/, "Wszystkie linie MPK z trasami są w zakładce „Linie”.", "#linie=", "Linie MPK"],
      [/skad .*(godzin|dane|rozklad)|aktualn/, "To godziny z rozkładów przewoźników. Przed ważną podróżą sprawdź ich komunikaty."]],
    awaria: [
      [/zawor|bezpiecznik|moj dom|zapisz numer|polis/, "W „Mój dom” zapiszesz, gdzie są zawory i bezpieczniki oraz ważne telefony. Dane zostają tylko w tym telefonie.", "#dom", "Mój dom"],
      [/(wazne|wszystkie) numer|spoldzielni|administracj/, "Numery pogotowia, spółdzielni i wodociągów w gminach są w zakładce „Numery”.", "#numery-tel", "Ważne numery"],
      [/urlop|niedostepn|ukry\w* (moj )?wpis|nie odbieram/, "W swoim wpisie wybierz „Niedostępny”. Wpis zniknie z listy, dopóki nie wrócisz na „Dostępny”.", "#konto", "Twój wpis", "f"],
      [/(zmien|popraw|edyt)\w* .*(wpis|telefon|numer|godzin|opis|branz)/, "W swoim wpisie dotknij „Zmień wpis”.", "#konto", "Twój wpis", "f"],
      [/(zmien|zmian)\w* .*hasl/, "W swoim wpisie rozwiń „Zmień hasło”.", "#konto", "Twój wpis", "f"],
      [/(usun|skasow|zlikwid|zrezygn)\w* .*(kont|wpis)/, "W swoim wpisie rozwiń „Usuń konto”. Wpis i konto znikną od razu i nie da się tego cofnąć.", "#konto", "Twój wpis", "f"],
      [/jestem (fachow|hydraul|elektr|slusarz|majstr)|(zostac|dolaczyc|zapisac sie|dodac sie|zarejestr|zaloz)\w*|dodac (moj|swoj|firm)/, "Załóż konto i wpisz telefon, branżę i zasięg. Po sprawdzeniu numeru pokażemy wpis. Bez opłat i prowizji.", "#konto", "Załóż konto"],
      [/(nie pamiet|zapomnial)\w* hasl/, "Napisz na kontakt@radomskolastminute.pl i podaj swój login."],
      [/zalogow|logowan/, "Fachowiec loguje się tutaj. Mieszkańcy nie potrzebują konta.", "#konto", "Zaloguj się"]],
    czynne: [
      [/najbliz|blisko mnie|odleglos|w poblizu/, "W zakładce „Teraz” włącz położenie, a pokażę, co jest najbliżej. Położenie nie wychodzi z telefonu.", "#z-teraz", "Czynne teraz"],
      [/skad .*(dane|godzin)|czy .*pewne|aktualn/, "Apteki: Rejestr Aptek. Lekarz i SOR: strona szpitala. Dentysta: wykaz NFZ. Przed wyjazdem zadzwoń, bo godziny mogą się zmienić."]],
    prad: [
      [/przypomn|powiadom|alarm/, "Wpisz swój adres i dotknij „Sprawdź”. Przy zapowiedzianej przerwie dodasz przypomnienie do kalendarza.", "#z-adres", "Mój adres"],
      [/skad .*(dane|info)|czy .*pewne|aktualn/, "Prąd: wykaz PGE Dystrybucja, pobierany przy każdym otwarciu. Woda i ciepło: aktualności PGK Radomsko. Nagłej awarii nikt nie zapowie."],
      [/wod\w* .*(gmin|wsi|wies)|(gmin|wies|wsi)\w* .*wod/, "Komunikaty o wodzie dotyczą miasta Radomska. W innych gminach zapytaj urząd gminy."]],
    fachowcy: [
      [/(usun|zrezygn|rezygn|anul|wycof|zamkn|odwol|skasow)\w* .*(zlecen|ogloszen|prosb)|zlecen\w* .*(nieaktualn|zalatwion)/, "Otwórz link, który dostałeś po wysłaniu zlecenia, i dotknij „Załatwione, usuń zlecenie”. Bez tego zniknie samo po 14 dniach."],
      [/(dodac|dodaj|wystaw|opisac|zlozyc|wyslac|nowe|napisac)\w* .*zlecen|jak .*zlecen\w* dod/, "Wybierz branżę, opisz pracę i podaj telefon. Fachowcy z tej branży zobaczą zlecenie i oddzwonią. Zniknie po 14 dniach.", "#zlecenie", "Opisz zlecenie"],
      [/kto (widzi|zobaczy|zna)|czy .*(widoczn|widac).*(numer|telefon)|moj\w* (numer|telefon) .*(widoczn|widac)/, "Twój telefon ze zlecenia widzą tylko sprawdzeni fachowcy z wybranej branży i administrator. Telefon we wpisie fachowca jest publiczny."],
      [/(dodac|dodaj|wpisac|wpisz|opublik|wystaw|mam)\w* .*(woln\w* )?(termin|okienk)|jak .*termin\w* dod/, "Wybierz dzień i godziny w „Dodaj wolny termin” i opublikuj. Klient dzwoni prosto do Ciebie.", "#konto", "Dla fachowca", "f"],
      [/(termin\w*|juz) .*zajet|zajet\w* .*termin|(usun|zdjac|skasow)\w* .*termin/, "Przy swoim terminie dotknij „Zajęty”, a zniknie z listy.", "#konto", "Dla fachowca", "f"],
      [/urlop|ukry\w* (moj )?wpis|nie przyjmuj|niedostepn/, "Wyłącz „Widoczny dla klientów”. Po urlopie włącz z powrotem.", "#konto", "Dla fachowca", "f"],
      [/pilne|od reki|na dzis\b/, "Włącz „Przyjmę dziś pilne zlecenie”. Wyłączy się samo o północy.", "#konto", "Dla fachowca", "f"],
      [/zlecenia (od )?(klient)?|(gdzie|pokaz|sa|nowe) .*zlecen/, "Zlecenia od klientów z Twojej branży są w zakładce „Dla fachowca”, pod Twoimi terminami.", "#konto", "Dla fachowca", "f"],
      [/(zmien|popraw|edyt)\w* .*(wpis|telefon|numer|godzin|opis|branz)/, "Na dole zakładki „Dla fachowca” dotknij „Zmień wpis”. Możesz mieć od 1 do 5 branż.", "#konto", "Dla fachowca", "f"],
      [/czeka na sprawdz|(nie widac|nie widza|kiedy pokaz)\w*/, "Nowy wpis najpierw sprawdzamy telefonicznie, dopiero potem widzą go klienci. Terminy możesz dodawać już teraz.", "#konto", "Dla fachowca", "f"],
      [/(usun|skasow|zlikwid|zrezygn|rezygn)\w* .*kont/, "Wpis usuniesz na dole zakładki „Dla fachowca”. Całe konto usuniesz w aplikacji „Mam awarię!”, bo jest wspólne.", "https://awaria.radomskolastminute.pl/#konto", "Mam awarię!", "f"],
      [/(usun|skasow|zrezygn)\w* .*wpis/, "Na dole zakładki „Dla fachowca” dotknij „Usuń mój wpis”.", "#konto", "Dla fachowca", "f"],
      [/jestem (fachow|mechan|hydraul|elektr|majstr|malarz)|(zostac|dolaczyc|zapisac sie|dodac sie|zarejestr|zaloz)\w*|dodac (moj|swoj|firm)|reklam/, "Załóż konto w zakładce „Dla fachowca” i uzupełnij wpis. Zadzwonimy, żeby sprawdzić numer, i pokażemy Cię klientom. Bez opłat i prowizji.", "#konto", "Dla fachowca"],
      [/(nie pamiet|zapomnial)\w* hasl/, "Napisz na kontakt@radomskolastminute.pl i podaj swój login."],
      [/(zmien|zmian)\w* .*hasl/, "Hasło zmienisz w aplikacji „Mam awarię!”, w swoim wpisie. Konto jest wspólne.", "https://awaria.radomskolastminute.pl/#konto", "Mam awarię!", "f"],
      [/zalogow|logowan|wylog/, "Fachowiec loguje się i wylogowuje w zakładce „Dla fachowca”. Klient nie potrzebuje konta.", "#konto", "Dla fachowca"]],
    zguby: [
      [/(usun|zrezygn|rezygn|anul|wycof|zamkn|skasow|popraw|przedluz|zmien)\w* .*(ogloszen|wpis|zguby)|(znalazl|odnalaz)\w* sie|\bsie (znalazl|odnalazl)|juz (jest|wrocil)/, "Otwórz swój link, który dostałeś po wysłaniu ogłoszenia. Oznaczysz nim „Odnalezione”, przedłużysz albo usuniesz ogłoszenie."],
      [/(zgubil|nie mam|gdzie jest|stracil)\w* .*link/, "Napisz na kontakt@radomskolastminute.pl i podaj tytuł ogłoszenia. Bez tego zniknie samo po 30 dniach."],
      [/(dodac|dodaj|wystaw|napisac|zamiesc|nowe)\w* .*ogloszen/, "Wybierz, co się stało, podaj miejsce, datę i telefon. Zdjęcie bardzo pomaga. Bezpłatnie i bez konta.", "#z-dodaj", "Dodaj ogłoszenie"],
      [/(dlaczego|czemu|kiedy|nie) .*(widac|widze|pojawi|ukaze|opublik)/, "Każde ogłoszenie najpierw sprawdzamy, dopiero potem je widać."],
      [/jak dlugo|ile dni|kiedy zniknie|wygasa/, "Ogłoszenie jest widoczne 30 dni. Możesz je przedłużyć swoim linkiem."],
      [/oszust|blik|przelew|zaplac\w* z gory|okup/, "Nie płać z góry za „odnalezienie”. Oszuści dzwonią do osób, które dały ogłoszenie, i proszą o przelew lub kod BLIK."],
      [/schronisk/, 'Schronisko w Radomsku, ul. Spacerowa 118, w godzinach pracy: <a href="tel:+48501272431">501 272 431</a>, <a href="tel:+48515866954">515 866 954</a>.', "#z-corobic", "Co robić?"],
      [/bezdomn|blaka|bezpansk/, 'W Radomsku zgłoś to do Urzędu Miasta: <a href="tel:+48446810000">44 681 00 00</a>. Schronisko przyjeżdża na jego zlecenie. Poza miastem zadzwoń do urzędu swojej gminy.', "#z-corobic", "Co robić?"],
      [/biuro rzeczy|(oddac|zaniesc|zwrocic)\w* .*(rzecz|portfel|klucz|znalez)|dowod|prawo jazdy/, 'Rzeczy przyjmuje Biuro Rzeczy Znalezionych, ul. Leszka Czarnego 22, I piętro, <a href="tel:+48446858925">44 685 89 25</a>. Dowód, kartę lub prawo jazdy oddaj na policję albo do urzędu.', "#z-corobic", "Co robić?"]],
    spacer: [
      [/przerw|dokoncz|innego dnia/, "Możesz przerwać i dokończyć innego dnia. Telefon pamięta, które zagadki są zrobione."],
      [/internet|offline|zasieg/, "Po pierwszym otwarciu spacer działa też bez internetu."],
      [/od nowa|zacznij jeszcze|wyczysc|drugi raz/, "W zakładce „Dla rodzica” dotknij „Zacznij spacer od nowa”.", "#z-pomoc", "Dla rodzica"],
      [/dyplom/, "Po ostatniej zagadce wpisz imię i zapisz dyplom.", "#z-dyplom", "Dyplom"],
      [/\bmap[aey]\b|gdzie (sa|jest) (przystan|zagad)/, "Wszystkie przystanki są w zakładce „Mapa”.", "#z-trasa", "Mapa"],
      [/bezpieczn|sam\w* (isc|pojsc)|ile lat|jaki wiek/, "Dzieci idą z dorosłym, bo trasa przechodzi przez ulice. Zagadki czytajcie dopiero na chodniku."]]
  };
  /* w portalu tylko pytania, które jasno wskazują jedną aplikację */
  function dlaczego() {
    var l = { smieci: ["Znam terminy w Radomsku i 15 gminach", "Telefon przypomni Ci o wywozie", "Powiem, co do którego worka"], wydarzenia: ["Kino, koncerty, teatr i wystawy w jednym miejscu", "Zapiszesz wydarzenie i dodasz je do kalendarza"], rozklad: ["MPK, pociągi i PKS w jednym miejscu", "Zobaczysz też ceny biletów"], awaria: ["Powiem krok po kroku, co robić przy awarii", "Ważne numery są zawsze pod ręką", "Zapiszesz, gdzie są zawory i bezpieczniki"], czynne: ["Od razu widać, która apteka jest otwarta", "Znajdziesz lekarza w nocy i weterynarza"], prad: ["Sprawdzisz zapowiedziane przerwy na swojej ulicy", "Dodasz przypomnienie do kalendarza"], fachowcy: ["Widzisz wolne terminy fachowców", "Opisujesz zlecenie, a fachowcy oddzwaniają"], zguby: ["Dodasz ogłoszenie ze zdjęciem bez konta", "Każde ogłoszenie najpierw sprawdzamy"], spacer: ["8 zagadek w centrum Radomska i dyplom na mecie", "Działa też bez internetu"] }[APKA];
    if (l) return odp("Dlaczego warto?", l.concat(["Za darmo i bez reklam"]).map(function (x) { return k(x); }));
    return odp("Dlaczego warto mieć Radomsko Last Minute?", [k("Wszystko o Radomsku w jednym miejscu", "", "Apteki, śmieci, odjazdy, wydarzenia, awarie"), k("Wolne terminy u fryzjera i kosmetyczki", "", "Zadzwonisz albo zarezerwujesz w aplikacji"), k("Za darmo i bez reklam", "", "Większość rzeczy sprawdzisz bez konta"), k("Zawsze pod ręką", "", "Dodasz do ekranu telefonu, bez sklepu z aplikacjami")], link("https://radomskolastminute.pl/", "Wolne terminy") + link(BAZA + "#aplikacje", "Wszystkie aplikacje"));
  }
  var WARTO = /^(?!.*\bnie\b).*((dlaczego|czemu|po co|czy|co) .*(warto (miec|korzyst|pobra|instal|uzyw|sciagn)|(mam|mialb\w*|powinien\w*|powinnam) (to )?(korzyst|pobra|instal|uzyw|sciagn|miec))|dlaczego warto$|^po co (mi |nam )?(ta |wasza |taka )?aplikacj|\bzalet[ay]?\b|korzysci|co (mi )?(to|ta aplikacja) daje|co to (jest )?(radomsko )?last ?minute)|^(radomsko )?last ?minute( radomsko)?$/;
  var WSPOLNE = [
    [/prywatn|podsluch|nagryw|kto (to )?(slyszy|slucha|widzi moje pyt)|gdzie (ida|trafiaja) (pytani|dane)|moje dane/, "Napisane pytania zostają w Twoim telefonie i nigdzie ich nie zapisujemy. Głos zamienia na tekst przeglądarka, na przykład przez serwery Google lub Apple."],
    [/(ile|czy) .*(aplikacj\w* .*(kosztuj|platn|darmow)|(kosztuj|platn|darmow)\w* .*aplikacj)|czy (to )?(jest )?(platne|darmowe|za darmo)|^ile to kosztuje$|cos kosztuje/, "Nasze aplikacje są darmowe i bez reklam."],
    [/(musz|trzeba|potrzeb)\w* .*(kont|rejestr|zalog)|bez (konta|rejestracji)/, "Nie potrzebujesz konta. Zakładają je tylko fachowcy i salony, a klient dopiero wtedy, gdy rezerwuje wizytę w aplikacji."],
    [/(ciemn|jasn)\w* (tryb|motyw|tlo)|zmien\w* (wyglad|kolor)/, "Aplikacje dopasowują się do ustawień telefonu. Jeśli aplikacja ma przycisk palety, wygląd zmienisz nim na górze ekranu."]
  ];
  function wiedza(q) {
    if (WARTO.test(q)) return dlaczego(); var l = WIEDZA[APKA] || [], i, x, f = fachowiecZalogowany(); if (!APKA || !WIEDZA[APKA]) ["zguby", "fachowcy"].forEach(function (n) { WIEDZA[n].forEach(function (y) { if (/ogloszen|zlecen/.test(q) && y[0].test(q) && y[4] !== "f") l = l.concat([y.slice(0, 2).concat(y[2] && y[2][0] === "#" ? [(n === "zguby" ? U.zguby : U.fach) + y[2], y[3]] : [y[2], y[3]])]); }); });
    for (i = 0; i < l.length; i++) if (l[i][0].test(q)) { x = l[i]; return odp((x[4] === "f" && !f ? WLOG + x[1].charAt(0).toLowerCase() + x[1].slice(1) : x[1]), [], x[2] ? link(x[2][0] === "#" ? location.origin + location.pathname + x[2] : x[2], x[3]) : "", x[4] === "f" && !f ? [] : []); }
    for (i = 0; i < WSPOLNE.length; i++) if (WSPOLNE[i][0].test(q)) return odp(WSPOLNE[i][1]);
    return null;
  }

  /* ---- grzecznościowe wstępy: „chciałbym”, „czy możesz mi powiedzieć”… ---- */
  function bezWst(q) {
    var p, s = q; do { p = s; s = s.replace(/^(a|no|to|ale|hej|czesc|dzien dobry|minutku?|prosze( cie)?|przepraszam|sluchaj)( mi)? (?=\S)/, "").replace(/^(czy )?(mozesz|moglbys|moglabys|potrafisz|umiesz|wiesz)( mi)? (?=\S)/, "").replace(/^(chce|chcialbym|chcialabym|chcialam|chcialem|musze|potrzebuje|interesuje mnie)( sie)? (?=\S)/, "").replace(/^(powiedz|powiedziec|podpowiedz|sprawdz|sprawdzic|zobacz|zobaczyc|dowiedziec sie|wiedziec|pokaz|pokazac|znajdz|znalezc)( mi)? (?=\S)/, ""); } while (s !== p);
    return s;
  }
  /* ---- polecenia dotyczące poprzedniej odpowiedzi ---- */
  var LAST = null;
  function wyjmij(sel) { if (!LAST) return []; var d = document.createElement("div"); d.innerHTML = LAST.h; return [].map.call(d.querySelectorAll(sel), function (x) { return x.outerHTML; }).filter(function (x, i, l) { return l.indexOf(x) === i; }); }
  function polecenie(q) {
    var a, d;
    if (/^(to )?(zrob|zrobic|zalatw|zalatwic|umow|zadzwon|zadzwonic|zamow|zglos)( to| tam| do nich| mnie)?( za mnie| dla mnie)?$/.test(q)) { a = wyjmij("a.mk-tel, a.mk-link").slice(0, 4); return a.length ? odp("Tego nie zrobię za Ciebie, ale wystarczy jedno dotknięcie:", [], '<div class="mk-dol">' + a.join("") + "</div>") : odp("Powiedz, czego potrzebujesz, na przykład:", [], "", start()); }
    if (/^(otworz|pokaz|przejdz|wejdz|wiecej|dalej)( to| tam| aplikacje| wiecej| wszystk\w*)?$/.test(q)) { a = wyjmij("a.mk-link").slice(0, 2); if (a.length) return odp("Proszę:", [], a.join("")); }
    if (/^(podaj |jaki (to |jest )?)?(numer|telefon)( do nich| telefonu)?$/.test(q)) { a = wyjmij('a[href^="tel:"]').slice(0, 4); if (a.length) return odp("Dotknij, żeby zadzwonić:", [], '<div class="mk-dol">' + a.join("") + "</div>"); }
    if (/^(powtorz|jeszcze raz|co mowiles)$/.test(q) && LAST) return LAST;
    if (/^(zapamietaj|zapisz)( (moj|ten|to))?( adres)?$/.test(q)) {
      a = wyjmij("[data-zap]")[0]; if (a) { d = document.createElement("div"); d.innerHTML = a; var ad = JSON.parse(d.firstChild.dataset.zap); A.zapamietaj(ad); return odp("Zapamiętane na tym telefonie: <b>" + e(gdzie(ad)) + "</b>."); }
      if (/^(smieci|prad|aplikacje)?$/.test(APKA || "")) return czekaj("smieci", "Podaj ulicę i numer, na przykład „Reymonta 12”. Potem dotknij „Zapamiętaj ten adres”.");
    }
    if (/^(zmien|zmienic|popraw|inny|nowy|podaj)( moj| nowy| inny)? adres$/.test(q)) return czekaj("smieci", "Podaj nową ulicę i numer. Potem dotknij „Zapamiętaj ten adres”.");
    return null;
  }

  /* literówki: jedno złe, brakujące, dodatkowe albo przestawione znaki w ważnych słowach */
  var SLOWA = "apteka apteki lekarz dentysta weterynarz smieci wywoz gabaryty popiol pociag autobus fryzjer kosmetyczka paznokcie masaz koncert wystawa spektakl wydarzenia weekend mechanik hydraulik elektryk remont szpital awaria kaloryfer spacer kalorie zaginal zgubilem".split(" ");
  function blisko(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false; var i = wsp(a, b); if (i === a.length && i === b.length) return true;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  function popraw(q) { return q.split(" ").map(function (x) { if (x.length < 5) return x; for (var i = 0; i < SLOWA.length; i++) if (SLOWA[i].length > 4 && blisko(x, SLOWA[i])) return SLOWA[i]; return x; }).join(" "); }
  function temat(q) { for (var i = 0; i < TEMATY.length; i++) if (TEMATY[i][1].test(q)) return TEMATY[i]; return null; }

  /* ---- rozmowa ---- */
  var OST = null, CZEKA = null;
  function czekaj(t, tx, ul, f) { CZEKA = { t: t, u: ul || "", f: f ? " " + f[0] : "" }; return odp(tx); }
  function wgId(id) { return TEMATY.filter(function (x) { return x[0] === id; })[0]; }
  var PILNE = 8; /* pierwsze tematy to zagrożenie życia: zawsze najpierw i na całym zdaniu, bez skracania */
  function odpowiedz(tekst) { return odpowiedz0(tekst).then(function (o) { if (o && !o.c) LAST = o; return o; }); }
  /* ---------- MINUTEK O SOBIE (v32, tylko w portalu): żartobliwa historia w odcinkach; reaguje na całe, krótkie pytania o kotka ---------- */
  var JA_N = {}, JA_H = [
    "Od małego byłem spóźniony. Rodzeństwo wyszło z koszyka równo o dwunastej, a ja minutę później. Dlatego jestem Minutek i od tamtej pory pilnuję, żeby żadna minuta się nie zmarnowała. 🐾",
    "Pewnego dnia zajrzałem przez szybę do salonu w Radomsku. Stał tam pusty, ciepły fotel, więc wskoczyłem i zasnąłem. Obudził mnie krzyk: „Klient odwołał, a fotel zajął kot!”.",
    "Za oknem ktoś rozpaczliwie szukał wolnego terminu, więc miauknąłem na oboje. Pięć minut później klient był ostrzyżony, a ja dostałem miskę śmietanki. Tak zacząłem pracę w Last Minute Radomsko.",
    "Wieść się rozniosła. Sąsiadka zapytała o otwartą aptekę, sąsiad o wywóz śmieci, a pani na przystanku o pociąg. Kot nie umie odmawiać, zwłaszcza gdy drapią za uchem.",
    "Dlatego dziś pilnuję wszystkich naszych aplikacji naraz. Pensję biorę w głaskach. Mam tylko jedną słabość: nadal nie umiem przejść obojętnie obok pustego fotela. 😺"
  ], JA_Z = [
    "Dlaczego kot nigdy nie spóźnia się na autobus? Bo czeka na przystanku od wczoraj. I śpi. 😹",
    "Poprosiłem fryzjera, żeby tylko podciął końcówki. Pilnuję teraz ogona. 🙀",
    "Pytasz, kiedy śmieci? Ja pytam, kiedy karton. Karton to nie odpad, karton to mieszkanie. 😼",
    "Byłem na masażu. Pani masowała, ja mruczałem, a sąsiedzi pytali, kto uruchomił kosiarkę. 😹",
    "Dlaczego kot siada na klawiaturze? Bo słyszał, że w tej aplikacji jest mysz. 🖱️",
    "Człowiek pyta: „Kto zrzucił kubek?”. Odpowiadam: grawitacja. Ja byłem tylko świadkiem. ☕",
    "Zapisałem się na jogę. Znam już dwie pozycje: „śpiący kot” i „śpiący kot po drugiej stronie”. 🧘",
    "Weterynarz zalecił mi więcej ruchu. Od dziś ziewam na stojąco. 🥱",
    "Ile kotów trzeba, żeby wkręcić żarówkę? Żadnego. My widzimy w ciemności. 💡",
    "Sąsiad ma psa, który przynosi gazetę. Ja przynoszę wieści: miska jest pusta. Znowu. 📰",
    "Mój człowiek mówi, że jestem rozpieszczony. Kazałem mu to powtórzyć przy podawaniu kolacji. 😹",
    "Złapałem czerwoną kropkę! A nie, uciekła. Dam znać, trzymajcie kciuki. 🔴",
    "Fryzjer zapytał: „Przedziałek na środku?”. Powiedziałem, że wystarczy, jak nie ruszy wąsów. 💈",
    "Co mówi kot, gdy pociąg się spóźni? Nic. Obraca się na drugi bok, bo peron jest ciepły. 🚆",
    "Dzwonię do Fachowców: „Dzień dobry, drzwi do lodówki są za ciężkie dla kota”. Rozłączyli się. Zawodowcy. 🧊",
    "Mam dziewięć żyć i w każdym zapomniałem, po co wszedłem do kuchni. 🐈"
  ];
  /* v33: kocie historie, każda o jednej aplikacji z portalu: [słowa w pytaniu, tekst]. Bez świąt, urodzin, imienin, polityki i religii. */
  var JA_O = [
    [/smiec|kosz|wywoz|karton/, "Co jakiś czas wielki warczący potwór zjada z naszej ulicy wszystkie worki. Ludzie sami mu je wystawiają, i to o świcie! Długo myślałem, że to okup. Potem zajrzałem do „Kiedy wywóz?” i okazało się, że potwór ma grafik. Bardzo porządny potwór. Tylko kartonów mu nie oddam, bo ja w nich mieszkam. 📦"],
    [/pociag|autobus|przystan|dworz|odjazd|mpk/, "Usiadłem na dworcu w Radomsku i patrzyłem na ludzi. Biegną, sapią, machają do pociągu, a pociąg nie odmachuje. Potem stoją i mówią słowa, których kot nie powtórzy. A wystarczyło sprawdzić „Kiedy odjazd?” i wyjść minutę wcześniej. Wiem, co mówię, sam jestem Minutek. 🚆"],
    [/aptek|czynne|sklep|otwart/, "Kot stoi pod drzwiami i miauczy, aż ktoś otworzy. Człowiek stoi pod zamkniętą apteką i szarpie klamkę. Obie metody sprawdziłem i moja jest skuteczniejsza. Ale od kiedy mam „Czynne teraz”, w ogóle nie miauczę. Najpierw patrzę, co jest otwarte, a dopiero potem wstaję z kanapy. 😼"],
    [/fryzj|salon|barber|termin u|last minute/, "Ludzie płacą, żeby ktoś im umył głowę, uczesał i pogłaskał. Ja mam to za darmo i jeszcze narzekam. Raz wskoczyłem w Radomsku na wolny fotel u fryzjera. Pani spytała: „Na kiedy pan umówiony?”. Od tamtej pory pilnuję wolnych terminów w Last Minute Radomsko, żeby żaden fotel nie był smutny. 💈"],
    [/wydarz|koncert|kino|imprez|teatr/, "Poszedłem na koncert, bo w „Wydarzeniach” było napisane „wstęp wolny”. Wszedłem bardzo wolno, dostojnie, z uniesionym ogonem. Usiadłem na środku i zaśpiewałem swoją arię z trzeciej w nocy. Publiczność wstała! Potem wstał też ochroniarz. Artysta nigdy nie jest rozumiany we własnym mieście. 🎤"],
    [/talerz|jedzen|obiad|misk|wod[aey]\b/, "Ludzie mają szklankę, dzbanek i kran, a zapominają się napić. Ja mam jedną miskę, a i tak piję z cudzej szklanki, bo smakuje przygodą. Dlatego lubię „Talerzyk”: przypomni Ci o wodzie. A jeśli szklanka stoi na brzegu stołu, to przypomnę ja. Łapą. 🥛"],
    [/awari|kran|cieknie|hydraul/, "O północy zaczął kapać kran. Dla mnie to był teatr: kap, łapa, kap, łapa. Dla mojego człowieka tragedia w trzech aktach. Biegał z garnkiem i pytał „do kogo dzwonić?”, a ja usiadłem na telefonie, żeby było ciekawiej. W końcu otworzył „Mam awarię!” i znalazł numer. Kran naprawiony, teatr zamknięty. 🚰"],
    [/spacer|zabytk|zwiedz|park/, "Ludzie chodzą na spacer z psem. Pies ciągnie w lewo, człowiek w prawo i nazywają to odpoczynkiem. Ja wymyśliłem „Spacer z Minutkiem”: idziesz po Radomsku od miejsca do miejsca, a ja opowiadam. Bez smyczy. Raz próbowali założyć smycz mnie. Leżałem na chodniku czterdzieści minut. Wygrałem. 🐾"],
    [/prad|swiatl|ciemno/, "Kiedyś w całym domu zgasło światło. Człowiek chodził z rękami do przodu i kopnął każdy mebel po kolei. Ja widziałem wszystko, siedziałem na szafie i nie powiedziałem ani słowa. Rano pokazałem mu „Brak prądu lub wody”. Teraz o planowanych przerwach wie wcześniej. Trochę szkoda, bo to był świetny seans. 🔦"],
    [/fachow|remont|malarz|majster/, "Przyszedł fachowiec z „Fachowców” naprawić drzwi. Powiedziałem mu, że drzwi są dobre, tylko zawsze jestem po złej stronie. Zapytał, po której chcę być. Po tej drugiej. Otworzył. To teraz po tamtej. Po godzinie zamontował klapkę dla kota. Pięć gwiazdek! Nie używam jej, ale liczy się gest. 🚪"],
    [/zgub|znalaz|zaginio|klucz/, "Ludzie bez przerwy gubią klucze. Szukają w kurtce, w torbie, w lodówce. Ja wiem, gdzie są: pod kanapą, bo sam je tam wepchnąłem. Leżą obok trzech gumek do włosów i jednej skarpetki. A gdy coś zginie na mieście, najlepiej dać ogłoszenie w „Zgubach i zwierzakach”. Pod całe Radomsko się nie zmieszczę. 🔑"],
    [/kilowat|rachun|licznik|grzejnik|kaloryfer/, "Mój człowiek chodził po domu i gasił światła, bo „Kilowatek” policzył mu, ile kosztuje prąd. Przy mnie się zatrzymał. Leżę, grzeję kolana, mruczę całą dobę i nie mam wtyczki. Zapytał, ile kilowatów biorę. Zero! Płaci się w głaskach, z góry, i nie wystawiam faktury. ⚡"],
    [/pamietnik|zapomn|kalendarz|przeglad/, "Mój człowiek zapisuje w „Pamiętniku terminów”, kiedy kończy się przegląd auta i ubezpieczenie. Ja też mam pamiętnik. Poniedziałek: spałem. Wtorek: spałem, ale z drugiej strony. Środa: miska pusta od czterech minut, skandal! Czwartek: patrz poniedziałek. On musi pamiętać o wszystkim. Ja tylko o kolacji. 📔"]
  ], JA_S = [
    "Ludzie wstają, gdy zadzwoni telefon. Koty wstają, gdy zadzwoni miska. Każdy ma swój system, ale nasz ma lepsze menu. 🐟",
    "Człowiek mówi „jeszcze pięć minut” i śpi godzinę. Ja mówię „jeszcze godzina” i śpię do kolacji. Przynajmniej jestem uczciwy. 😴",
    "Ludzie kupują kotu drapak za sto złotych, a sobie kanapę za trzy tysiące. Potem się dziwią, że wybrałem lepszą jakość. 🛋️",
    "Zauważyłem, że ludzie na przystanku patrzą w telefon, a nie w niebo. A tam gołębie dają codziennie darmowy pokaz! Radomskie są wyjątkowo bezczelne. 🐦",
    "Człowiek chowa się przed deszczem pod parasolem. Kot chowa się w domu i patrzy na człowieka z parasolem. Kto tu kogo hoduje? ☔",
    "Ludzie mówią, że nic nie robię. Nieprawda. Pilnuję parapetu. Czy ktoś go ukradł? No właśnie. 😼",
    "Człowiek robi porządki, żeby nic nie leżało na podłodze. Ja robię porządki, żeby nic nie leżało na stole. Razem jesteśmy bardzo skuteczni. 🧹",
    "Gdy człowiek się spieszy, wkłada buty w biegu i szuka kluczy. Gdy kot się spieszy, przeciąga się, ziewa i zmienia zdanie. Polecam. 🐾",
    "Ludzie zapraszają się na kawę, a potem jej nie piją, bo gadają. Kot przychodzi na głaskanie i jest głaskanie. Szanujmy swój czas. ☕"
  ];
  /* następna z listy; miejsce pamięta telefon, więc przy kolejnej wizycie są nowe */
  function jaKol(n, l) { var i = 0; try { i = +localStorage.getItem("mk_" + n) || 0; localStorage.setItem("mk_" + n, (i + 1) % l.length); } catch (x) { return jaNast(n, l); } return l[i % l.length]; }
  function jaOpow(q) { var w = q ? JA_O.filter(function (x) { return x[0].test(q); })[0] : null; return odp((w || jaKol("hist", JA_O))[1], [], "", ["Jeszcze jedna historia", "Opowiedz żart", "Co myślisz o ludziach?"]); }
  function jaNast(n, l) { var i = JA_N[n] || 0; JA_N[n] = (i + 1) % l.length; return l[i]; }
  function jaHist(od) { if (od != null) JA_N.h = od; var i = JA_N.h || 0; if (i >= JA_H.length) { JA_N.h = 0; return odp("To już cała moja historia. Następny odcinek napiszemy razem: Ty pytasz, a ja szukam.", [], "", ["Opowiedz historię", "Opowiedz żart"]); } JA_N.h = i + 1; return odp(JA_H[i], [], "", i < JA_H.length - 1 ? ["Co było dalej?"] : ["Opowiedz historię", "Opowiedz żart"]); }
  var JA = [
    [/^((opowiedz|powiedz|znasz|dawaj|masz|chce|poprosze)( mi)?( jakas| inna| nowa| kolejna| ciekawa| zabawna| smieszna| kocia| dobra)* (histori\w*|bajk\w*|opowies\w*|opowiad\w*|przygod\w*)|(jeszcze )?(jedna|inna|kolejna|nastepna|nowa)( kocia)? (histori\w*|bajk\w*|opowies\w*)|(kocia )?(histori\w*|bajk\w*|opowies\w*)|(opowiedz|powiedz)( mi)? cos( smiesznego| ciekawego| zabawnego| wesolego)?)$/, function () { return jaOpow(); }],
    [/^(opowiedz|powiedz|znasz)( mi)?( jakas)? (cos|histori\w*|bajk\w*|opowies\w*) (o|z) \w+( \w+)?$/, function (q) { return / (sobie|swoj\w*|tobie)\b/.test(q) || !JA_O.some(function (x) { return x[0].test(q); }) ? null : jaOpow(q); }],
    [/^(co (ty )?(sadzisz|myslisz|powiesz) o (ludziach|swiecie|nas|radomsku|czlowieku|psach)|(opowiedz|powiedz)( mi)? cos o (ludziach|swiecie)|(jak )?(widzisz|oceniasz) (ludzi|swiat|nas)|jacy sa ludzie|(jakas |opowiedz |powiedz )?(kocia madrosc|kocie madrosci|madrosc dnia|zlota mysl)|jeszcze jedna( madrosc| mysl)?)$/, function () { return odp(jaKol("mysl", JA_S), [], "", ["Jeszcze jedna mądrość", "Opowiedz historię", "Opowiedz żart"]); }],
    [/^((a )?(jak|co) (sie masz|tam|u ciebie( slychac)?|slychac( u ciebie)?|leci|ci (sie zyje|mija dzien)|samopoczucie|zdrowko)|wszystko (dobrze|w porzadku|ok)( u ciebie)?|jak dzien|jak zyjesz)( dzis(iaj)?)?$/, function () { return odp(jaNast("m", ["Mruczę, czyli świetnie! Drzemka zaliczona, wąsy ułożone, mogę szukać. A Ty jak się masz? 😺", "Puszyście, dziękuję! Od rana pilnuję aplikacji i tylko raz zasnąłem na klawiaturze. 🐾", "Jak kot na ciepłym parapecie, czyli doskonale. W czym pomóc?"]), [], "", ["Powiedz coś o sobie", "Co potrafisz?"]); }],
    [/^((kim|kto|co) (ty )?(wlasciwie )?(jestes|ty jestes|ty)( ty)?|kim jest minutek|przedstaw sie|jak (masz na imie|sie nazywasz|ci na imie)|(powiedz|opowiedz|napisz)( mi)?( cos| troche| wiecej)? o sobie|cos o sobie)$/, function () { return odp("Jestem Minutek, rudy kotek z Radomska. Znajdę otwartą aptekę, wywóz śmieci, pociąg, wydarzenie albo wolny termin u fryzjera. Lubię ciepłe fotele, punktualność i drapanie za uchem. A jak tu trafiłem? To dłuższa historia…", [], "", ["Opowiedz swoją historię", "Co potrafisz?"]); }],
    [/^((opowiedz|powiedz|jaka jest|znasz)( mi)?( o)? (swoja|twoja|swojej|twojej) histori\w*|(opowiedz )?(jeszcze raz )?od poczatku|skad (ty )?(sie (tu )?(wziales|wzioles)|jestes|pochodzisz)( minutku)?|jak (tu|sie tu) (trafiles|znalazles)|twoja historia|(dlaczego|czemu|skad)( masz| sie)?( na)?( imie| nazywasz( sie)?| nazwa)( sie)?( minutek)?)$/, function () { return jaHist(0); }],
    [/^((i |a )?co (bylo|stalo sie|sie stalo) (dalej|potem|pozniej)|opowiadaj( dalej)?|opowiedz (dalej|jeszcze|wiecej))$/, function () { return jaHist(); }],
    [/^((opowiedz|powiedz|znasz|dawaj|jeszcze( jeden)?|masz)( mi)?( jakis| jakies)?( dobry| smieszny)? (zart\w*|dowcip\w*|kawal\w*)|rozsmiesz mnie|nudzi mi sie|nudze sie|zart|jeszcze jeden)$/, function (q) { return odp(jaKol("zart", JA_Z), [], "", [/^nud/.test(q) ? "Co robić w weekend?" : "Jeszcze jeden żart", "Opowiedz historię"]); }],
    [/^(ile (ty )?masz lat|w jakim jestes wieku|kiedy (sie )?(urodziles( sie)?|masz urodziny))$/, function () { return odp("W kocich latach liczę tylko minuty, a tych mam mnóstwo. Dokładnie nie powiem, bo koty nie zdradzają wieku. 😼", [], "", ["Opowiedz swoją historię"]); }],
    [/^(gdzie (ty )?(mieszkasz|jestes|spisz)|masz dom)$/, function () { return odp("Mieszkam w tych aplikacjach, a sercem w Radomsku. Najlepiej śpi mi się na wolnym fotelu, dopóki ktoś go nie zarezerwuje. 🐾", [], "", ["Opowiedz swoją historię"]); }],
    [/^(co (ty )?(lubisz|jesz|lubisz jesc)( najbardziej| robic)?|(jestes|nie jestes) glodny|chcesz (jesc|mleka|rybke))$/, function () { return odp("Lubię rybkę, śmietankę i ciepłe fotele. Najbardziej jednak lubię, gdy znajdziesz to, czego szukasz. 🐟", [], "", ["Opowiedz żart"]); }],
    [/^(czy )?(ty )?jestes (prawdziwym )?(kotem|kotkiem|kot|kotek)$/, function () { return odp("Tak, rudym i bardzo punktualnym! Tyle że mieszkam w aplikacji, więc naprawdę jestem programem. Mruczę za to szczerze. 😺", [], "", ["Opowiedz swoją historię"]); }],
    [/^(czy )?(ty )?jestes (prawdziwy|czlowiekiem|robotem|sztuczna inteligencja|programem)$/, function () { return odp("Jestem kotkiem z aplikacji, czyli programem. Szukam odpowiedzi w naszych aplikacjach, nie jestem sztuczną inteligencją.", [], "", ["Co potrafisz?"]); }],
    [/^(co (ty )?(teraz )?robisz( teraz)?|(czy )?(ty )?spisz|obudz sie|pobudka)$/, function () { return odp("Jednym okiem drzemię, drugim pilnuję aplikacji. Już jestem cały dla Ciebie! 😺", [], "", ["Co potrafisz?", "Powiedz coś o sobie"]); }],
    [/^((czy )?(ty )?(mnie )?(lubisz|kochasz)( mnie)?|(kocham|lubie|uwielbiam) cie|(jestes )(slodki|fajny|sliczny|uroczy|super|kochany|ladny)|dobry kotek|glaszcze( cie)?|glask\w*)$/, function () { return odp("Mrrr… to się nazywa miła wiadomość! 😻 Ogon mi się sam podniósł.", [], "", ["Opowiedz żart", "Co potrafisz?"]); }],
    [/^(czy )?(ty )?masz (dziewczyne|zone|rodzine|rodzenstwo|dzieci|przyjaciol|kolegow)$/, function () { return odp("Mam liczne rodzeństwo, wszyscy starsi ode mnie o minutę. A przyjaciół mam w całym Radomsku. 🐾", [], "", ["Opowiedz swoją historię"]); }]
  ];
  function oMnie(q) { if (APKA && APKA !== "aplikacje") return null; q = q.replace(/^((czesc|hej|hejka|witaj|witam|siema|dzien dobry|dobry wieczor|halo|ok|no|minutku|minutek|kotku|kotek) )+/, "").replace(/ (minutku|kotku|kocie|kiciu|prosze)$/, ""); for (var i = 0; i < JA.length; i++) if (JA[i][0].test(q)) { var r = JA[i][1](q); if (r) return r; } return null; }
  var KRYZ = /nie chc\w*( mi)?( sie)?( juz| dalej| tak)* zyc|zyc( mi)?( sie)? nie chc|odechcia\w*( mi)?( sie)? zyc|nie mam( juz)? (sil\w*|po co|ochot\w*|checi|dla kogo)( juz| dalej)?( zyc| do zycia)|(mam|mialem|mialam) dos[cy]\w* zycia|zycie nie ma( juz)? sensu|(zrobic|robie|zrobie) sobie krzywd|skrzywdzic sie|(lepiej|zeby|wolalbym|wolalabym)( by| zeby)? mnie nie bylo|nie chc\w* (juz )?(istniec|sie (juz )?budzic)/,
    RATU = /(bol\w*|ucisk\w*|uciska|klucie|kluje|piecze|pieczenie|sciska\w*|scisk)( \w+){0,2} (w|za) (klat\w*|mostk\w*|serc\w*)|bol\w*( mnie| go| ja)? serce|serce( \w+)? (boli|kluje)|(nie moge|nie moze) zlapac (tchu|oddechu)|brakuje (mi |jej |mu )?(tchu|powietrza)/;
  function odpowiedz0(tekst) {
    var q = norm(tekst), T = temat(q), c = CZEKA, w; CZEKA = null;
    if (KRYZ.test(q)) { OST = null; return Promise.resolve(kryzys()); }
    if (RATU.test(q) && !/\b(psa|pies|kota|kotu|psu)\b/.test(q)) { OST = null; return Promise.resolve(ratunek()); }
    if (T && TEMATY.indexOf(T) < PILNE) { OST = null; return T[2](q); }
    var ja = oMnie(q); if (ja) { OST = null; return Promise.resolve(ja); }
    q = bezWst(q) || q; if (!(c && /\d/.test(q))) { if ((w = polecenie(q))) return Promise.resolve(w); if ((w = wiedza(q))) { OST = null; return Promise.resolve(w); } } T = temat(q);
    if (!T) { var p = popraw(q); if ((T = temat(p))) q = p; }
    /* odpowiedź na moje pytanie o adres albo numer */
    if (c && !T && (/\d/.test(q) || (q.split(" ").length < 4 && !/\b(gdzie|kto|ile|jak|czy|co|kup\w*)\b/.test(q)))) { var pe = c.u ? norm(c.u) + " " + q.replace(/^(nr|numer) /, "").replace(/^(\d+) ([a-z])$/, "$1$2") : q; OST = { t: c.t, q: "" }; return wgId(c.t)[2](pe + c.f); }
    /* dopytanie: „a jutro?”, „a do Łodzi?”, „a na Miłej 5?” */
    if (!T && OST && q.split(" ").length <= 6) {
      var bez = OST.q.replace(/\b(pojutrze|jutro|dzis|dzisiaj|teraz|weekend|sylwestra|niedziel\w*|poniedzial\w*|wtor\w*|srod\w*|czwart\w*|piat\w*|sobot\w*|w|we)\b/g, " ").replace(/\s+/g, " ").trim(), tm = wgId(OST.t);
      if (/^(apteka|terminy|wydarzenia|odjazdy)$/.test(OST.t) && dzienZ(q) && !/ do | z /.test(" " + q + " ")) { q = bez + " " + q; OST = { t: OST.t, q: q }; return tm[2](q); }
      if (OST.t === "wydarzenia" && MIA.some(function (x) { return x[1].test(q); })) { q = OST.q + " " + q; OST.q = q; return tm[2](q); }
      if (OST.t === "odjazdy" && /^(a |i )?(do|z|ze) /.test(q)) { OST.q = q; return tm[2](q); }
      if (/^(smieci|prad)$/.test(OST.t) && (/\d|^(a |i )?(na|w|we|dla|ul|ulica) /.test(q) || q.split(" ").length < 3) && szukajAdresu(q)) return tm[2](q);
    }
    if (!T) {
      var ad = szukajAdresu(q); if (ad && !ad.bez && /\d/.test(q) && ad.l.length === 1) return Promise.resolve(odp("Co sprawdzić dla adresu <b>" + e(ad.l[0].n + (ad.nr ? " " + ad.nr : "")) + "</b>?", [], "", [{ t: "Wywóz śmieci", q: "Śmieci " + ad.l[0].n + " " + ad.nr }, { t: "Przerwy w prądzie", q: "Prąd " + ad.l[0].n + " " + ad.nr }]));
      var nie = odp("Tego jeszcze nie wiem. Spróbuj krócej albo wybierz:", [], "", start());
      return q && q.split(" ").length < 4 && (OGOLNE || APKA === "wydarzenia") ? wydarzenia(q, true).then(function (o) { return o || nie; }) : Promise.resolve(nie);
    }
    OST = T[0] ? { t: T[0], q: q } : null; return T[2](q);
  }

  /* ---- okno (w „shadow DOM”, żeby style aplikacji się nie mieszały) ---- */
  var STYL = ":host{all:initial;font-family:Poppins,system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif}*{box-sizing:border-box}[hidden]{display:none!important}.mk{--p1:#4c1d95;--p2:#7c3aed;--pink:#db2777;--or:#f97316;--gold:#fde047;--bg:#f6f3fb;--ink:#1e1b2e;--mut:#5f5a75;--line:#e7e2f1;font-size:16px;line-height:1.5}button,input{font-family:inherit}\n.mk{width:min(100vw,460px);max-width:none;height:min(720px,92vh);max-height:none;margin:auto;padding:0;border:0;border-radius:24px;background:var(--bg);color:var(--ink);overflow:hidden;box-shadow:0 24px 70px rgba(20,5,50,.45)}\n.mk[open]{display:flex;flex-direction:column}\n.mk::backdrop{background:rgba(25,10,55,.6)}\n.mk-g{display:flex;align-items:center;gap:10px;padding:8px 8px 0 16px;background:linear-gradient(120deg,var(--p1),var(--p2) 70%,var(--pink));color:#fff;font-size:1.12rem}\n.mk-g img{align-self:flex-end;width:36px;height:auto}\n.mk-g b{flex:1}\n.mk-x{width:48px;height:48px;border:0;border-radius:50%;background:none;color:#fff;font-size:1.15rem;cursor:pointer}\n.mk-l{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px;display:flex;flex-direction:column;gap:12px;position:relative}\n.mk-b{max-width:94%;border-radius:20px;padding:11px 14px;line-height:1.4;overflow-wrap:anywhere}\n.mk-b.on{align-self:flex-start;background:#fff;border:1px solid var(--line);border-bottom-left-radius:6px;min-width:120px}\n.mk-b.ja{align-self:flex-end;background:var(--p1);color:#fff;border-bottom-right-radius:6px}\n.mk-b p{margin:0}.mk-b p+p{margin-top:10px}\n.mk-b ul{list-style:none;margin:8px 0 0;padding:0}\n.mk-k{padding:10px 0;border-top:1px solid var(--line)}\n.mk-k b{display:block;font-size:1rem}.mk-k small{display:block;color:var(--mut);font-size:.88rem}\n.mk-st{float:right;margin:0 0 2px 10px;padding:2px 10px;border-radius:99px;background:#efeaf8;color:var(--p1);font-size:.83rem;font-weight:700}\n.mk-st.tak{background:#d9f5e3;color:#0b5a2d}.mk-st.moze{background:#fff0c2;color:#6b4300}.mk-st.nie{background:#eeedf2;color:#565168}\n.mk-w a{display:block;color:inherit;text-decoration:none}\n.mk-dol{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}\n.mk-tel{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:99px;background:#12733a;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap}\n.mk-uw{margin-top:10px!important;padding:9px 12px;border-radius:12px;background:#fff6dc;color:#4f3500;font-size:.88rem}\n.mk-uw .mk-tel{min-height:34px;padding:0 11px;margin-left:3px;font-size:.88rem}\n.mk-uw a:not(.mk-tel){color:#4f3500;font-weight:700;display:inline-block;padding:4px 2px}\n.mk-link{display:flex;align-items:center;min-height:44px;margin-top:4px;color:var(--p1);font-weight:700;text-decoration:none}\n.mk-dol .mk-link{margin:0}\n.mk-zap{display:block;min-height:44px;margin-top:10px;padding:0 14px;border:1px solid var(--p2);border-radius:99px;background:#fff;color:var(--p1);font:inherit;font-weight:700;cursor:pointer}\n.mk-c{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}\n.mk-c button{min-height:44px;padding:6px 15px;border:0;border-radius:99px;background:#efeaf8;color:var(--p1);font:inherit;font-weight:700;font-size:.93rem;text-align:left;cursor:pointer}\n.mk-pr{color:var(--mut);font-size:.82rem}\n.mk-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line)}\n.mk-f input{flex:1;min-width:0;height:50px;padding:0 17px;border:1.5px solid #8d85a5;border-radius:99px;background:#fff;color:var(--ink);font:inherit;font-size:1rem}\n.mk-f button svg{flex:none;border-radius:50%;background:#fde047;fill:#3b0764}.mk-f button{flex:none;padding:0 0 0;border:0;background:none;cursor:pointer}.mk-f button svg{display:block;width:50px;height:50px;padding:12px}\n.mk-kr{display:inline-flex;gap:5px;padding:5px 0}.mk-kr i{width:8px;height:8px;border-radius:50%;background:var(--p2);animation:mkkr 1s infinite alternate}.mk-kr i:nth-child(2){animation-delay:.2s}.mk-kr i:nth-child(3){animation-delay:.4s}\n@keyframes mkkr{from{opacity:.25}to{opacity:1}}\n.mk-uk{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n.mk :focus-visible{outline:3px solid var(--or);outline-offset:2px}\n@media(max-width:639px){.mk{width:100%;height:100dvh;margin:0;inset:0;border-radius:0}}\n@media(prefers-reduced-motion:reduce){.mk-kr i{animation:none}}\n.mk-f .mk-mik svg{background:#efeaf8;color:var(--p1);fill:currentColor}.mk-f .mk-mik.rec svg{background:#c81e3a;color:#fff;animation:mkmik 1s infinite alternate}@keyframes mkmik{from{box-shadow:0 0 0 0 rgba(200,30,58,.45)}to{box-shadow:0 0 0 7px rgba(200,30,58,.12)}}@media(prefers-reduced-motion:reduce){.mk-f .mk-mik.rec svg{animation:none}}.mk-f input{padding:0 14px}.mk-w .mk-st{float:none;display:inline-block;margin:0 0 4px}\n";
  var GOSP = document.createElement("div"); KORZEN = GOSP.attachShadow({ mode: "open" });
  KORZEN.innerHTML = "<style>" + STYL + ".mk-f .mk-ap svg{background:#efeaf8;color:var(--p1);fill:none}.mk-f{gap:6px}.mk-fo{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:6px 16px;border-radius:99px;background:var(--p1);color:#fff;font-weight:700;cursor:pointer}.mk-fo+.mk-fo{background:#efeaf8;color:var(--p1)}.mk-fo svg{width:24px;height:24px;flex:none}.mk-fo input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.mk-fo input::file-selector-button{cursor:pointer}.mk-fo:focus-within{outline:3px solid var(--or);outline-offset:2px}.mk-b.ja img{display:block;max-width:150px;max-height:150px;border-radius:12px}" + (window.MINUTEK_FOTO ? "@media(max-width:350px){.mk-f{padding-left:8px;padding-right:8px}.mk-f button svg{width:44px;height:44px;padding:10px}.mk-f input{height:44px}}" : "") + '</style><dialog class="mk" id="mk" aria-label="Zapytaj Minutka"><div class="mk-g"><img src="' + BAZA + 'minutek-stoi.webp" alt="" width="34" height="48"><b>Zapytaj Minutka</b><button type="button" class="mk-x" aria-label="Zamknij">✕</button></div><div class="mk-l" id="mkL" role="log" aria-live="polite" tabindex="0" aria-label="Rozmowa"></div><form class="mk-f"><input id="mkQ" type="text" enterkeyhint="send" autocomplete="off" maxlength="160" aria-label="Twoje pytanie" placeholder="Napisz pytanie…">' + (window.MINUTEK_FOTO ? '<button type="button" class="mk-ap" id="mkAp" aria-label="Dodaj zdjęcie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12.800" r="3.300" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' : "") + '<button type="button" class="mk-mik" id="mkMik" aria-label="Powiedz pytanie" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><button type="submit" aria-label="Zapytaj"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5 16-3.500-6.500z"/></svg></button></form></dialog>';
  document.body.appendChild(GOSP);
  var D = $("mk"), L = $("mkL"), Q = $("mkQ"), otw = false, PCH = false, POLK = 0;
  function babel(h, kl) { var d = document.createElement("div"); d.className = "mk-b " + kl; d.innerHTML = h; L.appendChild(d); return d; }
  function chipy(p) { return p && p.length ? '<div class="mk-c">' + p.map(function (x) { return '<button type="button" data-q="' + e(x.q || x) + '">' + e(x.t || x) + "</button>"; }).join("") + "</div>" : ""; }
  /* podpowiedzi pod odpowiedzią też tylko z tematu aplikacji */
  var OGOLNE = START.indexOf("Wolny fryzjer") >= 0, MOJE = START.map(function (x) { return (temat(norm(x)) || [])[0]; });
  function naTemat(p) { return OGOLNE ? p : (p || []).filter(function (x) { var n = norm(x.q || x), T = temat(n); return T && MOJE.indexOf(T[0]) >= 0 || start().indexOf(x) >= 0; }); }
  var NR = 0;
  function zapytaj(t) {
    t = String(t).trim(); if (!t) return; if (FO && /^(zr[oó]b|dodaj|wgraj|wy[sś]lij|mam|poka[zż][eę]?)\s+(\S+\s+)?(zdj[eę]ci|fotk|fotografi)/i.test(t)) { babel(e(t), "ja"); foto(); return; } var nr = ++NR; babel(e(t), "ja"); var b = babel('<span class="mk-kr"><i></i><i></i><i></i></span><span class="mk-uk">Szukam</span>', "on"); L.scrollTop = L.scrollHeight;
    var r = Promise.race([A.smieciGotowe().catch(function () { }), new Promise(function (f) { setTimeout(f, 2500); })]).then(function () { return odpowiedz(t); });
    r.catch(function () { return odp("Coś mi uciekło spod łapki. Spróbuj jeszcze raz.", [], "", start()); }).then(function (o) { b.innerHTML = o.h + chipy(naTemat(o.p)); if (nr === NR) L.scrollTop = Math.min(L.scrollHeight, b.offsetTop - L.offsetTop - 64); });
  }
  /* ---- głos: jak w Talerzyku, rozpoznaje go przeglądarka ---- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, slowa = "";
  function mik(on) { var b = $("mkMik"); b.classList.toggle("rec", on); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Zakończ mówienie" : "Powiedz pytanie"); Q.placeholder = on ? "Słucham…" : "Napisz pytanie…"; }
  function cisza() { if (!rec) return; var r = rec; rec = null; r.onend = r.onresult = r.onerror = null; try { r.abort(); } catch (x) { } mik(false); }
  function koniec(r) { if (rec !== r) return; rec = null; mik(false); if (slowa) { Q.value = ""; zapytaj(slowa); } }
  function powiedz(t) { babel("<p>" + t + "</p>", "on"); L.scrollTop = L.scrollHeight; }
  function mow() {
    if (rec) { var s = rec; try { s.stop(); } catch (x) { } setTimeout(function () { koniec(s); }, 1500); return; }
    if (!SR) { Q.focus(); powiedz("Ta przeglądarka nie rozpoznaje mowy. Dotknij mikrofonu na klawiaturze i powiedz pytanie."); return; }
    var r = rec = new SR(); slowa = ""; r.lang = "pl-PL"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = function (x) { var t = ""; for (var i = 0; i < x.results.length; i++) t += x.results[i][0].transcript; slowa = t.trim(); Q.value = slowa; };
    r.onerror = function (x) {
      if (x.error === "aborted") return; slowa = "";
      powiedz(/not-allowed/.test(x.error) ? "Nie mam zgody na mikrofon. Włącz ją w ustawieniach przeglądarki dla tej strony albo napisz pytanie." : x.error === "no-speech" ? "Nic nie usłyszałem. Dotknij mikrofonu i spróbuj jeszcze raz." : "Mikrofon teraz nie działa. Napisz pytanie albo użyj mikrofonu na klawiaturze.");
    };
    r.onend = function () { koniec(r); };
    Q.value = ""; Q.blur(); try { r.start(); mik(true); } catch (x) { rec = null; mik(false); Q.focus(); }
  }
  function wys() { var v = window.visualViewport; if (v && otw && innerWidth < 640) { D.style.height = v.height + "px"; D.style.top = v.offsetTop + "px"; } else { D.style.height = D.style.top = ""; } }
  function otworz(pisz, el) {
    if (otw) return; otw = true; var kol = el && el.getAttribute("kolor"); if (kol) { D.style.setProperty("--p1", kol); D.style.setProperty("--p2", kol); D.style.setProperty("--pink", kol); }
    if (D.showModal) D.showModal(); else D.setAttribute("open", ""); document.documentElement.style.overflow = "hidden"; A.smieciGotowe().catch(function () { });
    var kto = fachowiecZalogowany() ? "f" : "g"; if (L.firstChild && L.dataset.kto !== kto) { L.innerHTML = ""; LAST = OST = CZEKA = null; } L.dataset.kto = kto; /* po zalogowaniu i wylogowaniu zaczynamy od nowa */
    if (!L.firstChild) babel("<p>" + (kto === "f" ? "Miau! Jesteś zalogowany jako fachowiec. W czym pomóc?" : "Miau! O co chcesz zapytać?") + "</p>" + chipy(startP()), "on");
    if (location.hash !== "#minutek") { try { if (PORT) history.pushState({ mk: 1 }, "", "#minutek"); else history.pushState(history.state, ""); PCH = true; } catch (x) { } }
    if (pisz) Q.focus(); else D.querySelector(".mk-x").focus({ preventScroll: true }); wys();
  }
  function zamknij(zHist) {
    if (!otw) return; otw = false; cisza(); if (D.close) D.close(); else D.removeAttribute("open"); document.documentElement.style.overflow = ""; wys();
    if (!zHist) { if (PCH) { POLK = 1; history.back(); } else if (location.hash === "#minutek") history.replaceState(null, "", location.pathname + location.search); } PCH = false;
  }
  D.addEventListener("cancel", function (x) { x.preventDefault(); zamknij(); });
  D.addEventListener("click", function (x) {
    if (x.target === D) return zamknij(); if (x.target.closest(".mk-x")) return zamknij();
    var b = x.target.closest("[data-q]"), z = x.target.closest("[data-zap]"), h = x.target.closest('a[href^="http"]');
    if (b) zapytaj(b.dataset.q); else if (z) { A.zapamietaj(JSON.parse(z.dataset.zap)); z.disabled = true; z.textContent = "✓ Zapamiętane"; } else if (h && !h.target && h.origin === location.origin) { x.preventDefault(); zamknij(true); location.href = h.href; }
  });
  /* aparat: zdjęcie trafia do istniejących formularzy aplikacji, asystent sam niczego nie wysyła */
  var FO = window.MINUTEK_FOTO, FPL = null, APAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12.800" r="3.300" fill="none" stroke="currentColor" stroke-width="2"/></svg>', DOTYK = matchMedia("(pointer:coarse)").matches;
  function foto(el) {
    otworz(false, el); cisza(); L.querySelectorAll(".mk-fz").forEach(function (x) { x.remove(); }); FPL = null;
    var b = babel("<p>" + (FO.tekst || "Dodaj zdjęcie:") + '</p><div class="mk-c">' + (DOTYK ? '<label class="mk-fo">' + APAR + 'Zrób zdjęcie<input type="file" accept="image/*" capture="environment"></label><label class="mk-fo">Wybierz z telefonu<input type="file" accept="image/*"></label>' : '<label class="mk-fo">' + APAR + 'Wybierz zdjęcie<input type="file" accept="image/*"></label>') + "</div>", "on"); b.classList.add("mk-fz"); L.scrollTop = L.scrollHeight;
  }
  function fotoDaj(i) { var f = FPL; if (!f) return; FPL = null; L.querySelectorAll(".mk-fz").forEach(function (x) { x.remove(); }); zamknij(true); setTimeout(function () { FO.daj(f, i); }, 180); }
  D.addEventListener("change", function (x) {
    var f = x.target.type === "file" && x.target.files[0]; if (!f) return; if (f.type && !/^image\//.test(f.type)) return powiedz("To nie jest zdjęcie. Wybierz inny plik."); FPL = f; if (FO.co.length < 2) return fotoDaj(0);
    L.querySelectorAll(".mk-fz").forEach(function (y) { y.remove(); }); var z = babel("", "ja"), im = new Image(); im.alt = "Twoje zdjęcie"; im.onload = im.onerror = function () { URL.revokeObjectURL(im.src); L.scrollTop = L.scrollHeight; }; im.src = URL.createObjectURL(f); z.appendChild(im);
    z = babel("<p>" + FO.pytanie + '</p><div class="mk-c">' + FO.co.map(function (t, i) { return '<button type="button" data-fo="' + i + '">' + t + "</button>"; }).join("") + "</div>", "on"); z.classList.add("mk-fz"); L.scrollTop = L.scrollHeight;
  });
  D.addEventListener("click", function (x) { var b = x.target.closest("[data-fo]"); if (b) fotoDaj(+b.dataset.fo); });
  if (FO) $("mkAp").addEventListener("click", function () { foto(); });
  D.querySelector("form").addEventListener("submit", function (x) { x.preventDefault(); cisza(); var t = Q.value; Q.value = ""; zapytaj(t); });
  $("mkMik").addEventListener("click", mow);
  if (window.visualViewport) { visualViewport.addEventListener("resize", wys); visualViewport.addEventListener("scroll", wys); }
  window.addEventListener("popstate", function (x) {
    if (POLK) { POLK = 0; x.stopImmediatePropagation(); return; }
    if (otw) { PCH = false; zamknij(true); x.stopImmediatePropagation(); } else if (PORT && location.hash === "#minutek") otworz();
  }, true);

  /* ---- duży kotek z chmurką: <minutek-okno tekst="…" pole="…" pytania="a|b" kolor="#…" tlo="#…"> ---- */
  var KS = "p{transition:opacity .25s}p.zn{opacity:0}:host{display:block}*{box-sizing:border-box}.w{display:flex;align-items:center;gap:6px;max-width:560px;margin:0 auto;font-size:16px;line-height:1.3;text-align:left}\n.kot{flex:none;width:104px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.kot img{display:block;width:100%;height:auto;transform-origin:50% 100%}.kot.hop img{animation:h .7s ease-out}\n@keyframes h{0%{transform:scale(1.06,.9)}35%{transform:translateY(-18px) scale(.97,1.04)}65%{transform:translateY(0) scale(1.05,.93)}100%{transform:none}}\n.ch{position:relative;flex:1;min-width:0;padding:12px;border-radius:20px;background:var(--tlo,#fff);color:#1e1b2e;box-shadow:0 2px 4px rgba(20,10,40,.06),0 6px 18px rgba(20,10,40,.12)}:host([tlo]) .ch{box-shadow:none}\n.ch::before{content:\"\";position:absolute;left:-9px;top:50%;margin-top:-9px;border:9px solid transparent;border-left:0;border-right-color:var(--tlo,#fff)}\np{margin:0 0 9px 3px;font-weight:700;font-size:16px;line-height:1.3}\n.r{display:flex;gap:7px}.pole{flex:1;min-width:0;height:48px;padding:0 14px;border:1.5px solid #8d85a5;border-radius:99px;background:#fff;color:#5a556e;font:inherit;font-size:15px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:text}\n.mik{flex:none;width:48px;height:48px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:var(--kol,#4c1d95);color:#fff;cursor:pointer}.mik svg{width:25px;height:25px;fill:currentColor}\n:focus-visible{outline:3px solid #f97316;outline-offset:2px}@media(max-width:350px){.kot{width:82px}.ch{padding:10px}.pole{padding:0 11px;font-size:14px}}@media(prefers-reduced-motion:reduce){.kot.hop img{animation:none}}";
  /* Co jakiś czas Minutek sam mówi w chmurce, dlaczego warto (najwyżej 4 razy na wizytę). W „Fachowcach” nie, tak chce właściciel. */
  var POWODY = {
    smieci: ["Ustaw przypomnienie, a nie przegapisz wywozu!", "Znam terminy w Radomsku i 15 gminach.", "Jestem za darmo i bez reklam."],
    wydarzenia: ["Kino, koncerty i teatr w jednym miejscu.", "Zapisz wydarzenie gwiazdką, a nic Ci nie ucieknie.", "Jestem za darmo i bez reklam."],
    rozklad: ["MPK, pociągi i PKS w jednym miejscu.", "Ceny biletów też tu znajdziesz.", "Jestem za darmo i bez reklam."],
    awaria: ["Ważne numery masz tu zawsze pod ręką.", "Zapisz w „Mój dom”, gdzie jest zawór wody."],
    czynne: ["Od razu widać, która apteka jest otwarta.", "Lekarza w nocy też tu znajdziesz."],
    prad: ["Sprawdzę zapowiedziane przerwy na Twojej ulicy.", "Dodaj przypomnienie, a prąd Cię nie zaskoczy."],
    zguby: ["Dodasz ogłoszenie za darmo i bez konta.", "Zdjęcie bardzo pomaga w poszukiwaniach."],
    spacer: ["8 zagadek, a na mecie dyplom z imieniem!", "Spacer działa też bez internetu."],
    fachowcy: []
  }[APKA] || ["12 darmowych aplikacji dla Radomska. Bez reklam!", "Apteka, śmieci, pociąg? Wszystko jest tutaj.", "Wolny termin u fryzjera? Sprawdzisz go tutaj.", "Większość rzeczy sprawdzisz bez konta.", "Dodaj mnie do telefonu. Będę pod ręką!", "Znam kocie historie. Opowiedzieć?"];
  var CZASY = window.MINUTEK_CZASY || [15e3, 8e3, 45e3], ILE = 0, KTORY = Math.floor(Math.random() * (POWODY.length || 1));
  function gadaj(h, s) {
    if (!POWODY.length) return; var p = s.querySelector("p"), w = s.querySelector(".w"), kot = s.querySelector(".kot"), z = 0;
    function plan(ms) { clearTimeout(z); z = setTimeout(powiem, ms); }
    /* tylko zdania, które mieszczą się w dwóch wierszach: chmurka nie może zmieniać wysokości strony */
    function miesci(t) { var c = p.cloneNode(); c.textContent = t; c.style.cssText = "position:absolute;visibility:hidden;left:0;top:0;width:" + p.clientWidth + "px"; p.parentNode.appendChild(c); var w1 = c.offsetHeight; c.remove(); return w1 <= Math.max(p.offsetHeight, 44); }
    function wybierz(l) { for (var i = 0; i < l.length; i++) { var t = l[KTORY++ % l.length]; if (miesci(t)) { p.style.minHeight = p.offsetHeight + "px"; return t; } } return ""; }
    function podmien(t) { p.classList.add("zn"); setTimeout(function () { p.textContent = t; p.classList.remove("zn"); }, 250); }
    function powiem() {
      if (!h.isConnected || ILE >= 4) return; var r = h.getBoundingClientRect();
      if (otw || document.hidden || !r.height || r.bottom < 60 || r.top > innerHeight - 60 || w.matches(":hover,:focus-within")) return plan(CZASY[1]);
      var zd = wybierz(POWODY); if (!zd) return; ILE++; h.mowi = true; podmien(zd); kot.classList.remove("hop"); void kot.offsetWidth; kot.classList.add("hop");
      setTimeout(function () { h.mowi = false; podmien(h.getAttribute("tekst") || "Zapytaj mnie o Radomsko."); plan(CZASY[2]); }, CZASY[1]);
    }
    plan(CZASY[0]);
  }
  if (window.customElements && !customElements.get("minutek-okno")) customElements.define("minutek-okno", class extends HTMLElement {
    static get observedAttributes() { return ["tekst"]; }
    connectedCallback() {
      if (this.shadowRoot) return; var h = this, s = h.attachShadow({ mode: "open" }), kol = h.getAttribute("kolor"), tlo = h.getAttribute("tlo");
      s.innerHTML = "<style>" + KS + (FO ? ".apar{flex:none;width:48px;height:48px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:#e9e6f3;color:var(--kol,#4c1d95);cursor:pointer}.apar svg{width:26px;height:26px}@media(max-width:350px){.r{gap:5px}.apar,.mik{width:44px;height:44px}.pole{height:44px}}" : "") + '</style><div class="w"' + (kol || tlo ? ' style="' + (kol ? "--kol:" + e(kol) + ";" : "") + (tlo ? "--tlo:" + e(tlo) : "") + '"' : "") + '><button type="button" class="kot" aria-label="Zapytaj Minutka"><picture><source media="(prefers-reduced-motion: reduce)" srcset="' + BAZA + 'minutek-stoi.webp"><img src="' + BAZA + 'minutek.webp" alt="" width="280" height="402"></picture></button><div class="ch"><p></p><div class="r"><button type="button" class="pole"></button>' + (FO ? '<button type="button" class="apar" aria-label="Dodaj zdjęcie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12.800" r="3.300" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' : "") + '<button type="button" class="mik" aria-label="Powiedz pytanie"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div></div></div>';
      s.querySelector("p").textContent = h.getAttribute("tekst") || "Zapytaj mnie o Radomsko."; s.querySelector(".pole").textContent = h.getAttribute("pole") || "Napisz pytanie…";
      s.querySelector(".pole").onclick = function () { otworz(true, h); }; if (FO) s.querySelector(".apar").onclick = function () { foto(h); }; s.querySelector(".mik").onclick = function () { otworz(false, h); mow(); };
      s.querySelector(".kot").onclick = function () { var m = this; m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop"); setTimeout(function () { otworz(false, h); }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 450); };
      gadaj(h, s);
    }
    attributeChangedCallback(n, a, b) { if (this.shadowRoot && !this.mowi) this.shadowRoot.querySelector("p").textContent = b; }
  });
  if (PORT && location.hash === "#minutek") otworz();
  window.MINUTEK = { odpowiedz: odpowiedz, zapytaj: zapytaj };
  /* licznik wejść (same sumy dzienne) dla portalu i aplikacji z tym skryptem */
  try { var LI = document.createElement("script"); LI.src = BAZA + "licznik.js"; LI.async = true; document.head.appendChild(LI); } catch (x) { }
})();
