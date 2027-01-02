# BUNKER ZERO · Qualitätsstand 017

Jonas hat das Gesamtziel auf 95/100 im Durchschnitt erhöht; jeder Bereich soll zunächst mindestens 85/100 erreichen. Es werden keine fiktiven Punktzahlen vergeben. Die Ergebnisse unten dokumentieren die Testabdeckung. Eine bestandene Funktionsprüfung ist keine Punktbewertung. Die Beurteilung durch Spieler und die Messung auf dem Zielgerät stehen aus.

| Bereich | Ziel | Belegt | Noch zu prüfen oder zu bauen |
| --- | ---: | --- | --- |
| Grafik und Animation | 85/100 | Blender-Renderings für Titel, Figuren, Ausbauten, Drohne, Beute, sechs Innenraummodule und zwei Bewohner. Beide Innenetagen mit echten Texturen auf Canvas bei 896×414 und 667×375 gerendert und visuell geprüft. | Lesbarkeit auf dem iPhone und unter Verdeckung testen. |
| Spielspaß | 85/100 | Funkauftrag und neuer vollständiger Rettungsdurchlauf mit Nahrung, Begleitung, Rückkehr und Sicherung ohne Schüsse simuliert. | Fremdtests mit neuen Spielern, Frust und Wiederholungen auswerten. |
| Steuerung | 85/100 | Abbruch von Berührungen, Pause, Startmenü in sechs Bildschirmgrößen, Zielrichtung, Beschleunigung, Bremsung, Richtungswechsel, Innenraumkollisionen geprüft. | Zwei Daumen, Displayausschnitt, Eingabeverzögerung und Drehung unter iOS. |
| Kampf | 85/100 | Deckung, Geschossflug, Nachladen, Schutz und Ausweichen geprüft. | Zielhilfe und Feindstärke in mehreren echten Runden abstimmen. |
| Basenbau | 85/100 | Sieben bisherige Außenstufen plus zwei begehbare Etagen, sechs wählbare Bauplätze, fünf Raumtypen mit zwei Stufen, Stromverteilung, Demontage, Versorgungsfortschritt getestet. | 013: frei wählbare Außenrasterfelder, vier Bauteile, Schäden, Reparatur und zwei Angriffswellen geprüft. Weitere Etagen und komplexere Energieverteilung fehlen. |
| Langzeitmotivation | 85/100 | 50 Karten mit überprüfter Beuteverteilung und Rettungsposition. Zwei Missionen, Bewohner, tägliche Versorgung und wiederkehrender Vorratsauftrag. | Weitere verzweigte Missionen, zusätzliche Basisinhalte und Langzeittests. |
| Musik und Ton | 85/100 | Zwei Musikschleifen, Ereigniseffekte, neue Schacht-Effekte und Lüftungsgeräusch im Bunker. Lautstärkeregelung und Wechsel per Audio-Mock geprüft. | Lautsprecher, Kopfhörer, Stummschaltung und Unterbrechungen auf iOS prüfen. |
| Performance | 85/100 | Gleiche Simulationsschritte bei simulierten 30, 60 und 120 Bildern pro Sekunde. | Tatsächliche Bildzeiten, Energie und Speicher über 20 Minuten messen. |
| Multiplayer und Sprachchat | 85/100 | Solo-Modus vorhanden. | Netzwerkbetrieb, Server, Sprachchat, Stummschalten und Melden fehlen. |
| Datensicherheit | 85/100 | Lokales Backup, ungültige Daten, Überlauf, fehlgeschlagenes Speichern sowie Erhalt des alten Schema-1-Lagers, Ausbau- und Auftrags-Speicher geprüft. | Gerätewechsel und Verlust lokaler Daten sind nicht abgesichert. |
| Updates | 85/100 | Offline-Abruf aller Spielressourcen bei simuliertem Netzausfall geprüft. | Upgrade 014 → 015 und Offline-Neustart auf installiertem iPhone prüfen. |

## Tests der Version 008

36 automatisierte Tests und 9 ältere Einzelprüfungen bestanden. Die DOM-, Touch-, Audio- und Cache-Tests verwenden Testobjekte. Die Grafikvorschau nutzt einen separaten Canvas mit der echten Spiellogik und gerenderten WebP-Dateien. Sie zeigt die Spielwelt ohne die Bedienelemente des Browsers. Der Ton der Vorschau wurde anhand der aufgezeichneten Spielereignisse abgemischt.

