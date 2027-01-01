# BUNKER ZERO · 007 · Nordwald

Isometrischer Solo-Prototyp. Die Dateien im Hauptverzeichnis sind direkt als statische Website nutzbar. Kein Build, kein Konto im Spiel und keine externen Pakete nötig.

## GitHub Pages

Die entpackten Dateien gehören in das Hauptverzeichnis des Spiel-Repositorys. Die index.html muss direkt dort liegen. Bei GitHub Free ist für Pages ein öffentliches Repository erforderlich. Damit sind auch die Spieldateien öffentlich. In Settings → Pages unter „Deploy from a branch“ den verwendeten Branch (z. B. main) und „/ (root)“ auswählen und speichern. Den dort angezeigten Link in Safari öffnen und über Teilen zum Home-Bildschirm hinzufügen.

## Spiel

- Im Querformat mit dem linken Stick laufen. Kisten beim Vorbeilaufen einsammeln. Zum Schießen Feuer halten. Deckung unterbricht die Sichtlinie.
- Das Kreuz verbraucht zwei Nahrung für bis zu 35 Lebenspunkte. Zuerst verbrauchst du Beute, danach Lagervorräte.
- Folge dem türkisen Pfeil zur markierten Zone. Mit „Sichern“ die Expedition abschließen. Goldene Kisten bringen je zwei Metall. Mit fünf Metall im Lager kannst du das erste Mal ausbauen.
- Tastaturbelegung mit WASD oder Pfeilen, Leertaste für Feuer, E zum Sichern, B zum Ausbauen, H zum Heilen und Esc für Pause.

## Speicherung und Updates

Lager, abgeschlossene Expeditionen und Bunkerstufe werden im lokalen Browserspeicher abgelegt. Schema 1 mit bz.save und bz.backup aus 003 bleibt erhalten. Ungesicherte Beute geht bei Tod oder Neuladen verloren. Es gibt keine Cloud-Synchronisation. Ein anderer Browser oder eine andere Webadresse kann einen getrennten Speicher verwenden. Gelöschte Browserdaten können den Spielstand entfernen.

Die erste Installation des Offline-Caches benötigt eine HTTPS-Verbindung oder localhost. Bei einem verfügbaren Update erst die Beute sichern, dann im Pausenmenü aktualisieren. Für eine Folgeversion den Cache-Namen in sw.js erhöhen und neue Dateien zur Liste hinzufügen.

## Entwicklungsstand

007 baut auf dem verfügbaren Quellstand 003 auf. Die protokollierten Korrekturen von 004 und 005 wurden neu implementiert. Die beiden Zwischenarchive standen für einen direkten Vergleich nicht zur Verfügung.

Mit Node.js im Projektordner ausführen

    node legacy-test.js
    node --test test.js

Neun ursprüngliche Prüfungen und 21 Tests bestanden. Die neuen Tests umfassen 30 Karten, Sichtlinien, Bewegung, Schaden, Steuerung, Speichern, Überlauf und Offline-Abrufe. DOM, Canvas, Touch-Ereignisse und Service Worker sind in den entsprechenden Tests simuliert. Darstellung, Bildrate, Offline-Neustart und Installation in Safari auf einem echten iPhone sowie die Veröffentlichung auf GitHub Pages sind noch ungeprüft. Kein Mehrspielerbetrieb.

## Grafik in Version 007

Die 3D-Modelle werden in Blender 4.3.2 mit Cycles gerendert. Für den mobilen Browser nutzt das Spiel vier kompakte WebP-Dateien. Spielfigur und Gegner haben jeweils acht Blickrichtungen, einen Ruhemodus, acht Laufphasen und einen Angriff. Der Laufzyklus richtet sich nach dem zurückgelegten Weg. Der Boden zeigt kurzzeitig Fußspuren. Die vorherigen Vektorgrafiken springen ein, falls ein Bild fehlt.

Mit Blender 4.3 und ImageMagick 7 im Suchpfad erzeugt der folgende Befehl die Grafiken aus den Modell- und Animationsdaten erneut.

    bash art/build.sh

Die vier WebP-Dateien im Hauptverzeichnis werden dabei ersetzt. Zwischenbilder landen lokal unter build/. Der Browser braucht keine Blender-Installation. Die Vorschau der Spielwelt wurde über eine simulierte Joystick-Route in einem Canvas außerhalb des Browsers geprüft. Echte iPhone-Bildrate, Safari-Installation und Touch-Bedienung bleiben offen.
