/* Panel administratora: sprawdzanie zgłoszeń i statystyki ze wszystkich aplikacji.
   Ta strona nie zawiera żadnych danych. O dostępie decydują bazy: każda funkcja sprawdza, czy zalogowana osoba jest administratorem.
   Klucze poniżej są publiczne (publishable), takie same jak w aplikacjach. */
(function () {
"use strict";
/* numer wersji brany z adresu pliku, więc pokazuje to, co telefon naprawdę wczytał */
var WERSJA = (/v=(\d+)/.exec(document.currentScript && document.currentScript.src || "") || [])[1] || "?", INST = null;
var TURN = "0x4AAAAAAGbJ-ypvAcc9iqi2", CITY = "radomsko", $ = function (i) { return document.getElementById(i); };
var BAZY = {
  s: { n: "Salony i zguby", o: "Salony, Zguby i zwierzaki, statystyki, API", url: "https://mqocnmjzvysidskgoxrn.supabase.co", key: "sb_publishable_evKfPLuliY64gf7bnxFNXw_PtV1FUQr", dom: "radomskofryzjerlastminute-lab.github.io", adm: "is_admin" },
  f: { n: "Fachowcy i awarie", o: "Fachowcy, Mam awarię", url: "https://xgwrzpciknskbmhgnnoz.supabase.co", key: "sb_publishable_N34iJbvIR52ZsKTfNBBiDA_gOUhExkE", dom: "fachowcy.radomskolastminute.pl", adm: "jestem_adminem" }
};
var APKI = [["portal", "Portal"], ["salony", "Salony"], ["fachowcy", "Fachowcy"], ["awaria", "Mam awarię"], ["kocieoko", "Kocie oko"], ["kilowatek", "Kilowatek"], ["talerzyk", "Talerzyk"], ["terminy", "Pamiętnik terminów"], ["zguby", "Zguby i zwierzaki"], ["czynne", "Czynne teraz"], ["prad", "Brak prądu lub wody"], ["smieci", "Kiedy wywóz"], ["rozklad", "Kiedy odjazd"], ["wydarzenia", "Wydarzenia"], ["spacer", "Spacer z Minutkiem"]];
var BR = { mechanik: "Mechanik", opony: "Opony", blacharz: "Blacharz, lakiernik", remont: "Remonty", malarz: "Malarz", plytki: "Płytki", hydraulik: "Hydraulik", elektryk: "Elektryk", stolarz: "Stolarz, meble", dach: "Dach", okna: "Okna i drzwi", zlota: "Złota rączka", ogrod: "Ogród", sprzatanie: "Sprzątanie", przewoz: "Przeprowadzki", agd: "Naprawa AGD", komputer: "Komputer, telefon", slusarz: "Ślusarz", piece: "Serwis pieców", kominiarz: "Kominiarz", dekarz: "Dekarz", szklarz: "Szklarz" };
var RZ = { zaginal: "Zaginął", znaleziony: "Znaleziony", zgubione: "Zgubione", znalezione: "Znalezione" }, KAT = { fryzjer: "Fryzjer", uroda: "Uroda", masaz: "Masaż", stomatolog: "Stomatolog" };
var DOM = { salony: "", portal: "aplikacje.", fachowcy: "fachowcy.", awaria: "awaria.", kocieoko: "kocieoko.", kilowatek: "kilowatek.", talerzyk: "talerzyk.", terminy: "terminy.", zguby: "zguby.", czynne: "czynne.", prad: "prad.", smieci: "smieci.", rozklad: "rozklad.", wydarzenia: "wydarzenia.", spacer: "spacer." };
var ZAD = [], POL = [], STANY = {}, ZBIOR = false, PL = null, PLIK = "Radomsko-dla-Claude.zip", KON = null, WER = {}, SPRAWDZAM = false;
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
  LISTA = [].concat.apply([], L.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; })); BLEDY = B; GOTOWE = true; trwa = false; OST = Date.now(); $("odsw").classList.remove("kr"); rysuj(); plikStan();
}

