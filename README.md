# Artysta

Polska pracownia do nauki portretu inspirowana [AngleRef](https://angleref.com/). Działa lokalnie w przeglądarce bez konta, serwera i instalowania pakietów.

## Wersja Windows x64

Uruchom **Artysta.exe**. Program zapisuje wbudowaną pracownię w `%LOCALAPPDATA%\Artysta\pracownia.html` i otwiera ją w osobnym oknie Edge lub Chrome. Wymaga jednej z tych przeglądarek w standardowej lokalizacji. Plik jest niepodpisany.

Po lewej wybierz czaszkę lub głowę i ustaw trzy kąty. Dodatni obrót Y kieruje twarz w lewo. Wyniki zmieniają się na żywo. Tolerancja oznacza pierwiastek z sumy kwadratów różnic trzech kątów. Możesz wyszukać nazwisko lub źródło, np. NASA.

Aby zbudować plik ze źródeł na Linuksie x86-64, zainstaluj Python 3, GCC i GNU binutils z emulacją i386pep, a następnie uruchom `python3 build.py`.

## Wersja przeglądarkowa ze źródeł

1. [Pobierz ZIP](https://github.com/jacekmiecznikowski/artysta/archive/refs/heads/main.zip) i rozpakuj cały folder.
2. Otwórz **index.html** w Chrome lub Edge. Pliki JS i CSS muszą pozostać obok niego.
3. Obróć głowę myszką albo suwakami. Najbliższe ujęcia pojawiają się na początku galerii. Kliknij zdjęcie, żeby otworzyć pracownię.

## Pierwsze ćwiczenie

Ustaw obrót na 54°, uniesienie na 10° i przechylenie na −14°. Otwórz zdjęcie Sally Ride. Wybierz **Całe zdjęcie**, aby zobaczyć, z jakiego kadru pochodzi portret. **Resetuj** przywraca kadr twarzy.

Włącz **Rysuj** i zaznacz oś twarzy, linię oczu i kierunek żuchwy. Wyłącz rysowanie, żeby przesuwać fotografię. Włącz **Notan** i sprawdź, które części twarzy łączą się w jeden cień. **Uprość** daje pięć poziomów szarości. Przed zmianą portretu wybierz **Zapisz PNG**, aby zachować kadr z kreskami. Siatka pomocnicza jest widoczna wyłącznie na ekranie.

**Sesja na czas** losuje fotografie z aktualnego widoku. Każda runda trwa od 30 sekund do 5 minut. W postępach znajdziesz czas i rodzaj ukończonych rund. Aplikacja nie ocenia rysunku.

## Zdjęcia i prywatność

- W zestawie jest 18 fotografii z Wikimedia Commons, w tym [NASA S83-32822](https://commons.wikimedia.org/wiki/File:S83-32822.jpg). Nazwy plików, autorzy lub zbiory, kadry i orientacyjne kąty znajdują się w [catalog.js](catalog.js). Przycisk źródła otwiera kartę oryginału z informacjami o prawach. Lokalne kopie WebP mają zmniejszoną rozdzielczość.
- Dopasowanie porównuje trzy kąty opisane ręcznie, uwzględniając też lustrzane odbicie. Przy skrajnych pozach różnica może być duża. Model jest uproszczoną bryłą do nauki kierunków.
- Przed dodaniem własnego zdjęcia ustaw odpowiadającą mu pozę. Zdjęcia, ulubione i historia pozostają w pamięci lokalnej przeglądarki. Limit pamięci zależy od przeglądarki. Przeniesienie folderu lub wyczyszczenie danych może spowodować utratę zapisów.

## Sprawdzenie projektu

Opcjonalnie uruchom `node check.cjs` w katalogu projektu. Test sprawdza składnię, integralność obrazów, symetrię dopasowań i współrzędne siatki 3D.

## Zmiany w wersji 1.1

Nowa czaszka ma osobną żuchwę, dwa łuki zębowe i zagłębione oczodoły. Jest to autorski model poglądowy do rysowania. Plik `bone.js` zawiera gotową geometrię. Po zmianach w rzeźbie można go odtworzyć z katalogu projektu poleceniem `python3 sculpt.py` z zainstalowanymi NumPy i SciPy.

W oknie **Dodaj zdjęcia** zaznacz wiele plików i wybierz sposób przypisania pozy.

- **Z modelu 3D** przypisuje wszystkim zdjęciom bieżącą pozę i działa offline.
- **Wykryj na zdjęciach** pobiera bibliotekę MediaPipe Tasks Vision 0.10.14 z jsDelivr i model Face Landmarker z Google. Sama analiza działa lokalnie. To tryb eksperymentalny. Wybiera pojedynczą twarz, szacuje trzy kąty i kadr. Może pominąć zdjęcie przy silnym skręcie, zasłoniętej twarzy lub słabym świetle. W przypadku problemów z pobieraniem użyj trybu ręcznego.

Nowe kopie zdjęć trafiają do IndexedDB. Po imporcie widok **Moje zdjęcia** obejmuje wszystkie kąty. Zmień tolerancję, aby ograniczyć wyniki. Usunięcie zdjęcia w pracowni usuwa tylko jej lokalną kopię.
