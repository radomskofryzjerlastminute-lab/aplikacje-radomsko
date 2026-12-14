# Radomsko w telefonie – wszystkie aplikacje w jednym miejscu

Jedna strona (PWA) dla wszystkich aplikacji Radomsko Last Minute.
Adres: **https://aplikacje.radomskolastminute.pl**

## Co jest na stronie

1. **☀️ Dziś w Radomsku** – powód, żeby wracać codziennie:
   - **Wywóz śmieci**: mieszkaniec raz wybiera ulicę, a potem widzi najbliższe wywozy i ostrzeżenie „Jutro wywóz – wystaw dziś wieczorem”. Dane pobierane na żywo z `smieci.radomskolastminute.pl/dane.json`.
   - **Wydarzenia**: liczba wydarzeń dziś i w weekend oraz 5 najbliższych, z wyborem miasta. Dane z `wydarzenia.radomskolastminute.pl/events.json`.
   - **Wolne terminy**: liczba wolnych terminów dziś i jutro oraz 3 najbliższe, prosto z bazy Last Minute (klucz publiczny, tylko odczyt).
   - **Porada dnia** z Talerzyka – codziennie inna.
2. **📱 Nasze aplikacje** – 4 karty: opis, cechy, zrzuty ekranu, przyciski Otwórz, Poleć, Kod QR.
3. **✂️ Dla salonów** – wszystkie podstrony salonów w jednym miejscu (Dla salonów, Fryzjer i barber, Kosmetyczka, Masaż i stomatolog), film 25 s, zalety, ekrany aplikacji, przycisk „Załóż konto salonu”.
4. **🎬 Filmy i grafiki** – wszystkie filmy i grafiki z 4 aplikacji, z filtrem. Każdy plik można obejrzeć, pobrać i udostępnić (np. na status WhatsApp).
5. **🆕 Co nowego** – lista zmian. Kto już był na stronie, widzi znaczek „NOWE”.
6. **☕ Postaw kawę** – przycisk buycoffee.to/radomskolastminute i Twój kod QR z filiżanką.
7. **💜 Poleć znajomym** – WhatsApp, Facebook, SMS, kopiuj link, kod QR strony.

Bez reklam, bez ciasteczek, bez logowania. Adres do wywozu zapisuje się tylko w telefonie.

## Pierwsze wgranie (jednorazowo) – tak samo jak „wydarzenia”

1. GitHub → **+** → **New repository**. Nazwa: `aplikacje-radomsko`, **Public**, bez README → **Create repository**.
2. Kliknij **uploading an existing file**. Zaznacz **wszystkie pliki** z folderu (Ctrl+A) i przeciągnij. Wszystko jest w jednym folderze, bez podfolderów.
   - Pliki `CNAME` i `.nojekyll` mogą być ukryte (Windows: Widok → Pokaż → Ukryte elementy).
   - GitHub przyjmuje do 100 plików naraz – tu jest 87, więc zmieści się za jednym razem.
3. **Commit changes**.
4. **Settings → Pages**: Source „Deploy from a branch”, gałąź `main`, folder `/ (root)` → **Save**.
5. **OVH → DNS domeny radomskolastminute.pl** → dodaj rekord:
   - typ **CNAME**, nazwa **aplikacje**, cel **radomskofryzjerlastminute-lab.github.io.**
6. Po 15–60 minutach: **Settings → Pages** → zaznacz **Enforce HTTPS**.

Chcesz inny adres (np. `start.radomskolastminute.pl`)? Zmień go w `CNAME`, `dane-portalu.js` (pole `adres`), `index.html` (4 miejsca z „aplikacje.radomskolastminute.pl”), `robots.txt` i `sitemap.xml`.

## Jak rozbudowywać (bez programowania)

Wszystkie treści są w **`dane-portalu.js`**. Edytujesz go na GitHubie (ołówek → zmiana → Commit).
**Po każdej zmianie** otwórz `sw.js` i podbij numer, np. `portal-v1-2026-12-14` → `portal-v2-2027-01-10`.

### Nowy film
1. Wgraj plik, np. `wyd-film-sylwester.mp4` (najlepiej MP4, do 10 MB, pion 720×1280 albo poziom 1280×720), i okładkę `wyd-film-sylwester.jpg`.
2. W `dane-portalu.js` w sekcji `galeria` dopisz **na początku** listy:
   ```js
   { typ: "film", app: "wydarzenia", t: "Sylwester w Radomsku", plik: "wyd-film-sylwester.mp4", okladka: "wyd-film-sylwester.jpg", pion: true },
   ```
   Okładki nie masz? Wpisz `okladka: ""` – strona pokaże pierwszą klatkę filmu.