Zwei reproduzierte Verläufe auf der ersten Karte unterscheiden sich im Verhalten am Funkmast. Ohne Ausweichen verblieben vor der Rückkehr 48 LP. Mit Ausweichen blieben 100 LP. Im zweiten Lauf wurden 28 Metall gesichert, 5 davon für die Drohne ausgegeben und Stufe 2 mit 110 LP erreicht.

## Tests der Version 009

- `node legacy-test.js`: 9 ältere Assertions bestanden.
- `node --test test.js`: 51 automatisierte Tests bestanden (36 bestehende + 15 neue). Unter anderem: reguläre Expedition, vollständige Rettung mit Joystick-Simulation und Rückweg ohne Abschuss, Bewohner- und Bauaktionen, Strommangel, Nahrung/Moral, Speicherfehler, Kollisionsgrenzen, Abwärtskompatibilität und Offline-Abhängigkeiten.
- Neue WebP-Atlanten mit Blender 4.3.2 gerendert. Beide Bunkeretagen mit echten Assets und Canvas-Implementierung außerhalb des Browsers in zwei Querformaten geprüft. NPC-Namensschild-Überlappungen bei der Sichtprüfung korrigiert.
- Die Ausführungsumgebung enthält kein startfähiges Chromium-Binary (Startskript meldet fehlendes Programm); keine vollständige Browser-, Touch- oder iPhone-Geräteprüfung in dieser Umgebung. DOM-, Audio-, Service-Worker- und Eingabetests bleiben Simulationen. Keine Punktbewertungen ohne Spielerfeedback oder Messungen.

## Tests der Version 010

- 64 automatisierte Tests sowie 9 ältere Assertions bestanden, inklusive 13 neuer Prüfungen für Forschungskosten und Voraussetzungen, stromversorgte Räume, regionenübergreifende Fortschrittsschranken, Ressourcenbergung und Abbruch, Auftragskosten, Kartenspeicher, Waffenprofile, Distanzgegner, Labor, echte Joystick-Simulation und Cache.
- Drei stabile, erweitere Regionen. Sämtliche Ressourcenstellen und Auftragsstationen sind in der Halbzellen-Navigationsprüfung erreichbar. Kollision mit und ohne Raumindex stichprobenartig identisch.
- Neue originale Blender-Renderings: vier animierte Waffen-Atlanten (je 80 Frames), Waffenübersicht und neun Expeditionsobjekte. Alle drei Regionen und Karten mit echten Assets auf Canvas gerendert und betrachtet.
- Bestehendes Spielstandschema bleibt unverändert; Forschung, Rüstung, Ressourcen, Arsenal und Kartengebiet ergänzen den optionalen Fortschritt. Keine Garantie gegen Löschung lokaler Browserdaten.
- Keine vollständige iPhone-Geräteprüfung, keine Messung realer Dauerleistung und keine Spielerwertung. Multiplayer, Handel, freies Platzieren von Basiswänden und Basisraids sind nicht enthalten.

## Tests der Version 011

- 75 automatisierte Tests und 9 ältere Assertions. Neue Tests: kompatibler optionaler Weltfortschritt, Fraktionslager in allen drei Regionen, NPC-Bewegung und Kollision, Tageszeit/Wetter, Tausch ohne Doppelzahlung, Ruf und exklusive Partnerschaft, drei Eventtypen mit exklusiver Entscheidung, Ablauf, UI-Interaktion, Bergung und Tod, Sprint/Erkundung und Audio.
- Originale Blender-Modelle: vier Außenposten-/Ereignisobjekte, zwei Reisende mit drei Bewegungsframes. Canvas-Renders mit realen Texturen: Tag, Nacht, Außenposten und Karte kontrolliert, Beschriftungen nach der Sichtprüfung entzerrt. Alle Fraktionslager, Patrouillenpunkte und die ersten drei Ereignisorte je Region in der Halbzellen-Navigationsprüfung erreichbar.
- Noch offen: echtes iPhone, Langzeitspielspaß, Ausgleich der Handelsökonomie, tiefergehende Fraktions-AI, freier Basenbau und große Raids.
- Die Welt simuliert nur aktive Expeditionen. Keine Simulation bei geschlossenem Spiel; keine Cloud-Spielstände.

## Tests der Version 012