/* ---- ekrany ---- */
function brakH() { return BLEDY.length ? '<div class="k"><p class="zl">Nie wszystko się wczytało</p>' + BLEDY.map(function (b) { return "<p>" + e(b) + "</p>"; }).join("") + "</div>" : ""; }
/* jedno logowanie do obu baz: ten sam login i hasło */
function logH() {
  var n = niezalog(), cz = n.length < 2, obce = n.filter(function (k) { return BAZY[k].login; });
  return '<form class="k" data-log="1"><h3>' + (cz ? "Zaloguj się jeszcze do: " + BAZY[n[0]].n : "Zaloguj się") + "</h3>" + (obce.length ? '<p class="zl">Konto „' + e(BAZY[obce[0]].login) + "” nie jest kontem administratora w: " + obce.map(function (k) { return BAZY[k].n; }).join(", ") + ".</p>" : '<p class="c">Kontem administratora. Jedno logowanie działa dla wszystkich aplikacji.</p>') +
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
  $("spr").innerHTML = h + (n.length ? logH() : "");
}
function nieLicz() { return /(^|; )lm_nie_licz=1/.test(document.cookie); }
function rysSta() {
  var w, h = brakH(); if (!BAZY.s.admin) { $("sta").innerHTML = h + logH(); return; }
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
    pr("Brak prądu lub wody", "prad", "prad.json", function (j) { var h = godzin(j.kiedy); STANY.prad = "Ostatnie pobranie: " + j.kiedy; if (h > 16) w("Brak prądu lub wody", "Wyłączenia prądu nie odświeżają się", "Ostatnie pobranie: " + j.kiedy + ". Powinno być co godzinę w ciągu dnia."); }),
    pr("Brak prądu lub wody", "prad", "woda.json", function (j) { var h = godzin(j.kiedy); if (h > 16) w("Brak prądu lub wody", "Komunikaty o wodzie i cieple nie odświeżają się", "Ostatnie pobranie: " + data(j.kiedy) + "."); }),
    pr("Wydarzenia", "wydarzenia", "events.json", function (j) { var n = (j.events || []).filter(function (x) { return (x.endDate || x.date || "") >= dzis; }).length, d = dni(j.updated); STANY.wydarzenia = "Ostatnio: " + dataR(j.updated) + ", nadchodzących: " + n; if (d > 13 || n < 12) w("Wydarzenia", "Odświeżyć listę wydarzeń", "Ostatnia aktualizacja: " + data(j.updated) + " (" + d + " dni temu). Nadchodzących wydarzeń: " + n + "."); }),
    pr("Czynne teraz", "czynne", "dane.json", function (j) { var d = dni(j.sprawdzono); STANY.czynne = "Ostatnio: " + dataR(j.sprawdzono); if (d > 45) w("Czynne teraz", "Sprawdzić godziny aptek i lekarzy", "Ostatnie sprawdzenie: " + data(j.sprawdzono) + "."); }),
    pr("Kiedy odjazd", "rozklad", "miasto.json", function (j) { STANY.rozklad = "Rozkład MPK ważny do " + dataR(j.do); if (j.do < plus(30)) w("Kiedy odjazd", "Wgrać nowy rozkład MPK", "Obecny kończy się " + dataR(j.do) + ".", j.do); }),
    pr("Kilowatek", "kilowatek", "dane.js", function (t) { var r = plus(31).slice(0, 4), lt = (t.match(/^\s*20\d\d(?=:\s*\{\s*e:)/gm) || []).map(function (x) { return x.trim(); }).sort(); if (lt.length) STANY.ceny = "Stawki są do końca " + lt[lt.length - 1] + " roku"; if (!new RegExp("^\\s*" + r + ":\\s*\\{\\s*e:", "m").test(t)) w("Kilowatek", "Dopisać ceny prądu na " + r + " rok", "W aplikacji nie ma jeszcze stawek na " + r + " rok.", r + "-01-01"); }, 1),
    pr("Kiedy wywóz", "smieci", "dane.json", function (j) {
      var m = {}; (j.places || []).forEach(function (p) { Object.keys(p.f || {}).forEach(function (t) { p.f[t].forEach(function (g) { var l = j.groups[g[0]] || []; [].concat(l).forEach(function (d) { if (typeof d === "string" && d > (m[p.gm] || "")) m[p.gm] = d; }); }); }); });
      var z = (j.gminy || []).filter(function (g) { return !m[g.id] || m[g.id] < plus(35); }).sort(function (a, b) { return (m[a.id] || "") < (m[b.id] || "") ? -1 : 1; });
      STANY.smieci = z.length ? "Do uzupełnienia: " + z.length + " z " + j.gminy.length + " gmin" : "Komplet terminów na najbliższy miesiąc";
      if (z.length) w("Kiedy wywóz", "Dodać nowe terminy wywozu śmieci", "Kończą się terminy: " + z.map(function (g) { return g.n + (m[g.id] ? " (do " + data(m[g.id]) + ")" : " (brak)"); }).join(", ") + ".", m[z[0].id] || dzis);
    })
  ]);
  var V = {}; await Promise.all(Object.keys(DOM).map(async function (k) { try { var m = /["'][a-z-]*?-?v?(\d[\w.]*)(?:-20\d\d-\d\d-\d\d)?["']/.exec((/(?:CACHE|VERSION|const V)\s*=\s*(["'][^"']+["'])/.exec(await plik(k, "sw.js", 1)) || [])[1] || ""); V[k] = m ? m[1] : "działa"; } catch (x) { V[k] = ""; } }));
  WER = V; Object.keys(V).forEach(function (k) { if (!V[k]) w(APKI.filter(function (a) { return a[0] === k; })[0][1], "Aplikacja nie odpowiada", "Nie udało się połączyć z " + adr(k)); });
  try { ZAD = (await (await fetch("zadania.json", { cache: "no-store" })).json()).z; } catch (x) { ZAD = []; }
  try { POL = (await (await fetch("polecenia.json", { cache: "no-store" })).json()).p; } catch (x) { POL = []; }
  KON = { t: Date.now(), l: W }; SPRAWDZAM = false; rysZad(); plakZ();
}
function zrob() { try { return JSON.parse(localStorage.getItem("panel-zrobione") || "[]"); } catch (x) { return []; } }
function zadL() { var z = zrob(), l = (KON ? KON.l : []).concat(ZAD.filter(function (x) { return z.indexOf(x.id) < 0; })); return l.sort(function (a, b) { return (a.do || "9") < (b.do || "9") ? -1 : a.do === b.do ? 0 : 1; }); }
function pilne(x) { return !!x.do && x.do <= plus(14); }
function plakZ() { var n = zadL().filter(pilne).length; $("ileZ").hidden = !n; $("ileZ").textContent = n; powiedz(); }
function polec(x) { return WSTEP + "Aplikacja „" + x.a + "”: " + x.t.charAt(0).toLowerCase() + x.t.slice(1) + ". " + x.o; }
/* w nowym czacie Claude nie zna aplikacji: polecenie odsyła go do dołączonego pliku */
var WSTEP = "Dołączam plik „" + PLIK + "”. Jeśli to nowy czat, najpierw przeczytaj z niego w całości START-NOWEGO-CZATU.md i trzymaj się zapisanych tam zasad, a najnowszy kod aplikacji pobierz z GitHuba.\n\n";
var ZASADY = "Korzystaj z oficjalnych stron i niczego nie zgaduj. Na końcu napisz krótko, co się zmieniło i czego nie udało się potwierdzić, a potem zapytaj, czy wgrać. Po wgraniu przygotuj nowy plik „" + PLIK + "” i przypomnij mi, żebym podmienił go w panelu.";
function polecJ(x) { return WSTEP + "Aplikacja „" + x.a + "”. " + x.p + (x.osobno ? "" : " " + ZASADY); }
/* jedno polecenie: najpierw to, co panel wykrył jako nieaktualne, potem reszta stałych sprawdzeń */
function polecW() {
  var w = KON ? KON.l : [];
  return WSTEP + "Zaktualizuj dane w aplikacjach Radomsko Last Minute (stan z panelu: " + dataR(plus(0)) + ").\n\n" + (w.length ? "NAJPIERW, bo jest nieaktualne:\n" + w.map(function (x) { return "- " + x.a + ": " + x.t + ". " + x.o; }).join("\n") + "\n\nPOTEM SPRAWDŹ PO KOLEI:\n" : "SPRAWDŹ PO KOLEI:\n") +
    POL.filter(function (x) { return !x.osobno; }).map(function (x, i) { return (i + 1) + ". " + x.a + ". " + x.p; }).join("\n") + "\n\n" + ZASADY + " Po wgraniu zaktualizuj też listę zadań w panelu.";
}
/* plik do nowego czatu: prywatny magazyn, dostęp sprawdza baza */
function mag() { return BAZY.s.sb.storage.from("panel"); }
async function plikStan() {
  if (!BAZY.s.admin) { PL = null; return; }
  try { var o = await mag().list("", { search: PLIK }); if (o.error) throw o.error; var f = (o.data || []).filter(function (x) { return x.name === PLIK; })[0]; PL = f ? { czas: f.updated_at || f.created_at, b: (f.metadata || {}).size || 0 } : {}; } catch (x) { PL = { blad: "Nie udało się sprawdzić pliku. " + opis(x) }; }
  rysZad();
}
async function plikPobierz() {
  if (!BAZY.s.admin) return false; try { var o = await mag().download(PLIK); if (o.error) throw o.error; var u = URL.createObjectURL(o.data), a = document.createElement("a"); a.href = u; a.download = PLIK; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); return true; } catch (x) { return false; }
}
async function plikWgraj(f) {
  if (!f) return; if (!/^Radomsko-dla-Claude.*\.zip$/i.test(f.name)) return info("To nie ten plik. Wybierz „" + PLIK + "”.", 1); if (f.size > 25e6 || f.size < 1000) return info("Ten plik ma zły rozmiar. Poproś Claude o nowy.", 1);
  info("Wgrywam plik…"); try { var o = await mag().upload(PLIK, f, { upsert: true, contentType: "application/zip" }); if (o.error) throw o.error; info("Plik wgrany."); } catch (x) { info("Nie udało się wgrać pliku. " + opis(x), 1); } await plikStan();
}
async function kopiuj(t) { try { await navigator.clipboard.writeText(t); return true; } catch (x) { return false; } }
function rysZad() {
  var l = zadL(), P = l.filter(pilne), R = l.filter(function (x) { return !pilne(x); });
  function k(x) { return '<article class="k"><p class="sk">' + e(x.a) + "</p><h3>" + e(x.t) + "</h3>" + (x.do ? '<p class="' + (pilne(x) ? "zl" : "c") + '">' + (x.do <= plus(0) ? "Już teraz" : "Do " + dataR(x.do)) + "</p>" : "") + "<p>" + e(x.o) + '</p><div class="b">' + (x.kto === "claude" ? '<button type="button" class="btn po" data-kop="' + l.indexOf(x) + '">Skopiuj polecenie dla Claude</button>' : "") + (x.auto ? "" : '<button type="button" class="btn" data-zrob="' + e(x.id) + '">Zrobione</button>') + "</div></article>"; }
  /* jeden przycisk: sprawdza aplikacje, kopiuje polecenie i pobiera plik; potem zostają trzy kroki w Claude */
  var g = '<div class="k"><h3>Aktualizuj dane aplikacji</h3>' + (ZBIOR ? '<div id="aktI" role="status"><p><b>' + (ZBIOR.plik && ZBIOR.kop === true ? "Gotowe. Plik jest pobrany, a polecenie skopiowane." : "Prawie gotowe.") + '</b></p>' + (ZBIOR.plik ? "" : '<p class="zl">Pliku nie udało się pobrać. ' + (BAZY.s.admin ? "Dotknij „Pobierz plik”." : "Najpierw zaloguj się w „Kontach”.") + "</p>") + (ZBIOR.kop === true ? "" : ZBIOR.kop === "nie" ? '<p class="zl">Telefon nie pozwala skopiować. Zaznacz tekst w ramce i skopiuj ręcznie.</p><textarea readonly rows="7" aria-label="Polecenie do skopiowania">' + e(polecW()) + "</textarea>" : '<p class="zl">Dotknij „Kopiuj polecenie”.</p>') + '<div class="b dwa"><button type="button" class="btn" id="akK">Kopiuj polecenie</button><button type="button" class="btn" id="akP">Pobierz plik</button></div><ol class="kro"><li>Otwórz Claude i zacznij nowy czat.</li><li>Przytrzymaj palec w polu wiadomości i wybierz „Wklej”.</li><li>Dotknij „+”, wybierz pliki i wskaż <b>' + PLIK + '</b> w Pobranych.</li><li>Wyślij.</li></ol><div class="b"><a class="btn po" href="https://claude.ai/new" target="_blank" rel="noopener">Otwórz Claude</a></div></div>' :
    '<p>Jeden przycisk sprawdzi aplikacje, pobierze plik i skopiuje polecenie. Potem wkleisz to w Claude.</p><div class="b"><button type="button" class="btn po" id="akt"' + (SPRAWDZAM ? " disabled" : "") + ">" + (SPRAWDZAM ? "Sprawdzam aplikacje…" : "Aktualizuj dane aplikacji") + "</button></div>") + "</div>";
  var pl = !BAZY.s.admin ? "" : '<details data-roz="plik"><summary>Plik dla Claude</summary><div class="k"><p>Opis aplikacji i Twoje zasady. Przycisk na górze pobiera go sam.</p><p class="c">' + (PL && PL.czas ? "Z dnia " + new Date(PL.czas).toLocaleString("pl-PL", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) + ", " + (PL.b / 1048576).toLocaleString("pl-PL", { maximumFractionDigits: 1 }) + " MB" : PL && PL.blad ? '<span class="zl">' + e(PL.blad) + "</span>" : PL ? "Pliku jeszcze nie ma. Wgraj ten, który dostałeś od Claude." : "Sprawdzam…") + '</p><div class="b"><button type="button" class="btn" id="plW">' + (PL && PL.czas ? "Zamień na nowszy" : "Wgraj plik") + '</button></div><input type="file" id="plI" accept=".zip,application/zip" aria-label="Plik dla Claude" hidden></div></details>';
  var st = POL.length ? '<details data-roz="pol"><summary>Stałe polecenia <span>' + POL.length + "</span></summary>" + POL.map(function (x, i) { return '<div class="k"><p class="sk">' + e(x.a) + "</p><h3>" + e(x.t) + '</h3><p class="c">' + e(x.k) + (STANY[x.id] ? "<br>" + e(STANY[x.id]) : "") + '</p><div class="b"><button type="button" class="btn" data-pol="' + i + '">Skopiuj polecenie</button></div></div>'; }).join("") + "</details>" : "";
  var roz = Array.from($("zad").querySelectorAll("details[open]")).map(function (d) { return d.dataset.roz; });
  $("zad").innerHTML = g + (KON || !SPRAWDZAM ? "<h2>Pilne</h2>" + (P.length ? P.map(k).join("") : '<div class="k"><p>Nic pilnego.</p></div>') + (R.length ? '<details data-roz="poz"><summary>Zadania na później <span>' + R.length + "</span></summary>" + R.map(k).join("") + "</details>" : "") : "") + st + pl +
    (Object.keys(WER).length ? '<details data-roz="wer"><summary>Wersje aplikacji <span>' + APKI.length + '</span></summary><div class="k"><dl>' + APKI.map(function (a) { return "<dt>" + a[1] + "</dt><dd>" + (WER[a[0]] ? e(WER[a[0]]) : '<span class="zl">nie działa</span>') + "</dd>"; }).join("") + "</dl></div></details>" : "") +
    (KON ? '<p class="c">Sprawdzono o ' + new Date(KON.t).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }) + ". Terminy śmieci, wydarzenia, rozkład, ceny prądu i odświeżanie danych sprawdzają się same.</p>" : "");
  $("zad").querySelectorAll("details").forEach(function (d) { d.open = roz.indexOf(d.dataset.roz) >= 0; });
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
  var h = brakH(); if (!BAZY.s.admin) { $("api").innerHTML = h + logH(); return; }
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
/* ---- dodanie do ekranu telefonu ---- */
function zEkranu() { return matchMedia("(display-mode:standalone)").matches || navigator.standalone === true; }
function dodajH() { return zEkranu() ? "" : '<div class="k"><h3>Panel na ekranie telefonu</h3><p>Otworzysz go jednym dotknięciem, jak zwykłą aplikację.</p><div class="b"><button type="button" class="btn po" id="dod">Dodaj do ekranu</button></div><div id="dodJ" role="status"></div></div>'; }
async function dodaj() {
  if (INST) { var p = INST; INST = null; p.prompt(); var w = await p.userChoice; if (w && w.outcome === "accepted") info("Dodano. Szukaj ikony „Panel” na ekranie telefonu."); return; }
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  $("dodJ").innerHTML = "<p>" + (ios ? "Otwórz panel w Safari. Dotknij „Udostępnij” (kwadrat ze strzałką), a potem „Do ekranu początkowego”." : "Dotknij trzech kropek u góry przeglądarki, a potem „Dodaj do ekranu głównego” albo „Zainstaluj aplikację”. Jeśli nie ma tej opcji, wybierz najpierw „Otwórz w Chrome”.") + "</p>";
}
addEventListener("beforeinstallprompt", function (x) { x.preventDefault(); INST = x; });
addEventListener("appinstalled", function () { INST = null; rysuj(); });
function rysKon() {
  var z = Object.keys(BAZY).filter(function (k) { return BAZY[k].admin; });
  $("kon").innerHTML = (z.length ? '<div class="k"><h3>Konto administratora</h3><p>Zalogowano jako <b>' + e(BAZY[z[0]].login) + '</b>.</p><p class="c">' + z.map(function (k) { return BAZY[k].o; }).join(", ") + '</p><div class="b"><button type="button" class="btn" data-wy="1">Wyloguj</button></div></div>' : "") + (z.length < 2 ? logH() : "") +
    dodajH() + '<h2>Panele w aplikacjach</h2><div class="k"><p>Wiadomości, komunikaty i ustawienia salonów są nadal w panelu Salonów.</p><div class="b"><a class="btn" href="https://radomskolastminute.pl/#adm-msg" target="_blank" rel="noopener">Salony</a><a class="btn" href="https://fachowcy.radomskolastminute.pl/#konto" target="_blank" rel="noopener">Fachowcy</a><a class="btn" href="https://awaria.radomskolastminute.pl/" target="_blank" rel="noopener">Mam awarię</a></div></div><p class="c" style="text-align:center;margin-top:18px">Panel, wersja <b>' + e(WERSJA) + "</b></p>";
}
/* ---- dane dla Minutka (asystent.js): tylko odczyt ---- */
var SLUCH = []; function powiedz() { SLUCH.forEach(function (f) { try { f(); } catch (x) { } }); }
function bladAI() { var b = AI && AI.blad; return b && b.kiedy && Date.now() - new Date(b.kiedy).getTime() < 7 * 864e5 ? (b.kod === 429 ? "skończyły się środki albo limit" : b.kod === 400 || b.kod === 401 || b.kod === 403 ? "Google odrzuca klucz" : b.kod === 404 ? "model AI jest niedostępny" : "chwilowy błąd Google") : ""; }
window.PANEL = {
  widok: function () { return ["spr", "zad", "sta", "api", "kon"].indexOf(location.hash.slice(1)) < 0 ? "spr" : location.hash.slice(1); }, nazwa: function (k) { return APKI.filter(function (a) { return a[0] === k; })[0][1]; }, zalezy: ZAL, poZmianie: function (f) { SLUCH.push(f); f(); },
  stan: function () { var l = zadL(), p = l.filter(pilne); return { gotowe: GOTOWE, gotoweZ: !!KON, sprawdzam: SPRAWDZAM, brakKont: niezalog().map(function (k) { return BAZY[k].n; }), adminS: BAZY.s.admin, bledy: BLEDY, zgl: LISTA.map(function (x) { return { z: x.z, h: x.h }; }), pilne: p, pozniej: l.length - p.length, wej: WEJ, wl: API && API.wl, koszt: AI ? { mies: usd(AI.miesiac || {}), razem: usd(AI.razem || {}) } : null, bladAI: bladAI(), plik: PL, nieLicz: nieLicz(), ekran: zEkranu(), wersja: WERSJA, wer: WER, stany: STANY }; }
};
function rysuj() {
  if (!GOTOWE) return; var v = location.hash.slice(1); if (["spr", "zad", "sta", "api", "kon"].indexOf(v) < 0) v = "spr";
  if (!BAZY.s.admin) PL = null;
  if (!document.querySelector("form :focus")) { rysSpr(); rysSta(); rysApi(); rysKon(); }
  if (v === "zad" && !KON) kontrola();
  ["spr", "zad", "sta", "api", "kon"].forEach(function (x) { $(x).hidden = x !== v; }); $("tyt").textContent = { spr: "Zgłoszenia", zad: "Co zaktualizować", sta: "Statystyki", api: "Klucze API", kon: "Konta" }[v];
  document.querySelectorAll("nav a").forEach(function (a) { if (a.hash === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("ile").hidden = !LISTA.length; $("ile").textContent = LISTA.length; powiedz();
}

/* ---- dotknięcia ---- */
document.addEventListener("click", async function (x) {
  var b = x.target.closest("button"); if (!b || b.disabled) return;
  if (b.id === "odsw") { info(""); if (location.hash === "#zad") kontrola(); return wczytaj(); }
  if (b.id === "plW") return $("plI").click();
  if (b.id === "akK") { ZBIOR.kop = (await kopiuj(polecW())) || "nie"; rysZad(); if (ZBIOR.kop === true && $("akK")) $("akK").textContent = "Skopiowane"; return; }
  if (b.id === "akP") { b.disabled = true; b.textContent = "Pobieram…"; ZBIOR.plik = await plikPobierz(); rysZad(); return; }
  if (b.id === "akt") {
    b.disabled = true; b.textContent = "Przygotowuję…"; if (!KON || Date.now() - KON.t > 18e5) await kontrola();
    var kop = await kopiuj(polecW()); ZBIOR = { kop: kop, plik: await plikPobierz() }; rysZad(); scrollTo(0, 0); return;
  }
  if (b.dataset.pol) { var tk = polecJ(POL[b.dataset.pol]); if (await kopiuj(tk)) { b.textContent = "Skopiowane. Wklej w rozmowie"; setTimeout(function () { if (b.isConnected) b.textContent = "Skopiuj polecenie"; }, 4000); } else prompt("Skopiuj:", tk); return; }
  if (b.dataset.kop) { try { await navigator.clipboard.writeText(polec(zadL()[b.dataset.kop])); b.textContent = "Skopiowane. Wklej w rozmowie"; } catch (y) { prompt("Skopiuj:", polec(zadL()[b.dataset.kop])); } return; }
  if (b.dataset.zrob && b.dataset.pew) { try { localStorage.setItem("panel-zrobione", JSON.stringify(zrob().concat(b.dataset.zrob))); } catch (y) { } info("Zadanie zdjęte z listy."); rysZad(); plakZ(); return; }
  if (b.id === "dod") return dodaj();
  if (b.id === "nl") { document.cookie = "lm_nie_licz=1; path=/; SameSite=Lax; Secure; max-age=" + (nieLicz() ? 0 : 34560000) + (/(^|\.)radomskolastminute\.pl$/.test(location.hostname) ? "; domain=radomskolastminute.pl" : ""); return rysSta(); }
  if (b.dataset.wy) { for (var k in BAZY) await BAZY[k].sb.auth.signOut({ scope: "local" }); LISTA = []; WEJ = STAT = AI = API = null; info("Wylogowano."); return wczytaj(); }
  if (b.dataset.i === undefined && !b.dataset.api && !b.dataset.zrob) return;
  var a = b.dataset.zrob ? ["Zrobione"] : b.dataset.api ? apiAkcja(b.dataset.api) : LISTA[b.dataset.i].a[b.dataset.j];
  if (!b.dataset.pew) { b.dataset.pew = 1; b.classList.add("pew"); b.textContent = "Na pewno? Dotknij jeszcze raz"; setTimeout(function () { if (b.isConnected && !b.disabled) { delete b.dataset.pew; b.classList.remove("pew"); b.textContent = a[0]; } }, 5000); return; }
  b.disabled = true; try { await a[2](); info(a[3]); } catch (y) { info(opis(y), 1); } await wczytaj();
});
document.addEventListener("submit", async function (x) {
  if (!x.target.dataset.log) return;
  x.preventDefault(); var f = x.target, g = f.querySelector("button"), l = f.elements.l.value.trim().toLowerCase(), h = f.elements.h.value, zle = [], ok = 0; if (!l || !h || g.disabled) return;
  g.disabled = true; g.textContent = "Loguję…"; info("");
  for (var k of niezalog()) {
    try {
      var o = await BAZY[k].sb.auth.signInWithPassword({ email: l.indexOf("@") >= 0 ? l : l + "@" + BAZY[k].dom, password: h, options: { captchaToken: await robot() } });
      if (o.error) throw new Error(/invalid/i.test(o.error.message) ? "zły login lub hasło" : o.error.message); ok++;
    } catch (y) { zle.push([BAZY[k].n, opis(y)]); }
  }
  if (ok) { f.elements.h.value = ""; document.activeElement.blur(); await wczytaj(); }
  var bez = niezalog().filter(function (k) { return BAZY[k].login; });
  if (zle.length) info(ok || zle.length < 2 ? "Nie udało się zalogować do: " + zle.map(function (q) { return q[0] + " (" + q[1] + ")"; }).join(", ") + "." : zle[0][1].charAt(0).toUpperCase() + zle[0][1].slice(1) + (/[.]$/.test(zle[0][1]) ? "" : "."), 1);
  else info(bez.length ? "To konto nie ma uprawnień administratora." : "Zalogowano.", bez.length);
  g.disabled = false; g.textContent = "Zaloguj się";
});
document.addEventListener("change", function (x) { if (x.target.id === "plI") plikWgraj(x.target.files[0]); });
addEventListener("hashchange", function () { info(""); rysuj(); scrollTo(0, 0); });
document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - OST > 60000 && !document.querySelector("[data-pew]")) wczytaj(); });
$("spr").innerHTML = '<p class="c">Wczytuję…</p>'; wczytaj().then(function () { if (!KON) kontrola(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () { });
})();
