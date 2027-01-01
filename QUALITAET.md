# BUNKER ZERO · Qualitätsstand 008

Ziel sind mindestens 90 von 100 Punkten je Bereich. Die Ergebnisse unten dokumentieren die Testabdeckung. Eine bestandene Funktionsprüfung ist keine Punktbewertung. Die Beurteilung durch Spieler und die Messung auf dem Zielgerät stehen aus.

| Bereich | Ziel | Belegt | Noch zu prüfen oder zu bauen |
| --- | ---: | --- | --- |
| Grafik und Animation | 90/100 | Blender-Renderings für Titel, Figuren, sechs Ausbauten, Drohne und Beute. Acht Richtungen und Atlasgrößen im Test. | Lesbarkeit auf dem iPhone und unter Verdeckung testen. |
| Spielspaß | 90/100 | Expedition mit Bergen, Entscheidung, Verteidigung und Rückweg simuliert. | Fremdtests mit neuen Spielern, Frust und Wiederholungen auswerten. |
| Steuerung | 90/100 | Abbruch von Berührungen, Pause, Startmenü in sechs Bildschirmgrößen, Zielrichtung geprüft. | Zwei Daumen, Displayausschnitt, Eingabeverzögerung und Drehung unter iOS. |
| Kampf | 90/100 | Deckung, Geschossflug, Nachladen, Schutz und Ausweichen geprüft. | Zielhilfe und Feindstärke in mehreren echten Runden abstimmen. |
| Basenbau | 90/100 | Sieben feste Stufen mit Effekten. Drohne und Notrettung im Test. | Freies Platzieren, Reparatur und Verteidigung fehlen. |
| Langzeitmotivation | 90/100 | 50 Karten mit überprüfter Beuteverteilung. Ein Funkauftrag. | Weitere Orte und Missionen, Fortschritt nach Stufe 7. |
| Musik und Ton | 90/100 | Zwei Musikschleifen, Ereigniseffekte, Regelung und Wechsel der Lautstärken simuliert. | Lautsprecher, Kopfhörer, Stummschaltung und Unterbrechungen auf iOS prüfen. |
| Performance | 90/100 | Gleiche Simulationsschritte bei simulierten 30, 60 und 120 Bildern pro Sekunde. | Tatsächliche Bildzeiten, Energie und Speicher über 20 Minuten messen. |
| Multiplayer und Sprachchat | 90/100 | Solo-Modus vorhanden. | Netzwerkbetrieb, Server, Sprachchat, Stummschalten und Melden fehlen. |
| Datensicherheit | 90/100 | Lokales Backup, ungültige Daten, Überlauf und fehlgeschlagenes Speichern geprüft. | Gerätewechsel und Verlust lokaler Daten sind nicht abgesichert. |
| Updates | 90/100 | Offline-Abruf aller Spielressourcen bei simuliertem Netzausfall geprüft. | Wechsel von 007 auf 008 und Offline-Neustart auf einem installierten iPhone prüfen. |

## Tests der Version 008

36 automatisierte Tests und 9 ältere Einzelprüfungen bestanden. Die DOM-, Touch-, Audio- und Cache-Tests verwenden Testobjekte. Die Grafikvorschau nutzt einen separaten Canvas mit der echten Spiellogik und gerenderten WebP-Dateien. Sie zeigt die Spielwelt ohne die Bedienelemente des Browsers. Der Ton der Vorschau wurde anhand der aufgezeichneten Spielereignisse abgemischt.

Zwei reproduzierte Verläufe auf der ersten Karte unterscheiden sich im Verhalten am Funkmast. Ohne Ausweichen verblieben vor der Rückkehr 48 LP. Mit Ausweichen blieben 100 LP. Im zweiten Lauf wurden 28 Metall gesichert, 5 davon für die Drohne ausgegeben und Stufe 2 mit 110 LP erreicht.

## Nächste Prüfungen

1. Auf einem iPhone die erste Expedition mit zwei Daumen absolvieren und Zielhilfe, HUD, Audio und Ladezeit messen.
2. Den installierten Spielstand nach Aktualisierung und Flugmodus gegen das Lager vor der Aktualisierung prüfen.
3. Einen zweiten Auftrag mit einer anderen Entscheidung als dem Halten einer Zone testen. Danach eine Stichprobe mit Spielern dokumentieren.
