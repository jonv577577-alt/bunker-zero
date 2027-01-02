# BUNKER ZERO · 009 · Unter Tage

[Im Browser spielen](https://jonv577577-alt.github.io/bunker-zero/) · [Qualitätsstand](QUALITAET.md)

BUNKER ZERO ist ein isometrisches Solo-Survivalspiel. Die eigene JavaScript-Engine verwaltet Szenen, den festen Simulationstakt von 60 Hz, das Laden der Grafik und die Auflösung des Canvas. Sie verwendet Canvas 2D und Web Audio im Browser. Die 3D-Modelle und Animationen werden vorab in Blender gerendert.

## Erste Expedition

1. Mit **Spielen** starten. Der goldene Pfeil markiert das Missionsziel. Links laufen, rechts **Feuer** halten oder zum Zielen ziehen. Ein Magazin enthält zwölf Schuss. Antippen der Munitionsanzeige lädt frühzeitig nach.
2. In der Nähe einer Kiste oder eines roten Rucksacks auf **Öffnen** oder **Durchsuchen** tippen. Beide Optionen übernehmen alle Vorräte. Das Extra lässt sich nutzen oder für zusätzliches Metall zerlegen. Ausrüstung und Zellen gelten für die aktuelle Expedition.
3. Eine Energiezelle aus einem Rucksack zum Funkmast bringen. Aktivieren und den türkisen Kreis acht Sekunden halten. Beim Verlassen pausiert die Verbindung. Zwei Wellen und zwei rot markierte Impulse abwehren. Ein Impuls trifft nach 1,25 Sekunden für bis zu 26 LP. Rechtzeitig ausweichen.
4. Die legendäre Kiste öffnen. Dem türkisen Pfeil folgen und am Bunker **Sichern** drücken. Alternativ früher mit der Beute umkehren. Das Sichern heilt und erzeugt eine neue Expedition.

Pro Karte gibt es drei gewöhnliche, drei seltene und zwei epische Kisten. Die neunte, legendäre Kiste erscheint erst nach der Mission. Jede Kiste enthält Metall, Nahrung und ein Extra. Panzerplatten fangen 30 Schaden ab, Kernmunition verstärkt zwölf Schuss, ein Schnellverschluss beschleunigt 20 Schuss und ein Traumapack heilt bis zu 55 LP.

## Unter Tage – der begehbare Bunker

Betritt am sicheren Eingang den Bunker (Taste G oder **Bunker betreten**). Die laufende Expedition und der Rucksack bleiben beim Betreten erhalten. Drinnen bewegst du dich mit dem gleichen Stick und kannst mit F bzw. **Interagieren** an Räume, Bewohner und Zugänge herantreten.

- **Mara** hat einen neuen Suchauftrag. Eine Ration Nahrung zu Ivo im Wald bringen, Ivo auf dem Rückweg begleiten und am Eingang sichern. Dafür ist kein Abschuss erforderlich. Ivo lebt erst nach erfolgreicher Sicherung dauerhaft in der Basis. Nach Tod oder Neuladen bleibt der Suchauftrag offen.
- **Etage 1**: drei Bauplätze, davon einer mit Generator. Jeder Platz ist individuell belegbar. Für 14 Metall lässt sich der Tiefsektor mit drei weiteren Bauplätzen öffnen. Am Schacht die Etage wechseln; der Ausgang auf Etage 1 führt wieder in die laufende Expedition.
- Räume lassen sich auf Stufe 2 erweitern und mit anteiliger Metallrückgabe demontieren. Die Stromverteilung erfolgt in Reihenfolge der Bauplätze; unversorgte Räume sind deaktiviert.
- Die Versorgung läuft nur bei gesicherten Expeditionen weiter, nicht in Echtzeit. Jeder Bewohner braucht eine Nahrung; unzureichende Versorgung senkt die Moral. Schlechte Moral reduziert den Werkstattertrag. Neue Bewohner oder Bauten kosten beim Betreten nicht automatisch Ressourcen. Mit Ivo ist ein einmaliger Vorratsauftrag pro Expeditionstag verfügbar.
- Wähle zwischen Generator (4/7 Strom), Hydrokultur (3/5 Nahrung), Werkstatt (2/4 Metall), Klinik (20/35 Schutzpunkte beim Beginn einer neuen Expedition) und Quartier (7/14 Moral). Räume außer Generator brauchen je nach Typ und Stufe Strom.

## Ausbau

Jede Stufe bringt 10 zusätzliche maximale LP. Der Ausbau kostet die aktuelle Stufe mal fünf Metall aus dem Lager.

| Stufe | Nutzen |
| --- | --- |
| 2 | Die Drohne markiert erreichbare Beute und erhöht die Reichweite für die Bergung. |
| 3 | Die Drohne schießt außerhalb des Bunkers auf sichtbare Feinde. |
| 4 | Zwei Nahrung heilen bis zu 55 statt 35 LP. |
| 5 | Reichweite für die Bergung steigt auf 3,15 Karteneinheiten. |
| 6 | Die Drohne verursacht zwei Schaden pro Treffer. |
| 7 | Die erste tödliche Verletzung pro Expedition löst eine Notrettung mit Beute aus. Danach am Bunker sichern. |

## Bedienung und Speicher

Mit WASD oder Pfeilen laufen, Leertaste zum automatischen Zielen und Schießen. F öffnet Funde oder aktiviert den Mast. R lädt nach, H heilt, E sichert und B baut aus. Esc pausiert. Musik und Effekte lassen sich im Pausenmenü getrennt einstellen. Auf Mobilgeräten startet der Ton nach einer Interaktion.

Der Wechsel ins Startmenü hält die Expedition an. Beim Neuladen gehen ungesicherte Funde verloren. Lager, Stufe und abgeschlossene Expeditionen liegen lokal in bz.save und bz.backup im bisherigen Schema 1. Version 009 speichert die Bunkeretagen, Räume, Bewohner, Moral und Aufträge als optionalen Zusatz shelter. Ein alter Spielstand bleibt ohne Migration der vorhandenen Werte nutzbar. Neue Basisaktionen werden sofort gespeichert; der Rucksack weiterhin erst beim Sichern. Löschen der Browserdaten kann den Fortschritt entfernen. Kein Cloud-Speicher und kein Mehrspielerbetrieb.

## Entwicklung

Das Repository enthält alle Laufzeitdateien. GitHub Pages veröffentlicht den Zweig gh-pages aus dem Stammverzeichnis. Für Updates erst Beute sichern und im Pausenmenü das angebotene Update laden. Bei neuen Builds die Cache-Version in sw.js erhöhen und geänderte Abhängigkeiten im Cache berücksichtigen.

    node legacy-test.js
    node --test test.js
    python3 -m http.server 8000

Die Grafiken lassen sich mit Blender 4.3.2 und ImageMagick 7 über den folgenden Befehl neu erzeugen. Er ersetzt die WebP-Dateien im Projekt. Die Zwischenergebnisse bleiben unter build/.

    bash art/build.sh

Nur die Innenraum-Modelle neu rendern: `bash art/interior.sh`. Die weiteren Tests und die offenen Gerätemessungen stehen in der Qualitätstabelle.
