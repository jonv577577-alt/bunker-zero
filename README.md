# BUNKER ZERO · 017 · Bergung & Handel

[Im Browser spielen](https://jonv577577-alt.github.io/bunker-zero/) · [Qualitätsstand](QUALITAET.md)

BUNKER ZERO ist ein isometrisches Solo-Survivalspiel. Die eigene JavaScript-Engine verwaltet Szenen, den festen Simulationstakt von 60 Hz, das Laden der Grafik und die Auflösung des Canvas. Sie verwendet Canvas 2D und Web Audio im Browser. Die 3D-Modelle und Animationen werden vorab in Blender gerendert.

## Bergung & Handel (017)

- Elf eigene 2,5D-Blender-Modelle für Ressourcen, Verbrauchsgüter und Recycler. Beutekisten und Inventar zeigen Gegenstände als Bildkarten. Herstellungskosten im Labor zeigen Ressourcenbilder und Mengen.
- In Kisten: ganze Stapel antippen oder Mengen mit +/− wählen, alles auf einmal mitnehmen, Extras direkt benutzen oder einpacken. Mitgenommene Extras beanspruchen Platz und Gewicht. Benutzen oder verwerfen im Rucksack; dauerhaft hergestellte Ausrüstung kann am Bunker direkt an-/abgelegt werden.
- Nicht benutzte Extras beim Bunker sichern. Im ersten Untergeschoss befindet sich eine begehbare Recyclingstation, die Teile und vier Extratypen zu Metall verarbeitet. Bei Mara acht Warentypen kaufen/verkaufen und gesicherte Extras einpacken. Einzel- und bestätigte Sammelverarbeitung; Einkauf teurer als Verkauf. Eingepackte Lagerware ist ungesicherte Expeditionsbeute, Rücklagerung löst keinen neuen Expeditionsgewinn aus.
- Alte Spielstände bleiben lesbar. Reproduzierbare Gegenstandsgrafik: `bash art/items.sh`. Noch kein Handel mit Waffen oder dauerhafter Kleidung, keine Cloud-Speicherung.

## Unter Beschuss (016)

Schützen auf Expeditionen zielen auf deine zuletzt markierte Position. Nach der Warnung fliegt ein sichtbares rot-oranges Geschoss in die angekündigte Richtung. Du kannst seitlich ausweichen oder hinter Deckung gehen. Ein schädigender Treffer während des Zielens unterbricht den Angriff. Bereits abgefeuerte Geschosse bleiben auch nach Waffenwechsel und Ausschalten des Schützen gefährlich.

## Ausrüstung & Bergung (015)

- Im Inventar werden sechs Ressourcenarten, getrennte Stapelplätze und verbleibende Traglast angezeigt. In Kisten lassen sich Metall, Nahrung und Energiezellen einzeln auswählen. Nicht entnommene Vorräte bleiben für die aktuelle Expedition verfügbar; geborgene Fundstellen regenerieren erst nach der bisherigen Wartezeit.
- Im Bunkerlabor neue Ausrüstung aus gesicherten Rohstoffen herstellen, dauerhaft anlegen und Rüstung reparieren. Feldjacke reduziert LP-Schaden um 23 %, schwere Schutzweste um 43 %. Die Weste verlangsamt die Bewegung um 9 %. Rüstungen verschleißen bei Treffern, Reparaturen stellen bis zu 45 Zustandspunkte wieder her.
- Expeditionsrucksack bringt 12 kg zusätzliche Traglast (2 kg Eigengewicht) und vier Stapelplätze. Universeller Stabilisator mindert Streuung um 28 %, Ladehilfe verkürzt Nachladen um 20 %. Die fortgeschrittenen Teile erfordern Forschung und eine versorgte Werkstatt.
- Das Schema bleibt kompatibel; der zusätzliche Ausrüstungsblock wird lokal gespeichert. Neue Gegenstandsgrafiken: `bash art/equipment.sh`. Keine Cloud-Synchronisierung; kein vollständiges Waffenaufsatzsystem je Einzelwaffe.

## Landschaft & Realismus (014)

- Die Karten behalten ihre Größe, Ressourcen, Aufträge und festen Fundorte. Hindernisse werden vor dem Aufbau des räumlichen Kollisionsindex deterministisch neu verteilt: Nordwald 127 statt 483, Aschewerk 225 statt 713, Signalbruch 302 statt 1019 (einschließlich Bunkererhebung). Kein unsichtbarer Kollisionsgegenstand bleibt zurück. Spielerbauten werden wie bisher aus dem Spielstand hinzugefügt.
- Ein breiter Hauptweg verbindet den Einstieg, Funkmast und alle Regionsaufträge. Außerhalb bleiben locker verteilte Deckung, kleine Waldgruppen und offene Flächen. Gegner, knappe Munition, Hunger und Ressourcenverknappung sind nicht erleichtert worden; die Kampfverläufe können sich durch die offenen Sichtlinien trotzdem verändern.
- Drei neu gerenderte Bodenmaterialien, organischere Tannen, unregelmäßige Felsen, verwitterte Deckung und Bunker, gedeckte NPC-Kleidung, kleinere Helme und schlankere Spielfiguren mit vollständigen Lauf- und Waffenanimationen. Dezentere HUD-Farben, etwas weiterer Bildausschnitt und weniger dauerhaft leuchtende Markierungen.
- Reproduzierbar: `bash art/terrain.sh`, `bash art/loadouts.sh`, `bash art/expedition.sh`, `bash art/living.sh`; die Hauptfiguren und übrigen Grafiken werden mit `art/build.sh` erzeugt.
- Noch offen: das neue Titelbild-Rendering, zusätzliche Gegenstände und tiefergehendes Crafting, zusätzliche mechanische und visuelle Realismusarbeit, iPhone-Bedienung, unabhängig erhobene Spielspaß- und Performance-Werte. Weitere stabile Erweiterungen werden automatisch nach bestandenen Tests bereitgestellt.

## Erste Expedition

1. Mit **Spielen** starten. Der goldene Pfeil markiert das Missionsziel. Links laufen, rechts **Feuer** halten oder zum Zielen ziehen. Ein Magazin enthält zwölf Schuss. Antippen der Munitionsanzeige lädt frühzeitig nach.
2. In der Nähe einer Kiste oder eines roten Rucksacks auf **Öffnen** oder **Durchsuchen** tippen. Wähle die gewünschte Ressourcenmenge. Das Extra lässt sich einmal nutzen oder für Metall zerlegen. Beachte Traglast und Stapelplätze; Zellen und temporäre Extras gelten nur für die aktuelle Expedition.
3. Eine Energiezelle aus einem Rucksack zum Funkmast bringen. Aktivieren und den türkisen Kreis 12–16 Sekunden halten. Beim Verlassen pausiert die Verbindung. Zwei bis drei Wellen und drei rot markierte Impulse abwehren. Ein Impuls trifft nach 1,05 Sekunden für 34–40 LP. Rechtzeitig ausweichen.
4. Die legendäre Kiste öffnen. Dem türkisen Pfeil folgen und am Bunker **Sichern** drücken. Alternativ früher mit der Beute umkehren. Das Sichern heilt und erzeugt eine neue Expedition.

Im Kernbereich jeder Region gibt es ursprünglich drei gewöhnliche, drei seltene und zwei epische Kisten. Bereits geborgene Kisten können vorübergehend leer sein. Die legendäre Kiste erscheint erst nach der Mission. Jede Kiste enthält Metall, Nahrung und ein Extra. Panzerplatten fangen 20 Schaden ab, Kernmunition verstärkt sechs Schuss, ein Schnellverschluss beschleunigt zehn Schuss und ein Traumapack heilt bis zu 35 LP.

## Außenverteidigung & Belagerung (013)

- Am Nordwald-Bunkereingang **Bauen** (Taste V) öffnen. Das 9×9-Raster entspricht der tatsächlichen Position im Gelände. Wähle frei unter den bebaubaren Rasterfeldern; Eingang, Vorratsstellen, belegte Flächen und mindestens zwei Fluchtwege bleiben frei. Baukosten aus dem Lager, nicht aus ungesicherter Beute. Der Plan zeigt den Zustand jedes Bauteils.
- Stahlbarrikade (5 Metall, 90 LP), Schleusentor (6 Metall + 1 Bauteil, 70 LP), Impulsfeld (5 Metall + 2 Bauteile, 35 LP) und Flutlicht (3 Metall + 1 Bauteil, 45 LP). Barrikaden und geschlossene Tore blockieren Bewegung und Projektile. Tor vor Ort mit F/Interagieren öffnen oder schließen, auch im Raid. Intakte Bauteile können gegen anteiligen Metallwert demontiert werden. Schäden werden repariert; zerstörte Hindernisse blockieren nicht mehr.
- Impulsfeld und Flutlicht verbrauchen je einen freien Strompunkt nach den Innenräumen. Das Impulsfeld verursacht im Raid Schaden an nahen Feinden, verschleißt und stoppt ohne Strom. Bei einer Bunkerstruktur unter 60 % sinkt der verfügbare Generatorstrom auf 75 %, unter 30 % auf 50 %. Reparaturen der Bunkerstruktur erhöhen die Integrität um bis zu 25 Punkte.
- Ab zwei gesicherten Expeditionen pro Warnzyklus beginnt im Nordwald eine 65-sekündige Warnung in aktiver Oberflächenzeit; sie wird regelmäßig gespeichert. Frühzeitig **Angriff jetzt abfangen** wählen oder nach Ablauf bei der Rückkehr verteidigen. 12 Sekunden Vorbereitung, dann zwei Wellen mit vier bzw. sechs Angreifern und acht Sekunden Zwischenpause. Feinde verfolgen den Spieler in Reichweite oder die Bunkerstruktur und greifen blockierende Bauteile an. Feindwellen müssen vollständig abgewehrt werden, jede Welle hat eine 60-Sekunden-Grenze. Während der Belagerung entfällt der sichere Eingangsschutz; Sichern, Innenraum, Labor und Karte sind gesperrt. Nach Sieg erhält das Lager 16 Metall beim ersten, danach 8. Niederlage verursacht zusätzliche Strukturschäden, Tod kostet ungesicherte Beute.
- Warnzeit und Schäden sind lokal und dauerhaft, es gibt keine Raids bei geschlossener App. Ein Abbruch durch Neuladen mitten im Raid gilt als Niederlage und kostet zusätzlich 24 Strukturpunkte und 15 LP pro Außenbauteil. Nach dem Angriff sind zwei weitere gesicherte Expeditionen nötig. Andere Regionen sind noch temporäre Außenposten ohne eigene modulare Verteidigung.
- Trefferreaktionen mit kurzer Unterbrechung und Rückstoß, tatsächliche Körperkollisionen, verlangsamte Bewegung durch schwere Verletzungen und steigende Last, sichtbarer Mündungsblitz und sanfter bewegungsabhängiger Kameravorlauf. Die Kamera bleibt weiter isometrisch; kein Physiksimulations- oder fotorealistisches Spiel.
- Bestehende Spielstände bleiben kompatibel. Zusätzlicher optionaler Speicherblock `fortify` enthält Bauteile, Schäden, Warnzeit und Angriffszähler.

## Überlebenskampf (012)

Die Schwierigkeit gilt standardmäßig für alle drei Regionen und steigt mit der Region. Bestehende Spielstände, freigeschaltete Technologien und Waffen bleiben erhalten.

- Gegner reagieren auf Schussgeräusche, verfolgen die zuletzt wahrgenommene Position, bewegen sich um Hindernisse und verteilen sich. Läufer sind schnell und versuchen Flanken, Schützen halten Abstand und kündigen gezielte Angriffe an, Wächter tragen abbaubare Frontpanzerung. Während eines Angriffs oder von hinten lässt sich die Panzerung umgehen. Späte Regionen haben höhere Feindschäden und robustere Gegner.
- In der sicheren Eingangszone ist Schießen gesperrt. Beim Schießen und Nachladen verlangsamt sich Bewegung; Dauerfeuer und Schießen in Bewegung vergrößern die Streuung. Präzise Einzelschüsse, Deckung, rechtzeitig ausweichen und Rückzug werden wichtig.
- Alle Waffen haben endliche Munition. Die K-12 startet mit zwölf Schuss im Magazin plus 24 Reserve vor Forschungsboni. Spezialwaffen starten mit geringeren Reserven. Energievorräte können Reserve ergänzen, höchstens bis zur Kapazitätsgrenze. Im Arsenal kannst du für drei Metall und ein Bauteil Reserve für **diese Expedition** herstellen.
- Draußen kostet ein Verband drei Nahrung aus dem Rucksack und 1,65 Sekunden Stillhalten, damit er 25 LP (ab Stufe 4: 36) heilt. Bewegung, Schießen oder Verlust von Gesundheit unterbrechen ihn ohne Verbrauch. Am Bunker bleiben die normalen Verbände verfügbar. Hunger steigt während aktiver Feldzeit; Rationen (Taste J) füllen 38 Sättigung auf. Sehr großer Hunger schwächt Ausdauer, bei vollständigem Hunger sinkt die Gesundheit langsam.
- Gewöhnliche Kisten und Rucksäcke enthalten weniger Vorräte. Geborgene feste Kisten und Ressourcenstellen werden nach dem Sichern nicht sofort erneuert; abhängig von Entfernung und Beutestufe sind 95–270 Sekunden aktive Feldzeit nötig. Im Bunker warten oder die App neu starten hilft nicht. Nach Tod geht die laufende, ungesicherte Bergung verloren. Wiederholung bereits gesicherter Regions- und Funkaufträge zahlt weniger.
- Forschung und Waffenherstellung kosten deutlich mehr Material, beispielsweise Bergung 8 Metall statt 4; der Bruchhammer 17 Metall und 5 Bauteile nach erfülltem Bauplan. Bunkerausbau kostet 5, 12, 20, 32, 46 und 65 Metall.
- Der alte Spielstand wird mit einem optionalen Zusatz `hardship` (gesicherte Feldzeit, erschöpfte Fundorte, Funkaufträge und Todeszählung) ergänzt. Keine Echtzeitsimulation bei geschlossenem Spiel.

## Lebendige Welt (011)

- Ein 24-Stunden-Spieltag dauert vier Minuten aktiver Zeit an der Oberfläche. Tageslicht, Abend und Nacht verändern Sicht und Feinderkennung. Nebel reduziert den Aufklärungsradius der Karte; Sturm erhöht den Ausdauerverbrauch und verändert Bild und Umgebungston. Bunkerräume und Pausen halten die Oberflächenzeit an; gesicherte Zeit wird gespeichert.
- In jeder Region leben zwei neutrale Fraktionen mit je einem Händler und einem patrouillierenden Späher: **Nordwacht** und **Freie Händler**. Die Lager sind auf der Karte markiert. Späher laufen eigene Routen und weichen nahen Feinden aus. Gegner in den Erweiterungsgebieten patrouillieren ebenfalls in der Nähe des Spielers.
- Händler tauschen ausschließlich Rohstoffe aus dem Rucksack. Jeder Handel ist pro Expedition begrenzt. Ruf steigt erst nach Sicherung im Bunker. Ab Ruf 3 werden Angebote günstiger bzw. ergiebiger, ab Ruf 6 gibt es Spezialwaren und eine exklusive Partnerschaft. Nordwacht gibt +15 Startschutz, Freie Händler +15 kg Traglast. Die gewählte Partnerschaft ist beim Sichern dauerhaft bis zur nächsten bewusst gesicherten Wahl.
- Etwa 25 Sekunden nach Expeditionsbeginn erscheint ein zeitlich begrenztes Funksignal. Versorgungskapseln, Relaisreparaturen und gestrandete Kuriere haben unterschiedliche Entscheidungen, Anforderungen und Belohnungen. Markiere es über **Karte > Funksignal verfolgen**, nähere dich und interagiere. Das Signal verfällt nach 120 Sekunden aktiver Zeit. Nach Abschluss oder Ablauf entsteht mit Abstand ein neues Ereignis. Ausbeute und Ruf zählen erst nach Rückkehr.
- Ausbaustände, Rohstoffe und alte Spielstände bleiben kompatibel. Ein optionaler Zusatz `life` speichert Uhr, Ruf, Partnerschaft und Zähler abgeschlossener Ereignisse. Verfallene Ereignisse und ungesicherte Handelsware sind nicht dauerhaft.
- Kein Multiplayer und keine vollwertige Fraktionskriegs-Simulation: die beiden Fraktionen sind neutrale NPC-Händlergruppen.

## Forschung, Arsenal und Expeditionen (010)

Am Bunker **Forschung** öffnen. Zwölf Technologien bilden drei Zweige: Bergung/Überleben, Waffenbau und Erkundung. Die Baupläne sind nicht automatisch Waffen: Im Arsenal gegen weitere Ressourcen herstellen und ausrüsten. Fortgeschrittene Waffen und Forschung benötigen eine stromversorgte Werkstatt (Stufe 1/2), Ausdauer ein Quartier. Der bestehende Bunkerausbau bleibt erhalten.

| Region | Größe | Freischaltung | Auftrag |
| --- | --- | --- | --- |
| Nordwald | 248 × 248 m | Start | Zweistufiger verlorener Konvoi |
| Aschewerk | 312 × 312 m | Kartografie | Dreistufiges Notstromnetz |
| Signalbruch | 360 × 360 m | Tiefensignal, gesicherter Aschewerk-Auftrag | Drei Frequenzstationen |

Die gesamte Fläche der drei separaten Karten ist etwa 15,6-mal so groß wie die bisherige 136 × 136-m-Karte. Es gibt keine nahtlose Verbindung zwischen Regionen: Reise beim Bunker über Forschung > Regionen. Erkunde mit der Karte, sammle Faserpflanzen, Bauteile und Daten durch kurzes Bergen im jeweiligen Aktionsradius. Die aufgedeckten Kartenzellen werden beim Sichern gespeichert. Aufgaben haben mehrere Stationen; im Aschewerk benötigst du Bauteile im Rucksack. Erst Rückkehr und Sicherung machen die Belohnungen dauerhaft. Bei Tod verlierst du nur die laufende Expedition. Rohstofflager und Arsenal bleiben erhalten.

- K-12: Standardwaffe mit 24 Reserveschuss vor Forschungsbonus.
- Bruchhammer: fünf streuende Projektile, Nahbereich.
- Sturmkarabiner: schnelles Dauerfeuer, größeres Magazin.
- Frostnadel: hohe Reichweite, hoher Einzelschaden.
- Ionenlanze: durchdringt einen weiteren Gegner.

Spezialwaffen verbrauchen Reservemunition; Energievorräte füllen sie auf. Beim Expeditionsstart wird die Reserve ergänzt. Wechsel auf K-12 jederzeit möglich. Neue Gegnerklassen (Läufer, Wächter, Distanzgegner) und angekündigte Fernangriffe. Sprint kostet Ausdauer; zu hohe Traglast bremst. Auf der taktischen Karte zwischen Funk- und Regionsauftrag umschalten.

## Unter Tage – der begehbare Bunker

Betritt am sicheren Eingang den Bunker (Taste G oder **Bunker betreten**). Die laufende Expedition und der Rucksack bleiben beim Betreten erhalten. Drinnen bewegst du dich mit dem gleichen Stick und kannst mit F bzw. **Interagieren** an Räume, Bewohner und Zugänge herantreten.

- **Mara** hat einen neuen Suchauftrag. Eine Ration Nahrung zu Ivo im Wald bringen, Ivo auf dem Rückweg begleiten und am Eingang sichern. Dafür ist kein Abschuss erforderlich. Ivo lebt erst nach erfolgreicher Sicherung dauerhaft in der Basis. Nach Tod oder Neuladen bleibt der Suchauftrag offen.
- **Etage 1**: drei Bauplätze, davon einer mit Generator. Jeder Platz ist individuell belegbar. Für 14 Metall lässt sich der Tiefsektor mit drei weiteren Bauplätzen öffnen. Am Schacht die Etage wechseln; der Ausgang auf Etage 1 führt wieder in die laufende Expedition.
- Räume lassen sich auf Stufe 2 erweitern und mit anteiliger Metallrückgabe demontieren. Die Stromverteilung erfolgt in Reihenfolge der Bauplätze; unversorgte Räume sind deaktiviert.
- Die Versorgung läuft nur bei gesicherten Expeditionen weiter, nicht in Echtzeit. Jeder Bewohner braucht eine Nahrung; unzureichende Versorgung senkt die Moral. Schlechte Moral reduziert den Werkstattertrag. Neue Bewohner oder Bauten kosten beim Betreten nicht automatisch Ressourcen. Mit Ivo ist ein einmaliger Vorratsauftrag pro Expeditionstag verfügbar.
- Wähle zwischen Generator (4/7 Strom), Hydrokultur (3/5 Nahrung), Werkstatt (2/4 Metall), Klinik (20/35 Schutzpunkte beim Beginn einer neuen Expedition) und Quartier (7/14 Moral). Räume außer Generator brauchen je nach Typ und Stufe Strom.

## Ausbau

Jede Stufe bringt 10 zusätzliche maximale LP. Der Ausbau kostet in Reihenfolge 5, 12, 20, 32, 46 und 65 Metall aus dem Lager.

| Stufe | Nutzen |
| --- | --- |
| 2 | Die Drohne markiert erreichbare Beute und erhöht die Reichweite für die Bergung. |
| 3 | Die Drohne schießt außerhalb des Bunkers auf sichtbare Feinde. |
| 4 | Zwei Nahrung heilen bis zu 55 statt 35 LP. |
| 5 | Reichweite für die Bergung steigt auf 3,15 Karteneinheiten. |
| 6 | Die Drohne verursacht zwei Schaden pro Treffer. |
| 7 | Die erste tödliche Verletzung pro Expedition löst eine Notrettung mit Beute aus. Danach am Bunker sichern. |

## Bedienung und Speicher

Mit WASD oder Pfeilen laufen, Leertaste zum automatischen Zielen und Schießen. F öffnet Funde oder aktiviert den Mast. R lädt nach, H heilt, J isst eine Ration, E sichert und B baut aus. Esc pausiert. In 010 stehen zudem Sprint, Waffenwechsel, Forschung und Karte über die eingeblendeten Tasten zur Verfügung. Musik und Effekte lassen sich im Pausenmenü getrennt einstellen. Auf Mobilgeräten startet der Ton nach einer Interaktion.

Der Wechsel ins Startmenü hält die Expedition an. Beim Neuladen gehen ungesicherte Funde verloren. Lager, Stufe und abgeschlossene Expeditionen liegen lokal in bz.save und bz.backup im bisherigen Schema 1. Seit Version 009 speichert die Bunkeretagen, Räume, Bewohner, Moral und Aufträge als optionalen Zusatz shelter. Ein alter Spielstand bleibt ohne Migration der vorhandenen Werte nutzbar. Version 010 ergänzt optional progress für Forschung, Rohstoffe, Arsenal, Region, gesicherte Aufträge und Kartenerkundung. Neue Basisaktionen werden sofort gespeichert; der Rucksack weiterhin erst beim Sichern. Löschen der Browserdaten kann den Fortschritt entfernen. Kein Cloud-Speicher und kein Mehrspielerbetrieb.

## Entwicklung

Das Repository enthält alle Laufzeitdateien. GitHub Pages veröffentlicht den Zweig gh-pages aus dem Stammverzeichnis. Für Updates erst Beute sichern und im Pausenmenü das angebotene Update laden. Bei neuen Builds die Cache-Version in sw.js erhöhen und geänderte Abhängigkeiten im Cache berücksichtigen.

    node legacy-test.js
    node --test test.js
    python3 -m http.server 8000

Die Grafiken lassen sich mit Blender 4.3.2 und ImageMagick 7 über den folgenden Befehl neu erzeugen. Er ersetzt die WebP-Dateien im Projekt. Die Zwischenergebnisse bleiben unter build/.

    bash art/build.sh

Die Außenverteidigung neu rendern: `bash art/fortify.sh`. Nur die Innenraum-Modelle neu rendern: `bash art/interior.sh`. Die weiteren Tests und die offenen Gerätemessungen stehen in der Qualitätstabelle.
