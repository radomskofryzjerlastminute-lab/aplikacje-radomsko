/* Panel administratora: sprawdzanie zgłoszeń i statystyki ze wszystkich aplikacji.
   Ta strona nie zawiera żadnych danych. O dostępie decydują bazy: każda funkcja sprawdza, czy zalogowana osoba jest administratorem.
   Klucze poniżej są publiczne (publishable), takie same jak w aplikacjach. */
(function () {
"use strict";
var TURN = "0x4AAAAAAGbJ-ypvAcc9iqi2", CITY = "radomsko", $ = function (i) { return document.getElementById(i); };
var BAZY = {
  s: { n: "Salony i zguby", o: "Statystyki, salony, Zguby i zwierzaki", url: "https://mqocnmjzvysidskgoxrn.supabase.co", key: "sb_publishable_evKfPLuliY64gf7bnxFNXw_PtV1FUQr", dom: "radomskofryzjerlastminute-lab.github.io", adm: "is_admin" },
  f: { n: "Fachowcy i awarie", o: "Fachowcy, Mam awarię", url: "https://xgwrzpciknskbmhgnnoz.supabase.co", key: "sb_publishable_N34iJbvIR52ZsKTfNBBiDA_gOUhExkE", dom: "fachowcy.radomskolastminute.pl", adm: "jestem_adminem" }
};
var APKI = [["portal", "Portal"], ["salony", "Salony"], ["fachowcy", "Fachowcy"], ["awaria", "Mam awarię"], ["kocieoko", "Kocie oko"], ["kilowatek", "Kilowatek"], ["talerzyk", "Talerzyk"], ["terminy", "Pamiętnik terminów"], ["zguby", "Zguby i zwierzaki"], ["czynne", "Czynne teraz"], ["prad", "Brak prądu lub wody"], ["smieci", "Kiedy wywóz"], ["rozklad", "Kiedy odjazd"], ["wydarzenia", "Wydarzenia"], ["spacer", "Spacer z Minutkiem"]];
var BR = { mechanik: "Mechanik", opony: "Opony", blacharz: "Blacharz, lakiernik", remont: "Remonty", malarz: "Malarz", plytki: "Płytki", hydraulik: "Hydraulik", elektryk: "Elektryk", stolarz: "Stolarz, meble", dach: "Dach", okna: "Okna i drzwi", zlota: "Złota rączka", ogrod: "Ogród", sprzatanie: "Sprzątanie", przewoz: "Przeprowadzki", agd: "Naprawa AGD", komputer: "Komputer, telefon", slusarz: "Ślusarz", piece: "Serwis pieców", kominiarz: "Kominiarz", dekarz: "Dekarz", szklarz: "Szklarz" };
var RZ = { zaginal: "Zaginął", znaleziony: "Znaleziony", zgubione: "Zgubione", znalezione: "Znalezione" }, KAT = { fryzjer: "Fryzjer", uroda: "Uroda", masaz: "Masaż", stomatolog: "Stomatolog" };
var DOM = { salony: "", portal: "aplikacje.", fachowcy: "fachowcy.", awaria: "awaria.", kocieoko: "kocieoko.", kilowatek: "kilowatek.", talerzyk: "talerzyk.", terminy: "terminy.", zguby: "zguby.", czynne: "czynne.", prad: "prad.", smieci: "smieci.", rozklad: "rozklad.", wydarzenia: "wydarzenia.", spacer: "spacer." };
var ZAD = [], KON = null, WER = {}, SPRAWDZAM = false;
var GL = '<thead><tr><td></td><th scope="col">Dziś</th><th scope="col">Wczoraj</th><th scope="col">7 dni</th><th scope="col">30 dni</th></tr></thead>';
var LISTA = [], BLEDY = [], WEJ = null, STAT = null, AI = null, API = null, WID = null, GOTOWE = false, trwa = false, OST = 0;

function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function info(t, zle) { $("info").textContent = t || ""; $("info").classList.toggle("zle", !!zle); if (t) scrollTo(0, 0); }
function opis(x) { var m = String(x && x.message || x); return /fetch|network|load failed/i.test(m) ? "Brak połączenia. Sprawdź internet i spróbuj ponownie." : m; }
function data(d) { return d ? new Date(String(d).length === 10 ? d + "T12:00" : d).toLocaleDateString("pl-PL", { day: "numeric", month: "long" }) : ""; }
function liczba(n) { return Number(n || 0).toLocaleString("pl-PL"); }
function tel(t) { t = String(t || "").replace(/\D/g, "").replace(/^(0048|48)(?=\d{9}$)/, ""); return t; }
function telT(t) { return tel(t).replace(/(\d{3})(?=\d)/g, "$1 "); }

/* ---- bazy ---- */
Object.keys(BAZY).forEach(function (k) { var b = BAZY[k]; b.sb = window.supabase.createClient(b.url, b.key, { auth: { persistSession: true, autoRefreshToken: true } }); b.login = null; b.admin = false; });
async function rpc(k, n, a) { var o = await BAZY[k].sb.rpc(n, a || {}); if (o.error) throw o.error; return o.data; }
async function tab(q) { var o = await q; if (o.error) throw o.error; return o.data || []; }
/* zmiana ma dotyczyć dokładnie jednego wiersza; brak wiersza = ktoś zrobił to wcześniej albo brak uprawnień */
async function jeden(q) { if (!(await tab(q.select("*"))).length) throw new Error("Nic się nie zmieniło. Odśwież listę."); }
function robot() { // „nie jestem robotem” (Cloudflare Turnstile)
  return new Promise(function (ok, zle) {
    if (window.turnstile) return ok(); window.paCap = ok; var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=paCap"; s.onerror = function () { zle(new Error("Nie udało się wczytać zabezpieczenia. Sprawdź internet.")); }; document.head.append(s);
  }).then(function () {
    return new Promise(function (ok, zle) {
      var h = $("robot"), z = setTimeout(function () { kon(1); }, 90000);
      function kon(x, t) { clearTimeout(z); if (WID !== null) { try { window.turnstile.remove(WID); } catch (y) { } WID = null; } h.replaceChildren(); if (x) zle(new Error("Nie udało się potwierdzić, że nie jesteś robotem. Spróbuj ponownie.")); else ok(t); }
      WID = window.turnstile.render(h, { sitekey: TURN, language: "pl", appearance: "interaction-only", callback: function (t) { kon(0, t); }, "error-callback": function () { kon(1); return true; } });
    });
  });
}
async function kto(k) { var b = BAZY[k], s = (await b.sb.auth.getSession()).data.session; b.login = s ? String(s.user.email).split("@")[0] : null; b.admin = s ? (await rpc(k, b.adm)) === true : false; }

/* ---- co czeka ---- */
/* wpis: { z: źródło, h: nagłówek, p: [wiersze], t: telefon, f: zdjęcie, uw: ostrzeżenie, a: [[napis, klasa, funkcja, wynik]] } */
async function zSalonow() {
  var S = BAZY.s.sb, sal = await tab(S.from("salons").select("id,name,address,phone,category,description,created_at,approved").eq("city", CITY).limit(1000)), w = [], po = {};
  var ja = (await S.auth.getSession()).data.session.user.id; sal.forEach(function (x) { po[x.id] = x; });
  sal.filter(function (x) { return x.approved === false && x.id !== ja; }).forEach(function (x) {
    w.push({ z: "Salony: nowy salon", h: x.name, p: [[KAT[x.category], x.address].filter(Boolean).join(", "), x.description], t: x.phone, uw: tel(x.phone) ? "" : "Brak numeru telefonu, więc nie można sprawdzić salonu.", a: [
      tel(x.phone) && ["Zatwierdź", "po", function () { return jeden(S.from("salons").update({ approved: true }).eq("id", x.id)); }, "Salon zatwierdzony. Klienci już go widzą."],
      ["Odrzuć i usuń", "us", function () { return jeden(S.from("salons").delete().eq("id", x.id)); }, "Salon odrzucony i usunięty z listy."]] });
  });
  (await tab(S.from("salon_reports").select("salon_id,count,last_at"))).filter(function (r) { return r.count > 0 && po[r.salon_id]; }).forEach(function (r) {
    var x = po[r.salon_id];
    w.push({ z: "Salony: zgłoszenie nadużycia", h: x.name, p: [x.address, "Liczba zgłoszeń: " + r.count + ", ostatnie " + data(r.last_at)], t: x.phone, a: [
      ["Salon jest w porządku", "po", function () { return jeden(S.from("salon_reports").delete().eq("salon_id", x.id)); }, "Zgłoszenia wyczyszczone."],
      x.approved !== false && ["Wstrzymaj salon", "us", function () { return jeden(S.from("salons").update({ approved: false }).eq("id", x.id)); }, "Salon wstrzymany. Klienci go nie widzą."]] });
  });
  (await tab(S.from("salon_requests").select("*").order("created_at", { ascending: false }))).filter(function (x) { return (x.city || CITY) === CITY; }).forEach(function (x) {
    w.push({ z: "Salony: klient poleca salon", h: x.salon_name, p: [x.address, x.note, "Zgłoszono " + data(x.created_at)], t: x.phone, a: [["Załatwione, usuń z listy", "po", function () { return jeden(S.from("salon_requests").delete().eq("id", x.id)); }, "Zgłoszenie usunięte z listy."]] });
  });
  return w;
}
async function zeZgub() {
  return ((await rpc("s", "admin_zguby_lista")) || []).map(function (x) {
    var ok = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.foto || "");
    return { z: "Zguby i zwierzaki", h: (RZ[x.rodzaj] || "") + ": " + x.tytul, p: [x.gdzie + ", " + data(x.kiedy), x.opis], t: x.telefon, f: ok ? x.foto : "", c: "Sprawdź, czy to nie żart i czy na zdjęciu nie ma twarzy, dokumentu ani tablicy rejestracyjnej.", a: [
      ["Zatwierdź", "po", function () { return rpc("s", "admin_zguby", { p_id: x.id, p_co: "ok" }); }, "Ogłoszenie jest już widoczne."],
      ["Usuń", "us", function () { return rpc("s", "admin_zguby", { p_id: x.id, p_co: "usun" }); }, "Ogłoszenie usunięte."]] };
  });
}
function branze(x) { return (x.branze || []).map(function (b) { return BR[b] || b; }).join(", "); }
async function zFachowcow() {
  return ((await rpc("f", "uslugi_admin_lista")) || []).filter(function (x) { return x.status === "czeka"; }).map(function (x) {
    function st(co) { return function () { return rpc("f", "uslugi_admin", { p_id: x.id, p_co: co, p_zmieniono: x.zmieniono }); }; }
    return { z: "Fachowcy", h: x.nazwa, p: [branze(x), x.miejsce, x.opis], t: x.telefon, a: [["Zatwierdź", "po", st("ok"), "Zatwierdzone. Klienci widzą już ten wpis."], ["Odrzuć", "us", st("odrzucony"), "Wpis odrzucony."]] };
  });
}
async function zAwarii() {
  return ((await rpc("f", "admin_lista")) || []).filter(function (x) { return x.status === "czeka" || x.zgloszono && x.status === "ok"; }).map(function (x) {
    function st(co) { return function () { return rpc("f", "admin_status", { p_id: x.id, p_status: co, p_zmieniono: x.zmieniono }); }; }
    var zly = x.status !== "czeka";
    return { z: "Mam awarię" + (zly ? ": zgłoszony zły numer" : ""), h: x.nazwa, p: [branze(x), x.zasieg, x.opis], t: x.telefon, a: zly ?
      [["Numer jest dobry", "po", function () { return rpc("f", "admin_sprawdzone", { p_id: x.id }); }, "Zgłoszenie zamknięte."], ["Ukryj wpis", "us", st("odrzucony"), "Wpis ukryty."]] :
      [["Zatwierdź", "po", st("ok"), "Zatwierdzone. Fachowiec jest już na liście."], ["Odrzuć", "us", st("odrzucony"), "Wpis odrzucony."]] };
  });
}

async function wczytaj() {
  if (trwa) return; trwa = true; $("odsw").classList.add("kr"); var L = [], B = [];
  await Promise.all(Object.keys(BAZY).map(function (k) { return kto(k).catch(function (x) { B.push(BAZY[k].n + ": " + opis(x)); }); }));
  async function cz(n, f) { try { L.push([n, await f()]); } catch (x) { B.push(n + ": " + opis(x)); L.push([n, []]); } }
  var p = [];
  if (BAZY.s.admin) p.push(cz(1, zSalonow), cz(2, zeZgub), rpc("s", "admin_wejscia").then(function (x) { WEJ = x; }).catch(function (x) { B.push("Licznik wejść: " + opis(x)); }), rpc("s", "admin_stats").then(function (x) { STAT = x; }).catch(function () { STAT = null; }),
    rpc("s", "admin_ai_uzycie").then(function (x) { AI = x; }).catch(function () { AI = null; }), rpc("s", "admin_api").then(function (x) { API = x; }).catch(function (x) { API = null; B.push("Przełączniki API: " + opis(x)); }));
  else { WEJ = STAT = AI = API = null; }
  if (BAZY.f.admin) p.push(cz(3, zFachowcow), cz(4, zAwarii));
  await Promise.all(p);
  LISTA = [].concat.apply([], L.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; })); BLEDY = B; GOTOWE = true; trwa = false; OST = Date.now(); $("odsw").classList.remove("kr"); rysuj();
}