### Nowa grafika
```js
{ typ: "grafika", app: "talerzyk", t: "Post na Wielkanoc", plik: "tal-wielkanoc.jpg" },
```

### Nowa aplikacja
W sekcji `aplikacje` skopiuj cały blok `{ ... }` jednej aplikacji, wklej po przecinku i zmień pola. Na dole sekcji jest gotowy przykład.
- `status: "wkrotce"` – karta z napisem „Wkrótce”, bez przycisku Otwórz (dobry sposób, żeby zapowiedzieć nową aplikację).
- Ikonę `ikona-nazwa.png` (192×192) wgraj do folderu.
- Aplikacja sama pojawi się w nagłówku, w kartach i w filtrze galerii.

### Nowość
W sekcji `nowosci` dopisz **na górze**:
```js
{ data: "2027-01-10", app: "smieci", t: "Harmonogram 2027", o: "Nowe terminy wywozu na cały rok." },
```

### Porada dnia
W sekcji `porady` dopisz zdanie na końcu listy.

## Pliki

| Plik | Do czego |
|---|---|
| `index.html` | szkielet strony |
| `dane-portalu.js` | **wszystkie treści** – tu zmieniasz |
| `portal.js` | logika (nie trzeba ruszać) |
| `styl.css` | wygląd |
| `sw.js` | praca offline – podbijaj `CACHE` |
| `zapas-dane.json`, `zapas-events.json` | kopie zapasowe danych, używane tylko gdy tamte strony nie odpowiedzą |
| `lm-*` | zdjęcia i filmy Last Minute |
| `salony-*` | materiały dla salonów |
| `smieci-*`, `wyd-*`, `tal-*` | grafiki Kiedy wywóz?, Wydarzeń, Talerzyka |
| `ikona-*`, `favicon.png`, `og-portal.jpg` | ikony i podgląd linku na Facebooku |
| `kawa-qr.png` | Twój kod QR do kawy |
| `qrcode.js` | biblioteka kodów QR (licencja MIT w pliku) |

## Plan: jak sprawić, żeby strona była chętnie odwiedzana

**1. Powód, żeby wracać codziennie (już na stronie).**
Sekcja „Dziś w Radomsku” zmienia się każdego dnia: jutrzejszy wywóz, wydarzenia dziś i w weekend, wolne terminy, porada. Zachęcaj do **dodania strony do ekranu telefonu** – wtedy działa jak aplikacja „Radomsko” z 4 skrótami.

**2. Jeden link wszędzie.**
- W każdej aplikacji dodaj na dole link „📱 Wszystkie nasze aplikacje → aplikacje.radomskolastminute.pl”. Przykład do wklejenia przed `</footer>`:
  ```html
  <p><a href="https://aplikacje.radomskolastminute.pl/">📱 Wszystkie aplikacje Radomsko Last Minute</a></p>
  ```
- Na naklejkach, ulotce „Dziękuję za kawę” i etykietach salonów – kod QR do portalu.

**3. Stały rytm na Facebooku (10 minut tygodniowo).**
- **Czwartek**: „Plan na weekend w Radomsku” (gotowy tekst z zakładki Poleć w Wydarzeniach) + link do portalu.
- **Niedziela wieczór**: „Wywozy w tym tygodniu” – przypomnienie dla grup osiedlowych i gminnych.
- **Gdy salon doda termin**: krótki post „Dziś wolne o 15:00 u fryzjera – zobacz” z linkiem.
- Grafiki i filmy bierzesz z sekcji „Filmy i grafiki” – przycisk Pobierz.

**4. Grupy lokalne i sołtysi.** Grupy „Radomsko”, osiedlowe, gminne (Gomunice, Kamieńsk, Dobryszyce…). Sołtysom i radom osiedli zaproponuj kod QR na tablicę ogłoszeń – harmonogram śmieci to coś, czego każdy szuka.

**5. Google.** Zgłoś stronę w Google Search Console (plik `sitemap.xml` jest gotowy) i załóż wizytówkę Google „Radomsko Last Minute” z linkiem do portalu.

**6. Sezonowe akcje = wpisy w „Co nowego”.** Święta, Sylwester, harmonogram 2027, ferie dla dzieci, „noworoczne postanowienia” z Talerzykiem. Każda nowość daje znaczek „NOWE” dla stałych gości.

**7. Salony jako ambasadorzy.** Salon z kodem QR na ladzie poleca klientom nie tylko swoje terminy, ale całą „Radomsko w telefonie” – klient zostaje na dłużej.
