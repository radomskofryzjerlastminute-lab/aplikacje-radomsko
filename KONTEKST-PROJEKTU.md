# Radomsko w telefonie (portal) · kontekst projektu

> **Dla AI / nowej sesji:** przeczytaj ten plik i README.md, zanim cokolwiek zmienisz. Po każdej zmianie zaktualizuj sekcję „Historia”. Bez sekretów w repo.

Ostatnia aktualizacja: 2026-12-24 (sw.js `portal-v23-2026-12-24`)

## Czym jest
Jedna strona PWA, która łączy 11 aplikacji właściciela:
- Last Minute Radomsko – https://radomskolastminute.pl (repo `last-minute-radomsko`, Supabase), z podstronami `/dla-salonow/`, `/fryzjer-radomsko/`, `/kosmetyczka-radomsko/`, `/gabinety-radomsko/`;
- Kiedy wywóz? – https://smieci.radomskolastminute.pl (repo `kiedy-wywoz-radomsko`, dane w `dane.json`);
- Wydarzenia – https://wydarzenia.radomskolastminute.pl (repo `wydarzenia-radomsko`, dane w `events.json`);
- Talerzyk – https://talerzyk.radomskolastminute.pl (repo `talerzyk`);
- Kiedy odjazd? – https://rozklad.radomskolastminute.pl (repo `kiedy-odjazd-radomsko`);
- Czynne teraz – https://czynne.radomskolastminute.pl (repo `czynne-teraz-radomsko`).
- Spacer z Minutkiem – https://spacer.radomskolastminute.pl (repo `spacer-z-minutkiem-radomsko`);
- Brak prądu lub wody – https://prad.radomskolastminute.pl (repo `awarie-radomsko`, dane pobiera GitHub Actions);
- Fachowcy – https://fachowcy.radomskolastminute.pl (repo `fachowcy-radomsko`, baza i konta wspólne z „Mam awarię!”);
- Zguby i zwierzaki – https://zguby.radomskolastminute.pl (repo `zguby-radomsko`, tabele `zguby*` w bazie Last Minute);
- Mam awarię! – https://awaria.radomskolastminute.pl (repo `mam-awarie`, osobna baza Supabase z kontami fachowców).

Portal: repo `aplikacje-radomsko`, adres https://aplikacje.radomskolastminute.pl (DNS OVH: CNAME `aplikacje` → `radomskofryzjerlastminute-lab.github.io.`).

## Architektura
- Statyczne pliki na GitHub Pages, **wszystko w jednym folderze, bez podfolderów** (wymóg właściciela – wgrywa przez stronę GitHuba).
- Treści w `dane-portalu.js` (aplikacje, salony, galeria, nowości, porady). Logika w `portal.js`, wygląd w `styl.css`.
- „Dziś w Radomsku” pobiera na żywo: `dane.json` (wywozy), `events.json` (wydarzenia), Supabase REST `salons` i `slots` (klucz publiczny, tylko odczyt, zasady RLS). Gdy coś nie odpowie: kopie `zapas-*.json` albo zwykły link do aplikacji.
- Logika numerów domów i harmonogramu przepisana z `kiedy-wywoz-radomsko/app.js` (`numMatch`, `needsNumber`, `scheduleFor`). Przy zmianie formatu `dane.json` trzeba ją zaktualizować także tutaj.
- localStorage: `portal_smieci` (adres), `portal_miasto` (miasto wydarzeń), `portal_ostatnia` (data ostatniej wizyty – znaczek NOWE).
- Test: `?dzis=RRRR-MM-DD` ustawia dzień.

## Preferencje właściciela
Rozmowa po polsku, instrukcje krok po kroku z nazwami przycisków. Oddawać ZIP ze wszystkimi plikami i listę zmienionych plików. Po zmianie: test 390×844, bez błędów JS i 404, podbić `CACHE` w `sw.js` i `?v=` w `index.html`.

## Historia
- 2026-12-14 – pierwsza wersja portalu: Dziś w Radomsku, 4 aplikacje, sekcja dla salonów (4 podstrony), galeria 39 filmów i grafik, nowości, kawa z QR, poleć.

- 2026-12-23 – dodane aplikacje Kiedy odjazd? i BezUsterek (razem 6), nagłówek w układzie 3 × 2.
- 2026-12-23 – aplikacja do odbioru mieszkań zdjęta z portalu na życzenie właściciela (zostaje 5). Pod własnym adresem działa dalej. Plików `odbior-*` i `ikona-odbior.png` portal już nie używa.
- 2026-12-23 – dodana aplikacja Czynne teraz (razem 6).
- 2026-12-23 – w galerii film „Kiedy odjazd? – jak to działa” (`rozklad-film.mp4`, okładka `rozklad-film.jpg`).
- 2026-12-23 – w galerii film „Kiedy wywóz? – jak to działa” (`smieci-film.mp4`, okładka `smieci-film.jpg`).
- 2026-12-23 – w galerii film „Czynne teraz – jak to działa” (`czynne-film.mp4`, okładka `czynne-film.jpg`).
- 2026-12-23 – porządek w galerii (z 42 do 16 pozycji): tylko całe filmy z dźwiękiem i gotowe grafiki, dwa działy. Zdjęte krótkie ujęcia, zdjęcia, powtórki i stare logo; pliki zostały w repozytorium. 4 filmy Last Minute są wczytywane z radomskolastminute.pl. `og-portal.jpg` ma 6 aplikacji.
- 2026-12-23 – w galerii grafiki `czynne-post.jpg` i `rozklad-post.jpg` (1080×1350, z kodem QR).
- 2026-12-23 – w galerii film „Wydarzenia – jak to działa” (`wyd-film.mp4`, okładka `wyd-film.jpg`).
- 2026-12-23 – kotek na filmach nazywa się Minutek (maskotka Radomsko Last Minute). W galerii 4 filmy: `minutek-bieg`, `minutek-barber`, `minutek-bal`, `minutek-telefon` (.mp4 + okładki .jpg).
- 2026-12-23 – kafelek „Wywóz śmieci”: przyjmuje ulicę z numerem w jednym polu, własna lista podpowiedzi (działa na telefonach), a zamiast „Brak” podaje powód (wąski wjazd / koniec ogłoszonych terminów) i telefon. Odświeżony `zapas-dane.json`.
- 2026-12-23 – maskotka: kotek Minutek na ekranie startowym (`minutek.webp` – ruchomy, `minutek-stoi.webp` – dla osób z wyłączonymi animacjami). Po dotknięciu podskakuje.
- 2026-12-23 – w galerii film „Fryzjer jeszcze dziś?” (`lm-fryzjer-dzis.mp4`). Kafelek „Wolne terminy” nie pokazuje liczb równych 0 (życzenie właściciela).
- 2026-12-23 – w galerii film „Kotek Minutek i masaż dla babci” (`minutek-babcia.mp4`, 2 minuty, okładka `minutek-babcia.jpg`), pierwszy na liście.

- 2026-12-23 – dodana aplikacja Mam awarię! (razem 7).
- 2026-12-23 – w galerii film `awaria-film.mp4` i grafiki `awaria-post.jpg`, `awaria-fachowcy.jpg`; `og-portal.jpg` pokazuje 7 aplikacji.
- 2026-12-24 – dodane Spacer z Minutkiem, Brak prądu lub wody, Fachowcy oraz Zguby i zwierzaki (razem 11), 2 grafiki w galerii, lżejszy `minutek.webp`. `og-portal.jpg` pokazuje jeszcze 7 aplikacji.