- 89 automatisierte Tests und 9 ältere Assertions bestanden. Die 75 zuvor bestandenen Prüfungen wurden für bewusst geänderte Balancewerte (z. B. Forschungskosten, Reserveschusszahl, Relaydauer, Bonusmunition) aktuell gehalten. 14 neue Prüfungen zu begrenzter Munition, Loot-Verknappung, persistentem Erschöpfungsstatus, Haltedauer/Behandlung, hungerbedingtem Zustand, taktischer Verfolgung, Panzerung, Rückzug, Bewegungsabzug beim Schießen, erneutem Auftragsgewinn, transaktionaler Munition und Todesverlust.
- In einem kontrollierten Simulationstest mit vier tatsächlichen taktischen Gegnern der höchsten Risikostufe endet stationäres Dauerfeuer mit schwerer Verwundung oder Tod; ein einzelner schneller Gegner kann weiterhin durch rechtzeitiges Ausweichen umgangen werden. Die vollständige nichtkämpfende Rettungsmission bleibt mit analoger Steuerung erfolgreich.
- Der kombinierte Stand enthält sämtliche Änderungen 011 und 012. Keine Live-Geräteprüfung auf Jonas' iPhone, keine echte Langzeitbewertung der Balance. Ein eigenständiger frei platzierbarer Basisbau, umfangreiche Raids und Multiplayer fehlen weiterhin.

## Tests der Version 013

- 103 automatisierte Tests und 9 ältere Assertions bestanden. 14 neue Prüfungen zu Bauteilen, blockierten Rasterpositionen, sicheren Wegen, physischen Türen, Reparaturen, Strom, unterbrochenen Angriffen, tatsächlicher Niederlage ohne Verteidigung, Angriffen auf Bauteile, Spielerkollision, UI-Transaktionen, Gebäude-/Kampfsimulation, Last, Verletzung, Kameravorlauf und persistenter automatischer Warnung. Alte Regressionstests und Offline-Abhängigkeiten weiterhin bestanden.
- Reproduzierbarer Kampfsimulationsdurchlauf: vorbereiteter Verteidiger mit Sturmkarabiner, Stufe 3 und sechs platzierten Teilen übersteht beide Wellen mit 85 % Bunkerstruktur und 120 LP; 4 Schuss im aktuellen Magazin, 0 Reserve. Ein unverteidigter Angriff endet mit Strukturschaden und Niederlage. Das sind deterministische Simulationen, keine menschlichen Playtests.
- Sechs eigene Blender-Renderings für die Außenverteidigung (Barrikade, Tor geschlossen/offen, Impulsfeld, Flutlicht, Trümmer) als WebP-Atlas erstellt. Oberflächen- und Angriffsszene mit echten Assets bei 896×414 gerendert und visuell geprüft. Sanfter Kameravorlauf, Rückstoß und Trefferreaktion integriert.
- Offline-Cache aktualisiert. Weitere echte iPhone-Tests nötig. Noch kein vollständig freier Bau in der gesamten Karte, keine zusätzlichen Multiplayer-Basen oder serverseitige/offline Raids.

## Tests der Version 014 – Landschaft & Realismus

- Ausgehend vom Git-Tree `f5f5e3bfe00a472ce44dd36ec8d12ddd325e7bb6` (Commit `0d8ece97f2c89e55a31df1ee31cdc9b862858775`) wurden alle Dateien über die GitHub-Schnittstelle abgerufen. Die Git-Objekt-Prüfsummen stimmten überein. Basis: 103 Tests und 9 ältere Assertions.
- Dichte der physischen Hindernisse: Nordwald 483 → 127 (-73,7 %); Aschewerk 713 → 225 (-68,4 %); Signalbruch 1019 → 302 (-70,4 %), inkl. Bunker und ohne neu platzierte Bauteile. Alle Hauptwege sind frei, Kartenabmessungen und die Koordinaten der Fundorte/Regionsaufträge bleiben unverändert; bereits erschöpfte Fundorte und Außenbauten werden weiterhin geladen.
- Eigene Blender-Renderings (drei prozedurale Bodenoberflächen, sechs animierte Figuren-/Waffenatlanten mit je 80 Bildern, Wald/Deckung, Bodenobjekte, NPCs sowie Bunkermodelle). Gerenderte Oberflächen mit echten Canvas-Assets bei 896×414 und 667×375 überprüft. Der optionale Prüfer `node art/visual-check.js` setzt @napi-rs/canvas voraus und schreibt die Prüfansichten nach build/. Das aufwendigere neue Titelbild-Rendering wurde abgebrochen; das 013-Titelbild bleibt intakt. Keine Browser- oder iPhone-HUD-Sichtprüfung: die installierte Chromium-Ausführung fehlt, Canvas-Prüfung ohne HTML-HUD. Kein Nachweis der subjektiven Qualitätsnote 95.
- 107 automatisierte Tests und 9 ältere Assertions; vier neue Tests betreffen die Hindernisdichte und Hauptwege, exakte Koordinatenkompatibilität, gespeicherte Erschöpfung und Bauzustände, sowie den Terrainatlas. Der vollständige simulierte Rettungsdurchlauf und die Belagerungssimulation sind weiterhin enthalten. Offline-Cache enthält die neue Kartendatei und Textur.
- Spielerbauten, Ökonomie und bestehende Missionen bleiben erhalten. Neue größere Freiflächen können Kampf-Sichtlinien verändern; Langzeittests und menschliche Balance-Tests stehen aus. Die automatische Freigabe gilt für getestete, spielbare Updates; echte Geräte- und Langzeitprüfungen bleiben offen.