/* ---- ekrany ---- */
function brakH() { return BLEDY.length ? '<div class="k"><p class="zl">Nie wszystko się wczytało</p>' + BLEDY.map(function (b) { return "<p>" + e(b) + "</p>"; }).join("") + "</div>" : ""; }
function logH(k) {
  var b = BAZY[k];
  return '<form class="k" data-log="' + k + '"><h3>' + b.n + "</h3>" + (b.login && !b.admin ? '<p class="zl">Konto „' + e(b.login) + "” nie jest kontem administratora.</p>" : '<p class="c">Zaloguj się kontem administratora. Zobaczysz: ' + b.o + ".</p>") +
    '<label>Login<input name="l" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label>Hasło<input name="h" type="password" autocomplete="current-password" required></label><button class="btn po">Zaloguj się</button></form>';
}
function niezalog() { return Object.keys(BAZY).filter(function (k) { return !BAZY[k].admin; }); }
function rysSpr() {
  var h = brakH(), n = niezalog();
  h += LISTA.map(function (x, i) {
    return '<article class="k"><p class="sk">' + e(x.z) + "</p><h3>" + e(x.h) + "</h3>" + x.p.filter(Boolean).map(function (t) { return '<p style="white-space:pre-line">' + e(t) + "</p>"; }).join("") + (x.f ? '<img src="' + x.f + '" alt="Zdjęcie do sprawdzenia">' : "") + (x.c ? '<p class="c">' + x.c + "</p>" : "") + (x.uw ? '<p class="zl">' + x.uw + "</p>" : "") +
      '<div class="b">' + (tel(x.t) ? '<a class="btn" href="tel:' + (tel(x.t).length === 9 ? "+48" : "") + tel(x.t) + '">Zadzwoń ' + telT(x.t) + "</a>" : "") + x.a.map(function (a, j) { return a ? '<button type="button" class="btn ' + a[1] + '" data-i="' + i + '" data-j="' + j + '">' + a[0] + "</button>" : ""; }).join("") + "</div></article>";
  }).join("");
  if (!LISTA.length && n.length < 2 && !BLEDY.length) h += '<div class="k"><h3>Nic nie czeka</h3><p>Wszystko jest sprawdzone.</p></div>';
  $("spr").innerHTML = h + n.map(logH).join("");
}
function nieLicz() { return /(^|; )lm_nie_licz=1/.test(document.cookie); }
function rysSta() {
  var w, h = brakH(); if (!BAZY.s.admin) { $("sta").innerHTML = h + logH("s"); return; }
  if (WEJ) {
    var a = WEJ.apki || {}, su = [0, 0, 0, 0], l = APKI.map(function (x) { var v = a[x[0]] || [0, 0, 0, 0]; v.forEach(function (q, i) { su[i] += q; }); return [x[1], v]; }).sort(function (x, y) { return y[1][2] - x[1][2] || y[1][3] - x[1][3]; });
    w = function (n, v, c) { return '<tr class="' + c + '"><th scope="row">' + n + "</th>" + v.map(function (q) { return "<td>" + liczba(q) + "</td>"; }).join("") + "</tr>"; };
    h += '<div class="k"><h3>Kto korzysta z aplikacji</h3><p class="c">Ile telefonów i komputerów otworzyło aplikację. Każde liczy się raz dziennie.</p><table>' + GL + '<tbody>' + l.map(function (x) { return w(x[0], x[1], x[1][3] ? "" : "zero"); }).join("") + w("Razem", su, "raz") + '</tbody></table><p class="c">' + (WEJ.od ? "Liczymy od " + data(WEJ.od) + ". " : "Jeszcze nikogo nie policzono. ") + "Kto zagląda codziennie, w 7 dniach liczy się 7 razy.</p>" +
      '<div class="b"><button type="button" class="btn" id="nl">' + (nieLicz() ? "To urządzenie nie jest liczone. Licz je znowu" : "Nie licz tego urządzenia") + "</button></div></div>";
  }
  if (WEJ && WEJ.salony) { var S = WEJ.salony;
    h += '<div class="k"><h3>Odwiedziny Salonów</h3><p class="c">Każde otwarcie aplikacji, także kilka razy dziennie z jednego telefonu.</p><table>' + GL + "<tbody>" + [["Wejścia", S.wejscia], ["Obejrzane salony", S.karty], ["Dotknięcia „Zadzwoń”", S.telefony], ["Dotknięcia „SMS”", S.sms]].map(function (x) { return w(x[0], x[1] || [0, 0, 0, 0], ""); }).join("") + "</tbody></table>" + (WEJ.salony_od ? '<p class="c">Liczymy od ' + data(WEJ.salony_od) + ".</p>" : "") + '<div class="b"><a class="btn" href="https://radomskolastminute.pl/" target="_blank" rel="noopener">Otwórz Salony</a></div></div>'; }
  if (STAT) { var c = STAT.clients || {}, b = STAT.bookings || {}, r = STAT.requests || {}, s = STAT.salons || {};
    h += '<div class="k"><h3>Konta i rezerwacje w Salonach</h3><dl>' + [["Zatwierdzone salony", s.approved], ["Konta klientów", c.total], ["Nowe konta w 7 dni", c.d7], ["Rezerwacje w 30 dni", b.d30], ["„Szukam terminu” w 30 dni", r.d30]].map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + liczba(x[1]) + "</dd>"; }).join("") + "</dl></div>"; }
  $("sta").innerHTML = h;
}
/* ---- zadania: co zaktualizować ---- */
function adr(k) { return "https://" + DOM[k] + "radomskolastminute.pl/"; }
function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(d); }
function dataR(d) { return new Date(d + "T12:00").toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" }); }
async function plik(k, f, tekst) { var r = await fetch(adr(k) + f, { cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status); return tekst ? r.text() : r.json(); }
/* automatyczna kontrola: czyta te same pliki z danymi, z których korzystają aplikacje */
async function kontrola() {
  if (SPRAWDZAM) return; SPRAWDZAM = true; rysZad(); var W = [], dzis = plus(0);
  function w(a, t, o, d, p) { W.push({ auto: 1, a: a, t: t, o: o, do: d || dzis, kto: "claude", p: p }); }
  function godzin(s) { var d = new Date(/Z$/.test(s) ? s : s.replace(" ", "T")); return (Date.now() - d.getTime()) / 36e5; }
  function dni(s) { return Math.floor((Date.now() - new Date(s + "T12:00").getTime()) / 864e5); }
  async function pr(n, k, f, g, tekst) { try { g(await plik(k, f, tekst)); } catch (x) { w(n, "Nie udało się sprawdzić danych", "Plik „" + f + "” nie wczytał się. Spróbuj odświeżyć. Jeśli to się powtarza, coś nie działa."); } }
  await Promise.all([
    pr("Brak prądu lub wody", "prad", "prad.json", function (j) { var h = godzin(j.kiedy); if (h > 16) w("Brak prądu lub wody", "Wyłączenia prądu nie odświeżają się", "Ostatnie pobranie: " + j.kiedy + ". Powinno być co godzinę w ciągu dnia."); }),
    pr("Brak prądu lub wody", "prad", "woda.json", function (j) { var h = godzin(j.kiedy); if (h > 16) w("Brak prądu lub wody", "Komunikaty o wodzie i cieple nie odświeżają się", "Ostatnie pobranie: " + data(j.kiedy) + "."); }),
    pr("Wydarzenia", "wydarzenia", "events.json", function (j) { var n = (j.events || []).filter(function (x) { return (x.endDate || x.date || "") >= dzis; }).length, d = dni(j.updated); if (d > 13 || n < 12) w("Wydarzenia", "Odświeżyć listę wydarzeń", "Ostatnia aktualizacja: " + data(j.updated) + " (" + d + " dni temu). Nadchodzących wydarzeń: " + n + "."); }),
    pr("Czynne teraz", "czynne", "dane.json", function (j) { var d = dni(j.sprawdzono); if (d > 45) w("Czynne teraz", "Sprawdzić godziny aptek i lekarzy", "Ostatnie sprawdzenie: " + data(j.sprawdzono) + "."); }),
    pr("Kiedy odjazd", "rozklad", "miasto.json", function (j) { if (j.do < plus(30)) w("Kiedy odjazd", "Wgrać nowy rozkład MPK", "Obecny kończy się " + dataR(j.do) + ".", j.do); }),
    pr("Kilowatek", "kilowatek", "dane.js", function (t) { var r = plus(31).slice(0, 4); if (!new RegExp("^\\s*" + r + ":\\s*\\{\\s*e:", "m").test(t)) w("Kilowatek", "Dopisać ceny prądu na " + r + " rok", "W aplikacji nie ma jeszcze stawek na " + r + " rok.", r + "-01-01"); }, 1),
    pr("Kiedy wywóz", "smieci", "dane.json", function (j) {
      var m = {}; (j.places || []).forEach(function (p) { Object.keys(p.f || {}).forEach(function (t) { p.f[t].forEach(function (g) { var l = j.groups[g[0]] || []; [].concat(l).forEach(function (d) { if (typeof d === "string" && d > (m[p.gm] || "")) m[p.gm] = d; }); }); }); });
      var z = (j.gminy || []).filter(function (g) { return !m[g.id] || m[g.id] < plus(35); }).sort(function (a, b) { return (m[a.id] || "") < (m[b.id] || "") ? -1 : 1; });
      if (z.length) w("Kiedy wywóz", "Dodać nowe terminy wywozu śmieci", "Kończą się terminy: " + z.map(function (g) { return g.n + (m[g.id] ? " (do " + data(m[g.id]) + ")" : " (brak)"); }).join(", ") + ".", m[z[0].id] || dzis);
    })
  ]);
  var V = {}; await Promise.all(Object.keys(DOM).map(async function (k) { try { var m = /["'][a-z-]*?-?v?(\d[\w.]*)(?:-20\d\d-\d\d-\d\d)?["']/.exec((/(?:CACHE|VERSION|const V)\s*=\s*(["'][^"']+["'])/.exec(await plik(k, "sw.js", 1)) || [])[1] || ""); V[k] = m ? m[1] : "działa"; } catch (x) { V[k] = ""; } }));
  WER = V; Object.keys(V).forEach(function (k) { if (!V[k]) w(APKI.filter(function (a) { return a[0] === k; })[0][1], "Aplikacja nie odpowiada", "Nie udało się połączyć z " + adr(k)); });
  try { ZAD = (await (await fetch("zadania.json", { cache: "no-store" })).json()).z; } catch (x) { ZAD = []; }
  KON = { t: Date.now(), l: W }; SPRAWDZAM = false; rysZad(); plakZ();
}
function zrob() { try { return JSON.parse(localStorage.getItem("panel-zrobione") || "[]"); } catch (x) { return []; } }
function zadL() { var z = zrob(), l = (KON ? KON.l : []).concat(ZAD.filter(function (x) { return z.indexOf(x.id) < 0; })); return l.sort(function (a, b) { return (a.do || "9") < (b.do || "9") ? -1 : a.do === b.do ? 0 : 1; }); }
function pilne(x) { return !!x.do && x.do <= plus(14); }
function plakZ() { var n = zadL().filter(pilne).length; $("ileZ").hidden = !n; $("ileZ").textContent = n; }
function polec(x) { return "Aplikacja „" + x.a + "”: " + x.t.charAt(0).toLowerCase() + x.t.slice(1) + ". " + x.o; }
function rysZad() {
  var l = zadL(), P = l.filter(pilne), R = l.filter(function (x) { return !pilne(x); });
  function k(x) { return '<article class="k"><p class="sk">' + e(x.a) + "</p><h3>" + e(x.t) + "</h3>" + (x.do ? '<p class="' + (pilne(x) ? "zl" : "c") + '">' + (x.do <= plus(0) ? "Już teraz" : "Do " + dataR(x.do)) + "</p>" : "") + "<p>" + e(x.o) + '</p><div class="b">' + (x.kto === "claude" ? '<button type="button" class="btn po" data-kop="' + l.indexOf(x) + '">Skopiuj polecenie dla Claude</button>' : "") + (x.auto ? "" : '<button type="button" class="btn" data-zrob="' + e(x.id) + '">Zrobione</button>') + "</div></article>"; }
  $("zad").innerHTML = (SPRAWDZAM ? '<p class="k" role="status">Sprawdzam aplikacje…</p>' : "") + (KON || !SPRAWDZAM ? "<h2>Pilne</h2>" + (P.length ? P.map(k).join("") : '<div class="k"><p>Nic pilnego.</p></div>') + (R.length ? "<h2>Później</h2>" + R.map(k).join("") : "") : "") +
    (Object.keys(WER).length ? '<h2>Wersje aplikacji</h2><div class="k"><dl>' + APKI.map(function (a) { return "<dt>" + a[1] + "</dt><dd>" + (WER[a[0]] ? e(WER[a[0]]) : '<span class="zl">nie działa</span>') + "</dd>"; }).join("") + "</dl></div>" : "") +
    (KON ? '<p class="c">Sprawdzono o ' + new Date(KON.t).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }) + ". Terminy śmieci, wydarzenia, rozkład, ceny prądu i odświeżanie danych sprawdzają się same.</p>" : "");
}

/* ---- klucze API ---- */
/* koszt liczony z tokenów według cennika Google dla gemini-3.1-flash-lite (USD za milion: pytanie, odpowiedź) */
var CENA = [0.25, 1.5];
var AIF = [
  { k: "salony", n: "Salony: Minutek dla salonu", o: "Rozumie trudniejsze zdania właściciela salonu.", l: "Limit: 20 pytań dziennie na salon (60 w trybie „Najpierw AI”), 200 razem.", w: "Gdy wyłączysz: Minutek dalej odpowiada, ale tylko na zdania, które zna." },
  { k: "klienci", n: "Salony: Minutek dla klienta", o: "Rozumie trudniejsze pytania klientów.", l: "Limit: 15 pytań dziennie na telefon, 100 razem.", w: "Gdy wyłączysz: klient dalej korzysta z Minutka, ale bez AI." },
  { k: "kocieoko", n: "Kocie oko: „Opisz, co widać”", o: "Opisuje zdjęcie na głos.", l: "Limit: 15 opisów dziennie na telefon, 50 razem.", w: "Gdy wyłączysz: opis zdjęć nie działa. Lupa, czytanie napisów i kolory działają dalej." }
];
var ZAL = [
  ["Baza danych nr 1 (Supabase)", "Salony, Zguby i zwierzaki, Kocie oko (opis i strony), wolne terminy w portalu, licznik i ten panel", "Gdy nie działa: nie ma logowania, terminów i ogłoszeń."],
  ["Baza danych nr 2 (Supabase)", "Fachowcy, Mam awarię", "Gdy nie działa: nie widać fachowców. Numery alarmowe w „Mam awarię” działają."],
  ["Google Gemini, Twój klucz", "Salony, Kocie oko", "Gdy skończą się środki: nie działają tylko trzy funkcje z góry tego ekranu."],
  ["GitHub", "Wszystkie aplikacje", "Tu leżą pliki aplikacji. Stąd odświeżają się też wyłączenia prądu i strony terminów, a dane w „Czynne teraz” i „Kiedy odjazd” są sprawdzane."],
  ["OVH", "Wszystkie aplikacje", "Domena radomskolastminute.pl. Trzeba ją opłacać co rok, inaczej przestaną działać wszystkie adresy."],
  ["Cloudflare Turnstile", "Salony, Fachowcy, Mam awarię, ten panel", "Sprawdza, czy to nie robot. Gdy nie działa: nie można się zalogować."],
  ["OpenStreetMap", "Salony", "Zamienia adres salonu na miejsce na mapie."],
  ["PGE Dystrybucja, PGK", "Brak prądu lub wody", "Źródło informacji o wyłączeniach."],
  ["Wspólny skrypt z portalu", "Portal, Czynne teraz, Brak prądu, Fachowcy, Mam awarię, Zguby, Spacer, Kiedy odjazd, Kiedy wywóz, Wydarzenia", "Minutek i licznik wejść. Zmiana w portalu działa od razu w całej dziesiątce."]
];
function wlacz(k) { return !!(API && API.wl && API.wl[k]); }
function apiAkcja(k) { var on = wlacz(k); return [on ? "Wyłącz" : "Włącz", "", function () { return rpc("s", "admin_api_przelacz", { p_co: k, p_wl: !on }); }, (on ? "Wyłączone: " : "Włączone: ") + AIF.filter(function (x) { return x.k === k; })[0].n + "."]; }
function usd(x) { var v = ((x.tok_we || 0) * CENA[0] + (x.tok_wy || 0) * CENA[1]) / 1e6; return v > 0 && v < 0.01 ? "mniej niż 0,01 $" : v.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $"; }
function rysApi() {
  var h = brakH(); if (!BAZY.s.admin) { $("api").innerHTML = h + logH("s"); return; }
  if (AI) { var m = AI.miesiac || {}, r = AI.razem || {}, b = AI.blad, sw = b && b.kiedy && Date.now() - new Date(b.kiedy).getTime() < 7 * 864e5;
    h += '<div class="k"><h3>Twój klucz Google Gemini</h3><p class="c">Jeden klucz dla Salonów i Kociego oka. Tylko za niego płacisz.</p><p class="duze">' + usd(m) + '</p><p class="c">koszt w tym miesiącu (szacunek)</p><dl><dt>Pytania w tym miesiącu</dt><dd>' + liczba(m.pytania) + "</dd><dt>Koszt od początku</dt><dd>" + usd(r) + "</dd><dt>Pytania od początku</dt><dd>" + liczba(r.pytania) + "</dd></dl>" +
      (sw ? '<p class="zl">Ostatni błąd ' + data(b.kiedy) + ": " + (b.kod === 429 ? "skończyły się środki albo limit" : b.kod === 400 || b.kod === 401 || b.kod === 403 ? "Google odrzuca klucz" : b.kod === 404 ? "model AI jest niedostępny" : "chwilowy błąd Google") + ".</p>" : "") +
      '<div class="b"><a class="btn" href="https://aistudio.google.com/billing" target="_blank" rel="noopener">Ile zostało na koncie Google</a></div></div>'; }
  if (API) h += "<h2>Co używa Twojego klucza</h2>" + AIF.map(function (x) { var on = wlacz(x.k), v = (API.ile || {})[x.k] || [0, 0, 0, 0];
    return '<div class="k"><div class="glo"><h3>' + x.n + '</h3><span class="st' + (on ? "" : " wy") + '">' + (on ? "Włączone" : "Wyłączone") + "</span></div><p>" + x.o + "</p><table>" + GL + '<tbody><tr class="raz"><th scope="row">Pytania</th>' + v.map(function (q) { return "<td>" + liczba(q) + "</td>"; }).join("") + '</tr></tbody></table><p class="c">' + x.l + '</p><p class="c">' + x.w + '</p><div class="b"><button type="button" class="btn' + (on ? " us" : " po") + '" data-api="' + x.k + '">' + (on ? "Wyłącz" : "Włącz") + "</button></div></div>"; }).join("") + (API.od ? '<p class="c">Podział na aplikacje liczymy od ' + data(API.od) + ".</p>" : "");
  h += '<h2>Klucz ma użytkownik</h2><div class="k"><h3>Talerzyk, Kilowatek</h3><p>Każdy wpisuje własny klucz Google Gemini lub Anthropic i sam za niego płaci. Klucz zostaje w jego telefonie.</p><p class="c">Nic Cię to nie kosztuje. Nie widzimy zużycia i nie ma tu czego wyłączać.</p></div>' +
    '<h2>Bez klucza API</h2><div class="k"><p>Portal, Fachowcy, Mam awarię, Pamiętnik terminów, Zguby i zwierzaki, Czynne teraz, Brak prądu lub wody, Kiedy wywóz, Kiedy odjazd, Wydarzenia, Spacer z Minutkiem.</p><p class="c">Minutek odpowiada tu bez AI.</p></div>' +
    '<h2>Co od czego zależy</h2><div class="k zal">' + ZAL.map(function (z) { return "<h3>" + z[0] + "</h3><p>" + z[1] + '</p><p class="c">' + z[2] + "</p>"; }).join("") + "</div>";
  $("api").innerHTML = h;
}
function rysKon() {
  $("kon").innerHTML = Object.keys(BAZY).map(function (k) { var b = BAZY[k]; return b.admin ? '<div class="k"><h3>' + b.n + "</h3><p>Zalogowano jako <b>" + e(b.login) + '</b>.</p><p class="c">' + b.o + '</p><div class="b"><button type="button" class="btn" data-wy="' + k + '">Wyloguj</button></div></div>' : logH(k); }).join("") +
    '<h2>Panele w aplikacjach</h2><div class="k"><p>Wiadomości, komunikaty i ustawienia salonów są nadal w panelu Salonów.</p><div class="b"><a class="btn" href="https://radomskolastminute.pl/#adm-msg" target="_blank" rel="noopener">Salony</a><a class="btn" href="https://fachowcy.radomskolastminute.pl/#konto" target="_blank" rel="noopener">Fachowcy</a><a class="btn" href="https://awaria.radomskolastminute.pl/" target="_blank" rel="noopener">Mam awarię</a></div></div>';
}
function rysuj() {
  if (!GOTOWE) return; var v = location.hash.slice(1); if (["spr", "zad", "sta", "api", "kon"].indexOf(v) < 0) v = "spr";
  if (!document.querySelector("form :focus")) { rysSpr(); rysSta(); rysApi(); rysKon(); }
  if (v === "zad" && !KON) kontrola();
  ["spr", "zad", "sta", "api", "kon"].forEach(function (x) { $(x).hidden = x !== v; }); $("tyt").textContent = { spr: "Zgłoszenia", zad: "Co zaktualizować", sta: "Statystyki", api: "Klucze API", kon: "Konta" }[v];
  document.querySelectorAll("nav a").forEach(function (a) { if (a.hash === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("ile").hidden = !LISTA.length; $("ile").textContent = LISTA.length;
}

/* ---- dotknięcia ---- */
document.addEventListener("click", async function (x) {
  var b = x.target.closest("button"); if (!b || b.disabled) return;
  if (b.id === "odsw") { info(""); if (location.hash === "#zad") kontrola(); return wczytaj(); }
  if (b.dataset.kop) { try { await navigator.clipboard.writeText(polec(zadL()[b.dataset.kop])); b.textContent = "Skopiowane. Wklej w rozmowie"; } catch (y) { prompt("Skopiuj:", polec(zadL()[b.dataset.kop])); } return; }
  if (b.dataset.zrob && b.dataset.pew) { try { localStorage.setItem("panel-zrobione", JSON.stringify(zrob().concat(b.dataset.zrob))); } catch (y) { } info("Zadanie zdjęte z listy."); rysZad(); plakZ(); return; }
  if (b.id === "nl") { document.cookie = "lm_nie_licz=1; path=/; SameSite=Lax; Secure; max-age=" + (nieLicz() ? 0 : 34560000) + (/(^|\.)radomskolastminute\.pl$/.test(location.hostname) ? "; domain=radomskolastminute.pl" : ""); return rysSta(); }
  if (b.dataset.wy) { await BAZY[b.dataset.wy].sb.auth.signOut({ scope: "local" }); LISTA = []; WEJ = STAT = AI = API = null; info("Wylogowano."); return wczytaj(); }
  if (b.dataset.i === undefined && !b.dataset.api && !b.dataset.zrob) return;
  var a = b.dataset.zrob ? ["Zrobione"] : b.dataset.api ? apiAkcja(b.dataset.api) : LISTA[b.dataset.i].a[b.dataset.j];
  if (!b.dataset.pew) { b.dataset.pew = 1; b.classList.add("pew"); b.textContent = "Na pewno? Dotknij jeszcze raz"; setTimeout(function () { if (b.isConnected && !b.disabled) { delete b.dataset.pew; b.classList.remove("pew"); b.textContent = a[0]; } }, 5000); return; }
  b.disabled = true; try { await a[2](); info(a[3]); } catch (y) { info(opis(y), 1); } await wczytaj();
});
document.addEventListener("submit", async function (x) {
  x.preventDefault(); var f = x.target, k = f.dataset.log, B = BAZY[k], g = f.querySelector("button"), l = f.elements.l.value.trim().toLowerCase(), h = f.elements.h.value; if (!l || !h || g.disabled) return;
  g.disabled = true; g.textContent = "Loguję…"; info("");
  try {
    var o = await B.sb.auth.signInWithPassword({ email: l.indexOf("@") >= 0 ? l : l + "@" + B.dom, password: h, options: { captchaToken: await robot() } });
    if (o.error) throw new Error(/invalid/i.test(o.error.message) ? "Zły login lub hasło." : o.error.message);
    f.elements.h.value = ""; document.activeElement.blur(); await wczytaj(); info(B.admin ? "Zalogowano: " + B.n + "." : "To konto nie ma uprawnień administratora.", !B.admin);
  } catch (y) { info(opis(y), 1); }
  g.disabled = false; g.textContent = "Zaloguj się";
});
addEventListener("hashchange", function () { info(""); rysuj(); scrollTo(0, 0); });
document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - OST > 60000 && !document.querySelector("[data-pew]")) wczytaj(); });
$("spr").innerHTML = '<p class="c">Wczytuję…</p>'; wczytaj().then(function () { if (!KON) kontrola(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () { });
})();
