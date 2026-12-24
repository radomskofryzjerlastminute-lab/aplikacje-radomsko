/* „Zapytaj Minutka” – odpowiedzi z danych naszych aplikacji.
   Wszystko liczy się w telefonie: pytania nigdzie nie są wysyłane ani zapisywane.
   To nie jest sztuczna inteligencja, tylko rozpoznawanie słów. Nowy temat = nowy wpis w tablicy TEMATY. */
(function () {
  "use strict";
  var A = window.PORTAL_API; if (!A) return;
  var $ = function (i) { return document.getElementById(i); }, e = A.esc;
  var DOBA = 864e5, DNI = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"], W_DNI = ["w niedzielę", "w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę"];
  var U = { czynne: "https://czynne.radomskolastminute.pl/", prad: "https://prad.radomskolastminute.pl/", rozklad: "https://rozklad.radomskolastminute.pl/", awaria: "https://awaria.radomskolastminute.pl/", fach: "https://fachowcy.radomskolastminute.pl/", zguby: "https://zguby.radomskolastminute.pl/", spacer: "https://spacer.radomskolastminute.pl/", smieci: "https://smieci.radomskolastminute.pl/", wyd: "https://wydarzenia.radomskolastminute.pl/", lm: "https://radomskolastminute.pl/", tal: "https://talerzyk.radomskolastminute.pl/" };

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
      if (z && z.bez) return czekaj("smieci", e(z.bez) + ": terminy zależą od ulicy. Jaka to ulica?", z.bez);
      if (z && z.l.length > 1) return odp("Która to miejscowość albo ulica?", [], "", z.l.slice(0, 6).map(function (p) { return { t: p.n + (p.gm === "radomsko" ? ", Radomsko" : ", " + A.gmina(p.gm).n), q: "Śmieci " + p.n + " " + z.nr + " gmina " + A.gmina(p.gm).n.replace(/^(Miasto i Gmina|Miasto|Gmina) /, "") }; }));
      if (z) { a = { gm: z.l[0].gm, ul: z.l[0].n, nr: z.nr }; }
      if (!a) return czekaj("smieci", "Podaj mi ulicę i numer, na przykład „Reymonta 12”. Poza Radomskiem wystarczy miejscowość.");
      var p = A.miejsce(a.gm, a.ul); if (!p) return czekaj("smieci", "Nie znam tego adresu. Napisz ulicę i numer.");
      if (A.potrzebaNr(p) && !a.nr) return czekaj("smieci", e(p.n) + ": terminy zależą od numeru domu. Jaki numer?", p.n);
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
    ["zguby", /zgin|zagin|zgub|znalaz|znalez|uciekl|schronisk|przyblak/, prosto("Dodaj ogłoszenie ze zdjęciem albo sprawdź, czy ktoś już nie znalazł.", U.zguby, "Otwórz „Zguby i zwierzaki”", ["Weterynarz"])],
    ["wet", /weteryn|\bwet\b|(chor\w*|kulej\w*|otru\w*) (\w+ )?(pies|psa|kot|kota)|(pies|kot) (jest )?(chor|kulej|wymiot)/, wet],
    ["dentysta", /dentyst|stomatolog|\bzab|\bzeb/, dentysta],
    ["apteka", /aptek|aptec|\bleki?\b|\blekow\b|recept/, apteka],
    ["odjazdy", /pociag|autobus|\bmpk\b|\bpks\b|dojad|dojech|\bwroc|\bpowrot/, odjazdy],
    ["lekarz", /lekar|doktor|przychodn|szpital|\bsor\b|nocna pomoc|goraczk|wymiot|chor[ya]\b|przezieb|pediatr/, lekarz],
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
    ["spacer", /spacer|gra miejsk|z dziecmi na dwor|\bminutk\w* spac/, prosto("Przejdziesz ze mną od pomnika do parku. Po drodze zagadki, na mecie dyplom. Około godziny.", U.spacer, "Zacznij spacer")],
    ["kalorie", /kalor|\bdiet|talerzyk|odchudz|ile ma (pierog|jablk|chleb)/, prosto("Zrób zdjęcie posiłku, a Talerzyk policzy kalorie.", U.tal + "app.html", "Otwórz Talerzyk")],
    ["wydarzenia", /wydarz|imprez|\bdzieje|co robic|gdzie (pojsc|wyjsc)|atrakcj|jarmark|festyn|co (jest )?(dzis|jutro|w weekend|ciekawego)|^(dzis|jutro|weekend|w weekend)$|sylwest|bilet/, wydarzenia],
    ["wydarzenia", new RegExp(KAT.map(function (x) { return x[1].source; }).join("|")), wydarzenia],
    ["", /dodac do (telefon|ekran)|zainstal|na ekran/, prosto("W aplikacji dotknij „Dodaj do telefonu”. Pokażę wtedy, co nacisnąć. Bez sklepu i bez zakładania konta.", "#aplikacje", "Nasze aplikacje")],
    ["", /kto (cie|to) (zrobil|stworzyl)|kontakt|napisac do was|zglosic blad/, prosto('Napisz do nas: <a href="mailto:kontakt@radomskolastminute.pl">kontakt@radomskolastminute.pl</a>')],
    ["", /kim jestes|kto ty|co (umiesz|potrafisz)|\bpomoc\b|sztuczn\w* intelig|\bai\b|jestes robot/, function () { return Promise.resolve(odp("Jestem Minutek, kotek z Radomska. Szukam odpowiedzi w naszych aplikacjach. Nie jestem sztuczną inteligencją, więc pytaj krótko.", [], "", START)); }],
    ["", /pogod|deszcz|temperatur/, prosto("Pogody nie znam. Wiem za to, co się dzieje w Radomsku.", "", "", ["Co robić w weekend?", "Otwarta apteka"])],
    ["", /^(dziek|dzieki|super|fajn|ok\b|spoko)/, prosto("Miau, proszę bardzo! 🐾")],
    ["", /^(czesc|hej|hejka|siema|witaj|witam|dzien dobry|dobry wieczor|halo|miau)/, function () { return Promise.resolve(odp("Miau! W czym pomóc?", [], "", START)); }]
  ];
  var START = ["Otwarta apteka", "Kiedy śmieci?", "Co robić w weekend?", "Pociąg do Częstochowy", "Brak prądu", "Wolny fryzjer", "Lekarz w nocy"];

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
  function czekaj(t, tx, ul) { CZEKA = { t: t, u: ul || "" }; return odp(tx); }
  function wgId(id) { return TEMATY.filter(function (x) { return x[0] === id; })[0]; }
  function odpowiedz(tekst) {
    var q = norm(tekst), T = temat(q), c = CZEKA; CZEKA = null;
    if (!T) { var p = popraw(q); if ((T = temat(p))) q = p; }
    /* odpowiedź na moje pytanie o adres albo numer */
    if (c && !T && (/\d/.test(q) || (q.split(" ").length < 4 && !/\b(gdzie|kto|ile|jak|czy|co|kup\w*)\b/.test(q)))) { var pe = c.u ? norm(c.u) + " " + q.replace(/^(nr|numer) /, "").replace(/^(\d+) ([a-z])$/, "$1$2") : q; OST = { t: c.t, q: "" }; return wgId(c.t)[2](pe); }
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
      var nie = odp("Tego jeszcze nie wiem. Spróbuj krócej albo wybierz:", [], "", START);
      return q && q.split(" ").length < 4 ? wydarzenia(q, true).then(function (o) { return o || nie; }) : Promise.resolve(nie);
    }
    OST = T[0] ? { t: T[0], q: q } : null; return T[2](q);
  }

  /* ---- okno ---- */
  var D = document.createElement("dialog"); D.className = "mk"; D.id = "mk"; D.setAttribute("aria-label", "Zapytaj Minutka");
  D.innerHTML = '<div class="mk-g"><img src="minutek-stoi.webp" alt="" width="34" height="48"><b>Zapytaj Minutka</b><button type="button" class="mk-x" aria-label="Zamknij">✕</button></div><div class="mk-l" id="mkL" role="log" aria-live="polite" tabindex="0" aria-label="Rozmowa"></div><form class="mk-f"><input id="mkQ" type="text" enterkeyhint="send" autocomplete="off" maxlength="160" aria-label="Twoje pytanie" placeholder="Napisz pytanie…"><button type="button" class="mk-mik" id="mkMik" aria-label="Powiedz pytanie" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><button type="submit" aria-label="Zapytaj"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5 16-3.500-6.500z"/></svg></button></form>';
  document.body.appendChild(D);
  var L = $("mkL"), Q = $("mkQ"), otw = false;
  function babel(h, kl) { var d = document.createElement("div"); d.className = "mk-b " + kl; d.innerHTML = h; L.appendChild(d); return d; }
  function chipy(p) { return p && p.length ? '<div class="mk-c">' + p.map(function (x) { return '<button type="button" data-q="' + e(x.q || x) + '">' + e(x.t || x) + "</button>"; }).join("") + "</div>" : ""; }
  var NR = 0;
  function zapytaj(t) {
    t = String(t).trim(); if (!t) return; var nr = ++NR; babel(e(t), "ja"); var b = babel('<span class="mk-kr"><i></i><i></i><i></i></span><span class="mk-uk">Szukam</span>', "on"); L.scrollTop = L.scrollHeight;
    var r; try { r = odpowiedz(t); } catch (x) { r = Promise.reject(x); }
    Promise.resolve(r).catch(function () { return odp("Coś mi uciekło spod łapki. Spróbuj jeszcze raz.", [], "", START); }).then(function (o) { b.innerHTML = o.h + chipy(o.p); if (nr === NR) L.scrollTop = Math.min(L.scrollHeight, b.offsetTop - L.offsetTop - 64); });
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
  function otworz(pisz) {
    if (otw) return; otw = true; if (D.showModal) D.showModal(); else D.setAttribute("open", ""); document.documentElement.style.overflow = "hidden";
    if (!L.firstChild) babel("<p>Miau! O co chcesz zapytać?</p>" + chipy(START) + '<p class="mk-pr">Napisane pytania zostają w Twoim telefonie. Głos zamienia na tekst przeglądarka, na przykład przez serwery Google lub Apple.</p>', "on");
    if (location.hash !== "#minutek") { try { history.pushState({ mk: 1 }, "", "#minutek"); } catch (x) { } } if (pisz) Q.focus(); else D.querySelector(".mk-x").focus({ preventScroll: true }); wys();
  }
  function zamknij(zHist) {
    if (!otw) return; otw = false; cisza(); if (D.close) D.close(); else D.removeAttribute("open"); document.documentElement.style.overflow = ""; wys();
    if (!zHist && location.hash === "#minutek") { if (history.state && history.state.mk) history.back(); else history.replaceState(null, "", location.pathname + location.search); }
  }
  D.addEventListener("cancel", function (x) { x.preventDefault(); zamknij(); });
  D.addEventListener("click", function (x) {
    if (x.target === D) return zamknij(); if (x.target.closest(".mk-x")) return zamknij();
    var b = x.target.closest("[data-q]"), z = x.target.closest("[data-zap]"), h = x.target.closest('a[href^="#"]');
    if (b) zapytaj(b.dataset.q); else if (z) { A.zapamietaj(JSON.parse(z.dataset.zap)); z.disabled = true; z.textContent = "✓ Zapamiętane"; } else if (h) { x.preventDefault(); zamknij(true); location.hash = h.getAttribute("href"); }
  });
  D.querySelector("form").addEventListener("submit", function (x) { x.preventDefault(); cisza(); var t = Q.value; Q.value = ""; zapytaj(t); });
  $("mkMik").addEventListener("click", mow);
  if (window.visualViewport) { visualViewport.addEventListener("resize", wys); visualViewport.addEventListener("scroll", wys); }
  window.addEventListener("popstate", function () { if (location.hash === "#minutek") otworz(); else zamknij(true); });
  $("mkPole").addEventListener("click", function () { otworz(true); });
  $("mkKot").addEventListener("click", function () { var m = this; m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop"); setTimeout(otworz, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 450); });
  if (location.hash === "#minutek") otworz();
  window.MINUTEK = { odpowiedz: odpowiedz, zapytaj: zapytaj };
})();