## Tests der Version 015 – Ausrüstung & Bergung

- 118 automatisierte Tests und 9 ältere Assertions bestanden. Elf neue Tests decken alte Spielstände, Herstellung, Reparatur, Technologievoraussetzungen, dauerhaften Rüstungszustand, Teilentnahme, Traglast und Stapelplätze, sichere Laboraktionen, tatsächlich wirksame Waffenverbesserungen, Kapazitätsgrenzen bei Aufträgen und Handel sowie das neue Grafik-Atlasformat ab.
- Fünf eigene, in Blender gerenderte Ausrüstungsgegenstände. Canvas-Weltansichten wurden erneut mit echten Spielgrafiken erzeugt; die neue HTML-Inventaroberfläche und die Touch-Bedienung wurden nur automatisiert mit Testobjekten geprüft. Kein echter iPhone- oder Browser-Playtest, keine gemessene 95/100-Spielerwertung.
- Lokales Schema 1 und vorher gesicherte Ressourcen bleiben erhalten. Bergung erfordert jetzt bewusste Entscheidungen über Kapazität, Ausrüstung und Verschleiß; einzelne Waffenaufsätze, deutlich vielfältigere Missionen und Mehrspielerbetrieb fehlen weiterhin.

## Nächste Prüfungen / Erweiterungen

1. Installation und Test des freigegebenen Updates auf einem iPhone: Zweifingersteuerung, Raumdialoge, Leistung, Audio, Drehung und Flugmodus.
2. Mehr Innenräume, weitere Gegenstände, waffenspezifische Aufsätze, komplexere Herstellung und Ausbau des Verteidigungssystems.
3. Mehr Aufgaben in neuen Regionen, Handel und Bewohnerrollen. Kampf mit Rückstoß, Feindverhalten und Animationen verbessern.
4. Multiplayer und Sprachchat benötigen Serverarchitektur und Sicherheitskonzept; fehlen weiterhin.

## Version 016 – Unter Beschuss

Vier neue Simulationen prüfen Flugzeit, Waffenwechsel, Tod des Schützen, einmalige Schadenswirkung, seitliches Ausweichen, Reichweitengrenze, Deckung und Unterbrechung beim Zielen. Automatisierte Grafikprüfung mit simuliertem Canvas. Mobilgeräte und Balance im menschlichen Spiel bleiben offen.


## Version 017 – Bergung & Handel

- 131 automatisierte Tests und 9 ältere Assertions. Neun neue Tests decken vollständige und teilweise Bergung, Kapazität, tatsächliche Nutzung, kompatibles Lager, Recycling, bestätigte Sammelaktionen, Mara-Handel, Betrugsschutz bei Rücklagerung, Ausrüstung und Bildressourcen ab.
- Elf originale Blender-Renderings, kein fremder Grafikbestand. Neue Canvas-Ansicht der Recyclingstation sowie alle drei Regionen gerendert. Bildkarten und HTML-Kostenleisten sind automatisiert geprüft, eine echte iPhone-/Browser-Sichtprüfung fehlt.
- Keine erfundenen Qualitätsnoten: Zielwerte sind Anforderungen, keine gemessenen Ergebnisse. Die visuelle Oberfläche, das langfristige Balancing und Mehrspielerfunktionen bleiben weitere Arbeit.
