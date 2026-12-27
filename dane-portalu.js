/* ================================================================
   DANE PORTALU „Radomsko w telefonie”
   Ten plik możesz zmieniać sam, bez znajomości programowania.
   Zasady:
   - każdy wpis to blok { ... } – kopiujesz cały blok i zmieniasz teksty;
   - między blokami MUSI być przecinek;
   - teksty zawsze w cudzysłowie "..."; nie używaj cudzysłowu w środku tekstu
     (zamiast tego pisz „polskie cudzysłowy”);
   - pliki (zdjęcia, filmy) wgrywasz do tego samego folderu, bez podfolderów,
     a tutaj wpisujesz tylko nazwę pliku, np. "nowy-film.mp4".
     Możesz też wpisać pełny adres, np. "https://radomskolastminute.pl/film-fryzjer.mp4".
   - po każdej zmianie podbij numer CACHE w pliku sw.js.
   ================================================================ */

window.PORTAL = {

  /* ---------- Ustawienia ogólne ---------- */
  adres: "https://aplikacje.radomskolastminute.pl/",
  kawaUrl: "https://buycoffee.to/kawadlalastminute",
  kawaQr: "kawa-qr.png",
  kontakt: "kontakt@radomskolastminute.pl",

  /* Skąd portal pobiera świeże dane do sekcji „Dziś w Radomsku”.
     Gdy adres nie odpowie, portal użyje kopii zapasowej z tego folderu. */
  zrodla: {
    smieci: "https://smieci.radomskolastminute.pl/dane.json",
    smieciZapas: "zapas-dane.json",
    wydarzenia: "https://wydarzenia.radomskolastminute.pl/events.json",
    wydarzeniaZapas: "zapas-events.json",
    supabaseUrl: "https://mqocnmjzvysidskgoxrn.supabase.co",
    supabaseKey: "sb_publishable_evKfPLuliY64gf7bnxFNXw_PtV1FUQr"
  },

  /* ---------- APLIKACJE ----------
     Nowa aplikacja = skopiuj jeden blok i zmień pola.
     status: "dziala" albo "wkrotce" (karta „Wkrótce”, bez przycisku Otwórz).
     kolor: kolor karty, kolor2: drugi kolor gradientu.
     ekrany: zdjęcia/zrzuty pokazywane w pasku pod opisem (od 0 do kilku). */
  aplikacje: [
    {
      id: "lastminute",
      nazwa: "Last Minute Radomsko",
      haslo: "Wolne terminy: fryzjer, kosmetyczka, masaż, stomatolog",
      opis: "Salony i gabinety wpisują wolne okienka, a Ty widzisz je od razu na telefonie. Zadzwoń, napisz SMS albo poproś o termin w aplikacji. Płacisz na miejscu.",
      adres: "https://radomskolastminute.pl/",
      ikona: "ikona-lm.png",
      kolor: "#4c1d95", kolor2: "#7c3aed",
      status: "dziala",
      cechy: ["Terminy na 14 dni", "Zadzwoń lub SMS jednym dotknięciem", "Powiadomienia o nowych terminach", "Przypomnienie przed wizytą", "Kod QR salonu", "Bez prowizji"],
      ekrany: ["lm-og-last-minute.jpg", "salony-ekran.jpg", "lm-film-fryzjer.jpg", "lm-film-uroda.jpg"],
      linki: [
        { t: "✂️ Fryzjer i barber", u: "https://radomskolastminute.pl/fryzjer-radomsko/" },
        { t: "💅 Kosmetyczka", u: "https://radomskolastminute.pl/kosmetyczka-radomsko/" },
        { t: "💆 Masaż i stomatolog", u: "https://radomskolastminute.pl/gabinety-radomsko/" }
      ]
    },
    {
      id: "smieci",
      nazwa: "Kiedy wywóz?",
      haslo: "Harmonogram wywozu śmieci – Radomsko i okoliczne gminy",
      opis: "Wpisz ulicę albo wieś i zobacz najbliższe wywozy: zmieszane, segregowane, bio, popiół i gabaryty. Przypomnienie w kalendarzu telefonu dzień wcześniej.",
      adres: "https://smieci.radomskolastminute.pl/",
      ikona: "ikona-smieci.png",
      kolor: "#14532d", kolor2: "#166534",
      status: "dziala",
      cechy: ["Radomsko i 15 gmin", "Terminy dla Twojej ulicy", "Przypomnienie w kalendarzu", "Stawki opłat", "Bez logowania"],
      ekrany: ["smieci-og.jpg", "smieci-post.jpg"],
      linki: []
    },
    {
      id: "wydarzenia",
      nazwa: "Wydarzenia",
      haslo: "Co się dzieje w Radomsku i okolicy – dziś, jutro, w weekend",
      opis: "Koncerty, teatr, wystawy, kino, sport i wydarzenia dla dzieci w Radomsku, Bełchatowie, Piotrkowie i Częstochowie. Tylko z oficjalnych stron. Przypomnienie w telefonie.",
      adres: "https://wydarzenia.radomskolastminute.pl/",
      ikona: "ikona-wydarzenia.png",
      kolor: "#7c3aed", kolor2: "#db2777",
      status: "dziala",
      cechy: ["Dziś / Jutro / Weekend", "4 miasta", "Zapisz i przypomnij", "Plan na weekend do wysłania", "Dodaj wydarzenie"],
      ekrany: ["wyd-post.jpg", "wyd-status.jpg"],
      linki: []
    },
    {
      id: "talerzyk",
      nazwa: "Talerzyk",
      haslo: "Licznik kalorii ze zdjęcia posiłku",
      opis: "Zrób zdjęcie talerza, a Talerzyk policzy kalorie, białko, węglowodany i tłuszcz. Albo wybierz produkty jak w kasie samoobsługowej. Woda, kroki, waga, witaminy.",
      adres: "https://talerzyk.radomskolastminute.pl/",
      ikona: "ikona-talerzyk.png",
      kolor: "#1f5c43", kolor2: "#2F7D5B",
      status: "dziala",
      cechy: ["Kalorie ze zdjęcia lub głosu", "Ponad 200 polskich produktów", "Woda, kroki, waga", "Witaminy i kolorowy talerz", "Bez konta, dane w telefonie"],
      ekrany: ["tal-ekran-posilki.webp", "tal-ekran-bilans.webp", "tal-ekran-plyny.webp", "tal-ekran-witaminy.webp", "tal-ekran-kolory.webp"],
      linki: []
    },
    {
      id: "rozklad",
      nazwa: "Kiedy odjazd?",
      haslo: "Rozkład jazdy: MPK, pociągi i PKS – Radomsko i okolice",
      opis: "Wybierz przystanek i zobacz, za ile minut masz autobus. W drugiej zakładce pociągi i PKS z Radomska oraz pociągi powrotne. Działa też bez internetu.",
      adres: "https://rozklad.radomskolastminute.pl/",
      ikona: "ikona-rozklad.png",
      kolor: "#17573f", kolor2: "#1f7a58",
      status: "dziala",
      cechy: ["19 linii MPK", "Pociągi z Radomska i do Radomska", "PKS", "Najbliższe przystanki", "Ulubione", "Bez logowania"],
      ekrany: ["rozklad-ekran-przystanek.jpg?v=2", "rozklad-ekran-powroty.jpg?v=2", "rozklad-ekran-linia.jpg?v=2"],
      linki: []
    },
    {
      id: "czynne",
      nazwa: "Czynne teraz",
      haslo: "Otwarta apteka, lekarz w nocy i w święta, pilna pomoc",
      opis: "Zobacz, która apteka jest teraz otwarta i do której godziny. Telefon i dojazd do nocnej pomocy lekarskiej, SOR, dyżurnego dentysty i weterynarza.",
      adres: "https://czynne.radomskolastminute.pl/",
      ikona: "ikona-czynne.png",
      kolor: "#123f6d", kolor2: "#1c5a99",
      status: "dziala",
      cechy: ["35 aptek w Radomsku i powiecie", "Odległość od Ciebie", "Lekarz w nocy i w święta", "SOR i dentysta dyżurny", "Zadzwoń jednym dotknięciem", "Bez logowania"],
      ekrany: ["czynne-ekran-teraz.jpg?v=2", "czynne-ekran-swieto.jpg?v=2", "czynne-ekran-lekarz.jpg?v=2"],
      linki: []
    },
    {
      id: "awaria",
      nazwa: "Mam awarię!",
      haslo: "Cieknie rura, nie ma prądu, czuć gaz? Co zrobić i gdzie dzwonić",
      opis: "Wybierz, co się stało, a zobaczysz krok po kroku, co zrobić najpierw i do kogo zadzwonić. Fachowcy z Radomska i okolic mogą dodać się za darmo.",
      adres: "https://awaria.radomskolastminute.pl/",
      ikona: "ikona-awaria.png",
      kolor: "#2f3740", kolor2: "#4a5561",
      status: "dziala",
      cechy: ["12 domowych awarii", "Pogotowie: gaz, prąd, woda", "Telefony w okolicznych gminach", "Zawory i bezpieczniki w „Mój dom”", "Działa bez internetu", "Fachowcy wpisują się za darmo"],
      ekrany: ["awaria-ekran-start.jpg?v=3", "awaria-ekran-gaz.jpg?v=3", "awaria-ekran-numery.jpg?v=3"],
      linki: [
        { t: "🔧 Jesteś fachowcem? Dodaj się", u: "https://awaria.radomskolastminute.pl/#fachowcy" }
      ]
    },
    {
      id: "spacer",
      nazwa: "Spacer z Minutkiem",
      haslo: "Gra miejska dla dzieci: 8 zagadek po centrum Radomska",
      opis: "Kotek Minutek prowadzi od pomnika do parku. Na każdym przystanku czeka zagadka, a na mecie dyplom z imieniem. Około godziny spaceru.",
      adres: "https://spacer.radomskolastminute.pl/",
      ikona: "ikona-spacer.png",
      kolor: "#0f6fa8", kolor2: "#2c9145",
      status: "dziala",
      cechy: ["8 przystanków", "Czyta na głos", "Dyplom do zapisania", "Bez logowania", "Działa bez internetu"],
      ekrany: ["spacer-ekran-start.jpg", "spacer-ekran-mapa.jpg", "spacer-ekran-dyplom.jpg"],
      linki: []
    },
    {
      id: "prad",
      nazwa: "Brak prądu lub wody",
      haslo: "Planowane wyłączenia prądu, przerwy w wodzie i cieple",
      opis: "Wpisz ulicę i numer, a zobaczysz zapowiedziane wyłączenia prądu w Radomsku i powiecie oraz komunikaty wodociągów w mieście. Telefony alarmowe pod ręką.",
      adres: "https://prad.radomskolastminute.pl/",
      ikona: "ikona-prad.png",
      kolor: "#0f2038", kolor2: "#1173c7",
      status: "dziala",
      cechy: ["Sprawdza Twój adres", "Radomsko i powiat", "Dane PGE i PGK", "Dodaj do kalendarza", "Bez logowania"],
      ekrany: ["prad-ekran-adres.jpg?v=2", "prad-ekran-ok.jpg?v=2", "prad-ekran-lista.jpg?v=2"],
      linki: []
    }
    ,{
      id: "fachowcy",
      nazwa: "Fachowcy",
      haslo: "Mechanik, remont, elektryk i inni: wolne terminy i zlecenia",
      opis: "Znajdź fachowca z wolnym terminem albo opisz zlecenie i poczekaj na telefon. Aplikacja dopiero rusza: jeśli masz firmę usługową, dodaj się za darmo.",
      adres: "https://fachowcy.radomskolastminute.pl/",
      ikona: "ikona-fachowcy.png",
      kolor: "#16323b", kolor2: "#1c7285",
      status: "dziala",
      cechy: ["17 branż", "Wolne terminy", "Zlecenie bez zakładania konta", "Bez prowizji", "Radomsko i okolice"],
      ekrany: ["fachowcy-ekran-start.jpg", "fachowcy-ekran-zlecenie.jpg", "fachowcy-ekran-konto.jpg"],
      linki: [
        { t: "🔧 Masz firmę? Dodaj się", u: "https://fachowcy.radomskolastminute.pl/#konto" }
      ]
    }
    ,{
      id: "zguby",
      nazwa: "Zguby i zwierzaki",
      haslo: "Zaginiony kot lub pies, zgubione i znalezione rzeczy",
      opis: "Dodaj ogłoszenie ze zdjęciem albo sprawdź, czy ktoś już znalazł Twoją zgubę. W zakładce „Co robić?” jest telefon do schroniska. Każde ogłoszenie sprawdzamy przed publikacją.",
      adres: "https://zguby.radomskolastminute.pl/",
      ikona: "ikona-zguby.png",
      kolor: "#4a2a8c", kolor2: "#6f45c4",
      status: "dziala",
      cechy: ["Zwierzaki i rzeczy", "Ze zdjęciem", "Bez zakładania konta", "Telefon do schroniska", "Radomsko i okolice"],
      ekrany: ["zguby-ekran-lista.jpg", "zguby-ekran-dodaj.jpg", "zguby-ekran-corobic.jpg"],
      linki: []
    }
    ,{
      id: "kilowatek",
      nazwa: "Kilowatek",
      haslo: "Co w domu bierze prąd i gdzie oszczędzić",
      opis: "Zaznacz urządzenia, a zobaczysz, ile kosztują. Dodaj rachunek ze zdjęcia i sprawdź, czy kwota się zgadza. Minutek podpowie, od czego zacząć oszczędzanie.",
      adres: "https://kilowatek.radomskolastminute.pl/",
      ikona: "ikona-kilowatek.png",
      kolor: "#12203a", kolor2: "#1f5fbf",
      status: "dziala",
      cechy: ["Koszt każdego urządzenia", "Rachunek ze zdjęcia", "Stawki PGE", "Asystent Minutek", "Bez zakładania konta"],
      ekrany: ["kilowatek-ekran-dom.jpg", "kilowatek-ekran-urzadzenia.jpg", "kilowatek-ekran-minutek.jpg"],
      linki: []
    }
    ,{
      id: "terminy",
      nazwa: "Pamiętnik terminów",
      haslo: "Przegląd auta, OC, dowód, dentysta",
      opis: "Powiedz datę albo zrób zdjęcie polisy, a Minutek zapisze termin. Dodasz go do kalendarza w telefonie, który przypomni na czas.",
      adres: "https://terminy.radomskolastminute.pl/",
      ikona: "ikona-terminy.png",
      kolor: "#7d0c11", kolor2: "#b8161c",
      status: "dziala",
      cechy: ["Data ze zdjęcia", "Zapis głosem", "Dodawanie do kalendarza", "Działa bez internetu", "Bez zakładania konta"],
      ekrany: ["terminy-ekran-lista.jpg", "terminy-ekran-zdjecie.jpg", "terminy-ekran-miesiac.jpg"],
      linki: []
    }
    ,{
      id: "kocieoko",
      nazwa: "Kocie oko",
      haslo: "Lupa i czytanie na głos dla osób, które słabo widzą",
      opis: "Powiększa drobny druk na żywo, czyta na głos etykiety, ulotki, strony i zrzuty ekranu, opisuje zdjęcia i mówi, jaki to kolor. Duże przyciski i napisy.",
      adres: "https://kocieoko.radomskolastminute.pl/",
      ikona: "ikona-kocieoko.png",
      kolor: "#143b4a", kolor2: "#1f6a80",
      status: "dziala",
      cechy: ["Lupa na żywo", "Czytanie na głos", "Opis zdjęcia", "Strony i zrzuty ekranu", "Bez zakładania konta"],
      ekrany: ["kocieoko-ekran-start.jpg", "kocieoko-ekran-lupa.jpg", "kocieoko-ekran-czytanie.jpg"],
      linki: []
    }
    /* PRZYKŁAD nowej aplikacji. Żeby go włączyć, usuń linię z ukośnikiem
       i gwiazdką nad przykładem oraz linię z gwiazdką i ukośnikiem pod nim.
    ,{
      id: "nowa",
      nazwa: "Nazwa aplikacji",
      haslo: "Jedno zdanie, co robi",
      opis: "Dwa zdania opisu.",
      adres: "https://nowa.radomskolastminute.pl/",
      ikona: "ikona-nowa.png",
      kolor: "#0e7490", kolor2: "#0891b2",
      status: "wkrotce",
      cechy: ["Cecha 1", "Cecha 2"],
      ekrany: [],
      linki: []
    }
    */
  ],

  /* ---------- DLA SALONÓW (podstrony salonów i gabinetów) ---------- */
  salony: {
    zaloz: "https://radomskolastminute.pl/#add",
    film: "salony-film.mp4", filmOkladka: "salony-film.jpg",
    podstrony: [
      { t: "Dla wszystkich salonów", o: "Fryzjerzy, kosmetyczki, paznokcie, brwi i rzęsy, masaż, gabinety.", u: "https://radomskolastminute.pl/dla-salonow/", foto: "lm-og-salony.jpg" },
      { t: "Fryzjer i barber", o: "Odwołana wizyta? Zapełnij fotel w 30 sekund.", u: "https://radomskolastminute.pl/fryzjer-radomsko/", foto: "lm-og-fryzjer.jpg" },
      { t: "Kosmetyczka", o: "Paznokcie, brwi, rzęsy i kosmetyka: wolne terminy last minute.", u: "https://radomskolastminute.pl/kosmetyczka-radomsko/", foto: "lm-og-kosmetyczka.jpg" },
      { t: "Masaż i stomatolog", o: "Wolne terminy w gabinetach Radomska i okolic.", u: "https://radomskolastminute.pl/gabinety-radomsko/", foto: "lm-og-gabinety.jpg" }
    ],
    zalety: [
      ["⚡", "30 sekund na termin", "Usługa z ceną albo same wolne godziny, prosto z telefonu."],
      ["💸", "0 zł prowizji", "Bez abonamentu, bez umów, bez reklam."],
      ["🔔", "Powiadomienia dla klientów", "Klienci, którzy obserwują salon lub branżę, dostają powiadomienie."],
      ["📱", "Własny link i kod QR", "Etykieta do druku: klient skanuje i widzi tylko Twój salon."],
      ["💬", "Rezerwacje i czat", "Bez wymiany numerów, odpowiedzi także głosem."],
      ["📊", "Statystyki", "Ile osób oglądało terminy i kliknęło „Zadzwoń”."]
    ],
    ekrany: ["salony-ekran-dodaj.jpg", "salony-ekran-lista.jpg", "salony-ekran-czat.jpg", "salony-ekran-etykieta.jpg", "salony-ekran-statystyki.jpg"]
  },

  /* ---------- GALERIA: filmy i grafiki ----------
     typ: "film" albo "grafika".
     app: lastminute / smieci / wydarzenia / talerzyk / salony (do filtra).
     okladka: zdjęcie pokazywane przed odtworzeniem filmu.
     pion: true dla filmów i grafik pionowych (np. na status / rolkę).
     Nowy film: wgraj plik i dopisz blok NA POCZĄTKU listy – będzie pierwszy. */
  galeria: [
    /* --- FILMY: tylko całe filmy, z dźwiękiem --- */
    { typ: "film", app: "lastminute", t: "Kotek Minutek i masaż dla babci", plik: "minutek-babcia.mp4", okladka: "minutek-babcia.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Kotek Minutek biegnie przez Radomsko", plik: "minutek-bieg.mp4", okladka: "minutek-bieg.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Kotek Minutek u barbera", plik: "minutek-barber.mp4", okladka: "minutek-barber.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Kotek Minutek i bal Mai", plik: "minutek-bal.mp4", okladka: "minutek-bal.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Kotek Minutek pokazuje aplikację", plik: "minutek-telefon.mp4", okladka: "minutek-telefon.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Fryzjer jeszcze dziś?", plik: "lm-fryzjer-dzis.mp4", okladka: "lm-fryzjer-dzis.jpg", pion: true },
    { typ: "film", app: "awaria", t: "Mam awarię! – jak to działa", plik: "awaria-film.mp4?v=2", okladka: "awaria-film.jpg?v=2", pion: true },
    { typ: "film", app: "czynne", t: "Czynne teraz – jak to działa", plik: "czynne-film.mp4", okladka: "czynne-film.jpg", pion: true },
    { typ: "film", app: "smieci", t: "Kiedy wywóz? – jak to działa", plik: "smieci-film.mp4", okladka: "smieci-film.jpg", pion: true },
    { typ: "film", app: "rozklad", t: "Kiedy odjazd? – jak to działa", plik: "rozklad-film.mp4", okladka: "rozklad-film.jpg", pion: true },
    { typ: "film", app: "wydarzenia", t: "Wydarzenia – jak to działa", plik: "wyd-film.mp4", okladka: "wyd-film.jpg", pion: true },
    { typ: "film", app: "talerzyk", t: "Talerzyk – jak to działa", plik: "https://talerzyk.radomskolastminute.pl/film.mp4", okladka: "tal-okladka.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Szukam terminu – jak to działa", plik: "https://radomskolastminute.pl/film-szukam-terminu.mp4", okladka: "lm-szukam.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Kasia znalazła termin jednym dotknięciem", plik: "https://radomskolastminute.pl/film-szukam-terminu-reklama.mp4", okladka: "lm-kasia.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Pokaż to swojej fryzjerce!", plik: "https://radomskolastminute.pl/film-pokaz-fryzjerce.mp4", okladka: "lm-pokaz.jpg", pion: true },
    { typ: "film", app: "salony", t: "Dla salonów – wolny termin w 30 sekund", plik: "salony-film-salon.mp4", okladka: "salony-film-salon.jpg", pion: true },
    { typ: "film", app: "salony", t: "Twój salon też musi tu być", plik: "https://radomskolastminute.pl/film-zglos-salon.mp4", okladka: "lm-zglos.jpg", pion: true },
    /* --- GRAFIKI: tylko gotowe do udostępnienia --- */
    { typ: "grafika", app: "wszystkie", t: "Radomsko w telefonie – wszystkie aplikacje", plik: "og-portal.jpg?v=4" },
    { typ: "grafika", app: "zguby", t: "Zguby i zwierzaki – post", plik: "zguby-post.jpg", pion: true },
    { typ: "grafika", app: "fachowcy", t: "Fachowcy – post", plik: "fachowcy-post.jpg", pion: true },
    { typ: "grafika", app: "spacer", t: "Spacer z Minutkiem – post", plik: "spacer-post.jpg", pion: true },
    { typ: "grafika", app: "prad", t: "Brak prądu lub wody – post", plik: "prad-post.jpg", pion: true },
    { typ: "grafika", app: "awaria", t: "Mam awarię! – post", plik: "awaria-post.jpg?v=2", pion: true },
    { typ: "grafika", app: "awaria", t: "Mam awarię! – zaproszenie dla fachowców", plik: "awaria-fachowcy.jpg", pion: true },
    { typ: "grafika", app: "czynne", t: "Czynne teraz – post", plik: "czynne-post.jpg", pion: true },
    { typ: "grafika", app: "rozklad", t: "Kiedy odjazd? – post", plik: "rozklad-post.jpg", pion: true },
    { typ: "grafika", app: "smieci", t: "Kiedy wywóz? – post", plik: "smieci-post.jpg" },
    { typ: "grafika", app: "wydarzenia", t: "Wydarzenia – post", plik: "wyd-post.jpg" },
    { typ: "grafika", app: "wydarzenia", t: "Wydarzenia – status WhatsApp", plik: "wyd-status.jpg", pion: true },
    { typ: "grafika", app: "talerzyk", t: "Talerzyk – post", plik: "tal-post.jpg" },
    { typ: "grafika", app: "lastminute", t: "Wolne terminy – uroda i zdrowie", plik: "lm-og-last-minute.jpg" },
    { typ: "grafika", app: "salony", t: "Dla salonów i gabinetów", plik: "lm-og-salony.jpg" }
  ],

  /* ---------- NOWOŚCI ----------
     Najnowsze NA GÓRZE. data w formacie RRRR-MM-DD.
     Osoba, która była już na stronie, zobaczy przy nowych wpisach znaczek „NOWE”. */
  nowosci: [
    { data: "2026-12-26", app: "kocieoko", t: "Nowa aplikacja: Kocie oko", o: "Dla osób, które słabo widzą: lupa na żywo, czytanie na głos, opis zdjęcia i kolory." },
    { data: "2026-12-25", app: "terminy", t: "Nowa aplikacja: Pamiętnik terminów", o: "Przegląd auta, OC, dowód, dentysta. Powiedz datę, a Minutek ją zapamięta." },
    { data: "2026-12-25", app: "kilowatek", t: "Nowa aplikacja: Kilowatek", o: "Sprawdź, co w domu bierze najwięcej prądu i gdzie możesz oszczędzić." },
    { data: "2026-12-25", app: "talerzyk", t: "Talerzyk 2.9: asystent Minutek", o: "Powiedz, co jesz, a Minutek zapisze posiłek, pochwali i podpowie, co zjeść." },
    { data: "2026-12-24", app: "wszystkie", t: "Zapytaj Minutka", o: "Napisz krótkie pytanie, a kotek poszuka odpowiedzi: apteka, śmieci, pociąg, wydarzenia." },
    { data: "2026-12-24", app: "zguby", t: "Nowa aplikacja: Zguby i zwierzaki", o: "Dodaj ogłoszenie o zaginionym zwierzaku albo znalezionej rzeczy. Bez zakładania konta." },
    { data: "2026-12-24", app: "fachowcy", t: "Nowa aplikacja: Fachowcy", o: "Wolne terminy mechaników, ekip remontowych i innych. Fachowcy dodają się za darmo." },
    { data: "2026-12-24", app: "spacer", t: "Nowa aplikacja: Spacer z Minutkiem", o: "Gra miejska dla dzieci. 8 zagadek po centrum Radomska i dyplom na mecie." },
    { data: "2026-12-24", app: "prad", t: "Nowa aplikacja: Brak prądu lub wody", o: "Sprawdź, czy PGE zapowiedziało wyłączenie pod Twoim adresem." },
    { data: "2026-12-23", app: "awaria", t: "Nowa aplikacja: Mam awarię!", o: "Co zrobić, gdy cieknie woda, czuć gaz albo nie ma prądu. Numery pogotowi pod ręką." },
    { data: "2026-12-23", app: "czynne", t: "Nowa aplikacja: Czynne teraz", o: "Która apteka jest teraz otwarta i gdzie przyjmuje lekarz w nocy i w święta." },
    { data: "2026-12-23", app: "rozklad", t: "Nowa aplikacja: Kiedy odjazd?", o: "Rozkład jazdy MPK, pociągów i PKS dla Radomska i okolic. Widać, za ile minut odjazd." },
    { data: "2026-12-14", app: "wszystkie", t: "Wszystkie aplikacje w jednym miejscu", o: "Nowa strona: wywóz śmieci, wydarzenia, wolne terminy i porada Talerzyka na jednym ekranie." },
    { data: "2026-12-14", app: "wydarzenia", t: "Wydarzenia na święta i Sylwestra", o: "Lista uzupełniona o koncerty świąteczne i zabawy sylwestrowe w regionie." },
    { data: "2026-12-06", app: "smieci", t: "Stawki opłat za śmieci 2026", o: "W „Kiedy wywóz?” sprawdzisz aktualne stawki w swojej gminie." },
    { data: "2026-12-01", app: "talerzyk", t: "Talerzyk 2.7", o: "Czytelniejsze okno posiłku i nowy film na stronie startowej." }
  ],

  /* ---------- PORADA DNIA (Talerzyk) ----------
     Codziennie pokazuje się inna porada, po kolei. Dopisuj nowe na końcu listy. */
  porady: [
    "Szklanka wody przed posiłkiem pomaga zjeść spokojniej i mniej.",
    "Połowa talerza warzyw to najprostszy sposób na lżejszy obiad.",
    "Zimą pamiętaj o witaminie D – zapytaj lekarza lub farmaceutę o suplementację.",
    "Ryba dwa razy w tygodniu to dobre źródło kwasów omega-3.",
    "Kolorowy talerz = więcej witamin. Dziś dorzuć coś czerwonego lub pomarańczowego.",
    "Spacer po obiedzie, nawet 10 minut, to dodatkowe kroki bez wysiłku.",
    "Słodkie napoje to ukryte kalorie. Spróbuj wody z cytryną.",
    "Kasza, brązowy ryż i pełnoziarniste pieczywo dają więcej błonnika.",
    "Na święta: najpierw mała porcja wszystkiego, dokładka dopiero po chwili.",
    "Białko w każdym posiłku pomaga dłużej czuć sytość.",
    "Jedz powoli – uczucie sytości przychodzi po około 20 minutach.",
    "Kiszona kapusta i ogórki to polska witamina C na zimę."
  ]
};
