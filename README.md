# Artysta

Polska pracownia do nauki rysunku inspirowana [AngleRef](https://angleref.com/). Działa lokalnie w przeglądarce bez konta, serwera i instalowania pakietów.

## Artysta 1.2

Wybierz jeden z pięciu trybów. W każdym możesz otworzyć zdjęcie, dodać je do ulubionych, włączyć sesję na czas albo zaimportować własne zdjęcia z ustawieniem modelu. Zestaw zawiera 51 ujęć, w tym pięć zdjęć z osobnymi kadrami zwierzęcia i jego głowy.

| Tryb | Ujęcia | Narzędzia |
| --- | ---: | --- |
| Portrety | 18 | Czaszka, mimika, intensywność ekspresji, kolorystyka |
| Sylwetki | 8 | Manekin, pięć póz i położenie ośmiu stawów w trzech osiach |
| Głowy zwierząt | 8 | Poglądowa czaszka psowatych i filtr gatunków |
| Zwierzęta | 8 | Czworonóg w czterech pozach, gatunek i pozycja |
| Dłonie | 9 | Strona, jedenaście ustawień, zgięcie pięciu palców, rozstaw i kierunek |

**Osie** nakładają linie pomocnicze. Ogniskowa zmienia perspektywę samego modelu. Suwak **Kąt – Poza** ustala priorytet sortowania. Wybór ustawienia modelu zmienia kolejność wyników, a filtr nad galerią ogranicza je do wybranej kategorii. Dla części gestów w galerii są tylko przybliżone przykłady. Pozy są orientacyjne i opisane ręcznie. Model zwierzęcia pozwala porównać kierunek patrzenia i sylwetkę różnych gatunków, nie odwzorowuje anatomii każdego z nich.

**Kadruj** włącza zapisane zbliżenia. **Dopasuj obrót** wyrównuje przechylenie zdjęcia do modelu. Kadrowanie, obrót i odbicie dotyczą podglądu. Przy każdym zdjęciu z zestawu znajdziesz autora lub zbiór, oznaczenie praw, odnośnik do źródła i, gdy dotyczy, licencję Creative Commons. Kopie w formacie WebP są pomniejszone i udostępniane na tych samych warunkach co oryginały.

## Wersja Windows x64

Uruchom **Artysta.exe**. Program zapisuje wbudowaną pracownię w `%LOCALAPPDATA%\Artysta\pracownia.html` i otwiera ją w osobnym oknie Edge lub Chrome. Wymaga jednej z tych przeglądarek w standardowej lokalizacji. Plik jest niepodpisany.

Wybierz tryb u góry i ustaw trzy kąty modelu. Dodatni obrót Y kieruje twarz w lewo. Wyniki zmieniają się na żywo. Tolerancja oznacza pierwiastek z sumy kwadratów różnic trzech kątów. Możesz wyszukać nazwisko lub źródło, np. NASA.

Aby zbudować plik ze źródeł na Linuksie x86-64, zainstaluj Python 3, GCC i GNU binutils z emulacją i386pep, a następnie uruchom `python3 build.py`.

## Wersja przeglądarkowa ze źródeł

1. [Pobierz ZIP](https://github.com/jacekmiecznikowski/artysta/archive/refs/heads/main.zip) i rozpakuj cały folder.
2. Otwórz **index.html** w Chrome lub Edge. Pliki JS i CSS muszą pozostać obok niego.
3. Obróć model myszką albo suwakami. Najbliższe ujęcia pojawiają się na początku galerii. Kliknij zdjęcie, żeby otworzyć pracownię.

## Pierwsze ćwiczenie

Ustaw obrót na 54°, uniesienie na 10° i przechylenie na −14°. Otwórz zdjęcie Sally Ride. Wybierz **Całe zdjęcie**, aby zobaczyć, z jakiego kadru pochodzi portret. **Resetuj** przywraca kadr twarzy.

Włącz **Rysuj** i zaznacz oś twarzy, linię oczu i kierunek żuchwy. Wyłącz rysowanie, żeby przesuwać fotografię. Włącz **Notan** i sprawdź, które części twarzy łączą się w jeden cień. **Uprość** daje pięć poziomów szarości. Przed zmianą portretu wybierz **Zapisz PNG**, aby zachować kadr z kreskami. Siatka pomocnicza jest widoczna wyłącznie na ekranie.

**Sesja na czas** losuje fotografie z aktualnego widoku. Każda runda trwa od 30 sekund do 5 minut. W postępach znajdziesz czas i rodzaj ukończonych rund. Aplikacja nie ocenia rysunku.

## Zdjęcia i prywatność

- W zestawie jest 46 fotografii z Wikimedia Commons, w tym [NASA S83-32822](https://commons.wikimedia.org/wiki/File:S83-32822.jpg). Nazwy plików, autorzy lub zbiory, kadry i orientacyjne kąty znajdują się w [catalog.js](catalog.js) i [subjects.js](subjects.js). Przycisk źródła otwiera kartę oryginału z informacjami o prawach. Lokalne kopie WebP mają zmniejszoną rozdzielczość.
- Dopasowanie porównuje trzy kąty opisane ręcznie, uwzględniając też lustrzane odbicie. Przy skrajnych pozach różnica może być duża. Model jest uproszczoną bryłą do nauki kierunków.
- Przed dodaniem własnego zdjęcia ustaw odpowiadającą mu pozę. Zdjęcia, ulubione i historia pozostają w pamięci lokalnej przeglądarki. Limit pamięci zależy od przeglądarki. Przeniesienie folderu lub wyczyszczenie danych może spowodować utratę zapisów.

## Sprawdzenie projektu

Opcjonalnie uruchom `node check.cjs` w katalogu projektu. Test sprawdza składnię, integralność obrazów, symetrię dopasowań i współrzędne siatki 3D.

## Zmiany w wersji 1.1

Nowa czaszka ma osobną żuchwę, dwa łuki zębowe i zagłębione oczodoły. Jest to autorski model poglądowy do rysowania. Plik `bone.js` zawiera gotową geometrię. Po zmianach w rzeźbie można go odtworzyć z katalogu projektu poleceniem `python3 sculpt.py` z zainstalowanymi NumPy i SciPy.

W oknie **Dodaj zdjęcia** zaznacz wiele plików i wybierz sposób przypisania pozy.

- **Z modelu 3D** przypisuje wszystkim zdjęciom bieżącą pozę i działa offline.
- **Wykryj na zdjęciach** jest dostępne w trybie portretu. Pobiera bibliotekę MediaPipe Tasks Vision 0.10.14 z jsDelivr i model Face Landmarker z Google. Sama analiza działa lokalnie. To tryb eksperymentalny. Wybiera pojedynczą twarz, szacuje trzy kąty i kadr. Może pominąć zdjęcie przy silnym skręcie, zasłoniętej twarzy lub słabym świetle. W przypadku problemów z pobieraniem użyj trybu ręcznego.

Nowe kopie zdjęć trafiają do IndexedDB. Po imporcie widok **Moje zdjęcia** obejmuje wszystkie kąty. Zmień tolerancję, aby ograniczyć wyniki. Usunięcie zdjęcia w pracowni usuwa tylko jej lokalną kopię.
