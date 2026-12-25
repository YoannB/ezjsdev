---
title: "Qwen 4 lokal: eine Website auf Basis von Axons, programmiert auf meinem Gaming-PC"
slug: qwen-4-lokal-eine-website-auf-basis-von-axons
date: 2026-12-23
description: "6 Tage lang hat Qwen 4 auf meinem Gaming-PC eine Website auf Basis von Axons programmiert. Der Rahmen, die Zahlen und was gehakt hat."
image: /articles/qwen-atelier/couverture.png
imageFull: /articles/qwen-atelier/infographie.png
imageCard: /articles/qwen-atelier/vignette.webp
imageFrame: false
---

6 Tage lang, im Dezember 2026, hat ein KI-Modell den Code einer Website geschrieben. Es lief auf der Grafikkarte meines Gaming-PCs. Das Modell ist Qwen 4 35B A3B. Es fing nicht bei null an. Es hat in meiner Basis [Axons](https://github.com/YoannB/axons) (Next.js, Version 0.21.0) gearbeitet, um daraus die Website eines Tischlers abzuleiten. Der Handwerker ist erfunden, aber die Website ist online und der Code ist öffentlich:

- die Website auf [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/), mit einem Terminformular im Demo-Modus (es wird nichts gesendet)
- der Code auf [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)

Dieser Artikel vertieft meinen [LinkedIn-Beitrag vom 15. Dezember 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). Ein Beitrag zwingt zum Kürzen. Hier gehe ich auf den Rahmen des Tests ein, auf die Zahlen, auf das, was funktioniert hat, und auf das, was gehakt hat. Dazu kommen Antworten auf die Fragen, die ich erwartet hatte. Die Bilder sind auf Französisch.

## Die Hardware und das Modell

Das Modell ist Qwen 4 35B A3B, quantisiert in Q4_K_M. Es lief auf einer RTX 3080 Ti mit 12 GB Grafikspeicher (VRAM), in einem PC mit 32 GB RAM. Das geht, weil es ein MoE-Modell ist (Mixture of Experts). Für jedes Token arbeitet nur ein kleiner Teil des Modells, und ein Teil der Experten kann im RAM bleiben.

Der Gaming-PC diente mit LM Studio als KI-Server. Gesteuert habe ich alles von meinem Entwicklungs-PC aus. Meine LM-Studio-Einstellungen und einige Demos sind auf [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/) veröffentlicht.

Zwei Einstellungen waren wichtig:

- der Kontext, auf 64k Token eingestellt. Das war meine Wahl, keine Grenze des Modells. VRAM und RAM waren fast voll, und ich wollte nicht auf die SSD ausweichen, um die Geschwindigkeit zu halten.
- das Reasoning auf "high", die Standardeinstellung des Modells in LM Studio.

Bei der Generierung lieferte das Modell etwa 54 Token pro Sekunde.

## Das Mockup und das Lastenheft

Qwen 4 ist ein Textmodell, das Bilder lesen kann. Es ist kein Bildgenerator. Das Mockup kommt also von woanders. Ich habe ChatGPT Image und Qwen Image denselben einfachen Prompt gegeben, beide online und in der kostenlosen Version. Ich habe das von ChatGPT behalten, etwas besser. Das von Qwen Image hatte Fehler in den französischen Texten (zum Beispiel "menoisier") und ein Wasserzeichen. Hier ist der Prompt.

```text
Desktop website mockup, full landing page, clean modern UI design, 1440px wide, high fidelity.
Site of a fictional French craftsman, a carpenter named "Atelier Chêne & Fil".
Top header: small wooden logo, menu "Réalisations", "Savoir-faire", "Contact", language switcher "FR", dark/light toggle.
Hero section: large photo of a handmade oak staircase in warm light, headline "Le bois, sur mesure", short subtitle, one primary button "Prendre rendez-vous".
Section "Réalisations": grid of 6 project cards with photos (kitchen, bookshelf, terrace, door, table, staircase), each with a short title and a date.
Section "Prendre rendez-vous": a contact form card with fields Nom, Email, Téléphone, Type de projet (dropdown), a small calendar date picker, a message area and a button "Envoyer la demande".
Footer: address in Nantes, "Mentions légales", "Confidentialité".
Style: warm natural palette (oak, cream, dark green accents), generous whitespace, rounded cards, soft shadows, elegant serif headings with a clean sans-serif body, realistic photos, crisp legible text, no lorem ipsum.
```

Das Mockup deckt nur die Startseite ab. Es wurden keine Fotos separat geliefert. Qwen hat die Koordinaten der Fotos im Mockup selbst gefunden. Es hat sie mit der Bibliothek sharp ausgeschnitten, um daraus Bilder der Website zu machen.

Das ursprüngliche Lastenheft wurde mit Claude geschrieben, auf Basis des Mockups. Es sagt, dass der Text Vorrang vor dem Mockup hat. Einige Abweichungen sind gewollt:

- zusätzliche Abschnitte
- ein vollständigeres Formular
- keine Icons sozialer Netzwerke
- ein Hinweis "Demo-Website"

Es verlangte auch Barrierefreiheit:

- Kontraste nach WCAG AA in beiden Themes
- eine per Tastatur bedienbare Galerie
- ein Formular mit echten Labels
- eine per Tastatur bedienbare Datumsauswahl

Mockup und Lastenheft liegen im Repository, in [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) und [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## Die Umgebung, OpenCode und meine Agenten

Qwen arbeitete in OpenCode, mit meinen eigenen Agenten. Es gibt einen Leiter, einen Architekten, einen Entwickler, einen Tester usw. Sie geben sich die Aufgaben anhand von Specs und einer Statusdatei weiter. Die Sub-Agenten werden einer nach dem anderen gestartet.

Ich hatte diese Umgebung von Mai bis September 2026 für kleine lokale Modelle entworfen, ohne echten Erfolg. Sie erlaubt zum Beispiel nur ein Werkzeug auf einmal, weil vorher kein kleines Modell das geschafft hat. Claude hat sie für diesen Test übernommen und korrigiert.

## Was Qwen gemacht hat

- 4 Specs und 62 geplante Aufgaben
- die Seiten und das Terminformular
- das Logo und das Favicon, in SVG
- 13 Bilder der Website, aus dem Mockup ausgeschnitten (die Treppe oben auf der Seite, die Werkstatt, die Arbeiten auf der Startseite, die freitragende Treppe und ihre Galerie)
- die Texte auf Französisch und Englisch
- 9 Commits, mit mir mitsigniert über das GitHub-Konto, das ich dafür angelegt habe, [qwen4-local](https://github.com/qwen4-local)

Die anderen 34 Bilder der Website sind keine Fotos. Es sind einfarbige Flächen, erzeugt von einem sharp-Skript, die als Platzhalter für die fehlenden Bilder dienen.

Gegenüber Axons v0.21.0 wurden 195 Dateien geändert, mit 8.401 hinzugefügten und 2.599 entfernten Zeilen. Die 68 Binärdateien (Bilder und Schriften) zählen nicht zu den Zeilen. Das war der Stand zum Zeitpunkt des Beitrags. Eine letzte kleine CI-Korrektur hat seitdem 33 Zeilen hinzugefügt, insgesamt also 8.434.

## Was nicht von ihm kommt

Dieser Test ist nicht "100 % lokal". Drei Dinge kommen von Online-KI:

- das Mockup, gemacht mit ChatGPT Image
- das ursprüngliche Lastenheft, geschrieben mit Claude
- die Begleitung, mit einer Claude-Sitzung. Sie las die Unterhaltungen von Qwen und half mir, meine Anweisungen zu formulieren. Manchmal lieferte sie die Lösung, die Qwen dann umsetzte (die Liste der zu machenden Commits, einige Korrekturen am Projektende).

Die detaillierten Specs und der Code wurden lokal geschrieben, von den Agenten, die auf Qwen liefen.

## Der Rahmen und die Zahlen

Der Rahmen des Tests:

- ein Kontext von 64k Token (65.536)
- die Kompaktierung, also die Zusammenfassung der Unterhaltung, wenn der Kontext voll ist. OpenCode startete sie selbst bei 49.152 Token (65.536 minus 16.384 reservierte), insgesamt 336 Mal.
- eine einzige unterwegs überarbeitete Spec, um das Menü zu vereinheitlichen
- ab dem 3. von 6 Tagen feiner geschnittene Aufgaben, damit sie in den Kontext passen

Die Zahlen, aus der Datenbank von OpenCode und aus Git:

- 18 Hauptsitzungen, die 170 Sub-Agenten gestartet haben
- 6.362 Aufrufe des Modells und 151 Nachrichten von mir
- 7,9 Millionen vom Modell generierte Token (5,67 Millionen Reasoning und 2,18 Millionen Ausgabe)
- 54 Token pro Sekunde bei der Generierung
- 60,8 Stunden aktive Arbeit

Die Zeit verteilt sich so.

| Posten                            | Dauer       | Anteil |
| --------------------------------- | ----------- | ------ |
| Reasoning des Modells (thinking)  | 27,5 Std.   | 45 %   |
| Kompaktierung                     | 10,4 Std.   | 17 %   |
| Lesen des Prompts (prefill)       | 10,3 Std.   | 17 %   |
| Schreiben (Text und Tool-Aufrufe) | etwa 6 Std. | 9 %    |
| Befehle                           | 4,5 Std.    | 7,5 %  |

Die Messung schließt die Zeit der Delegationen aus, um die Sub-Agenten nicht doppelt zu zählen. Das eigentliche Schreiben macht nur etwa 6 Stunden aus (5,8 Std. auf der Infografik). Je nach Messweise kommt man auf 5,6 bis 7,7 Stunden. Der Großteil der Zeit geht ins Reasoning. Der Rest geht vor allem ins erneute Lesen und Zusammenfassen dessen, was nicht in 64k passt.

## Was funktioniert hat, was gehakt hat

Es war das erste Mal, dass ich bei einem lokalen Code-Test mit einer KI so weit gekommen bin. Es war auch das erste Mal auf einer bestehenden Basis. Meine Umgebung war für Tests noch nicht ausgereift genug. Es fehlte vor allem die Art, wie die Agenten sie aufteilen und durchführen, und der richtige Umfang für jede Aufgabe.

Was gut funktioniert hat:

- kurze Aufgaben, in einer einzigen Datei
- Qwen war oft besser als erwartet. Zum Beispiel hat es mehrmals zwei Dateien parallel gelesen, ohne Probleme. Dabei sah meine Umgebung nur ein Werkzeug auf einmal vor.
- die Übersetzung ins Englische, schnell, und danach die Pflege der beiden Sprachdateien

Was gehakt hat:

- **Die Übersetzungsschlüssel.** Sie wurden angelegt, ohne laufend übersetzt zu werden. Bis etwa Phase 3 liefen die Seiten lokal mangels Übersetzungen auf Fehler. Die französische Datei auf einen Schlag zu füllen, zwang das Modell, jede Code-Datei erneut zu lesen, um die Schlüssel zu finden. Es gab viele Kompaktierungen.
- **Die Commits.** Sie wurden am Ende in einem einzigen Block vorbereitet, um sicherzugehen, dass das Projekt fertig wird. Die Reihenfolge zu rekonstruieren erforderte, alle Dateien erneut zu lesen und `git diff` auszuführen, mit Kompaktierungen in Serie. Claude lieferte dann die Liste der Commits, und Qwen hat sie problemlos gemacht.
- **Die WebP-Bilder.** LM Studio gab WebP nicht an das Modell weiter, auch nicht, nachdem das Lesen von Bildern in `opencode.json` deklariert war. Ich musste eine PNG-Kopie des Mockups machen. Eine Sitzung ging außerdem durch einen Fehler 400 beim Öffnen einer `.webp`-Datei verloren.
- **Die Tests.** Mit 64k erzwang das Laden von Playwright und der nötigen Dateien fast bei jeder Nachricht eine Kompaktierung. 5 Specs für e2e-Tests waren geplant. Die erste hat funktioniert, aber es hat etwa 5 Std. 30 gedauert, sie zu schreiben und zum Laufen zu bringen. Die anderen 4 hätten sicher noch mehrere Tage gedauert, also habe ich dort aufgehört. Ich habe es mit Claude festgehalten.

Mit Claude haben wir auch festgestellt, dass wir Qwen und die 64k in manchen Teilen überschätzt und Qwen in anderen unterschätzt hatten.

## Was ich mitnehme

- Aufgaben atomar schneiden, wenn der Kontext klein ist.
- Sprachschlüssel laufend bearbeiten, nicht am Ende.
- Commits und PRs fortlaufend machen, wie in einem echten Projekt.
- Axons ist groß für ein reines Frontend. Ein Kontext von 128k wäre sicher effizienter als 64k.

## Das Mockup und die gelieferte Website

Links das Mockup. Rechts die Startseite der Website online, im hellen Theme. Das Mockup misst 1024 x 1536 Pixel. Der Screenshot der Website wurde am 19. Dezember 2026 in 1440 Pixel Breite gemacht und dann auf dieselbe Breite verkleinert. Die Website ist länger, wegen der vom Lastenheft hinzugefügten Abschnitte.

![Links das Mockup der Startseite, gemacht mit ChatGPT Image. Rechts die Startseite der gelieferten Website, im hellen Theme aufgenommen. Dieselbe Stimmung in Creme und Grün, dasselbe Treppenfoto, dieselben Arbeiten, mit zwei zusätzlichen Abschnitten und einer beigen Fußzeile.](/articles/qwen-atelier/maquette-et-site.webp)

Was treu ist:

- die Stimmung, mit Creme, Dunkelgrün, Eiche und Serifen-Überschriften
- der obere Seitenbereich mit dem Treppenfoto, demselben Titel und demselben Button
- das Raster aus 6 Arbeiten in 3 x 2, mit denselben Motiven und sauber ausgeschnittenen Fotos
- der Terminblock, mit dem grünen Feld und dem Hobel links

Die Abweichungen:

- Logo und Name viel kleiner
- der obere Seitenbereich eingerahmt und abgerundet statt in voller Breite
- der Titel umbrochen als "Le bois, sur / mesure"
- der Button oben auf der Seite in blassem Grün, mit wenig Kontrast
- ein schmaleres Raster
- ein weniger sorgfältiges Formular (die Liste "Sélectionnez un ty..." abgeschnitten, der Beispieltext der Nachricht abgeschnitten, das Einwilligungskästchen verschoben)
- eine beige Fußzeile statt Dunkelgrün, ohne Icons sozialer Netzwerke (das ist vom Lastenheft so gewollt)

Die anderen Seiten hatten kein Mockup, daher ihr einfacheres Aussehen. Die Fotos wurden so ausgeschnitten, dass der im Mockup eingebettete Text vermieden wird. Sie sind manchmal klein und etwas verpixelt. Auf der Seite der Arbeiten zeigt "Charger la suite" (mehr laden) zwei weitere Arbeiten. Ihr Titelbild ist eine einfache Farbfläche. Das Mockup zeigte sie nicht, und Qwen hat kein Foto erfunden.

Es bleibt auch ein technischer Fehler, für Besucher unsichtbar. Es ist der React-Fehler Nr. 418, in der Konsole des Browsers. Die Seite wird zuerst auf dem Server als HTML gebaut, dann übernimmt React sie im Browser. Wenn die beiden Versionen nicht übereinstimmen, zeigt React diesen Fehler an und baut den betroffenen Teil im Browser neu. Die Seite wird trotzdem angezeigt. Der Fehler ist nicht behoben.

Der Beitrag hat auch Fragen zu Design und Barrierefreiheit ausgelöst. Das Design war nicht das Thema des Tests. Ich wollte sehen, wie ein lokales Modell programmiert und mit Problemen zurechtkommt. Es sollte ein bestehendes Projekt weiterentwickeln, ohne dessen technische Entscheidungen zu verraten. Qwen 4 lokal ist kein Design-Werkzeug, und dieser Test sagt nicht, dass eine KI einen Designer ersetzt.

Zur Barrierefreiheit gibt PageSpeed Insights am 19. Dezember 2026 für die Startseite 100, auf dem Handy wie auf dem Computer. Das ist eine automatische Prüfung, die nur einen Teil der Probleme sieht. Die Basis Axons bringt bereits die Tastaturnavigation, einen Skip-Link, eine barrierefreie Sprachauswahl und das dunkle Theme mit. Das Lastenheft verlangte zusätzlich Kontraste nach WCAG AA. Aber der axe-Test mit Playwright gehörte zu den nicht gestarteten e2e-Tests. Dieser Punkt wurde also nicht geprüft. Genau dieser Test erlaubt es, die Schwellenwerte zu prüfen und zu korrigieren. Eine Anweisung allein reicht nicht, auch nicht mit einem großen Online-Modell.

## Die Fragen, die ich erwartet hatte

### Warum lokal und nicht mit einer API?

Um zu sehen, wie weit ein Modell auf Consumer-Hardware kommt, für den Code selbst. Ich teste diese Modelle seit Mai 2026. Es ist das erste Mal, dass es bis zu einer Website online geht.

### Läuft das wirklich auf einer 3080 Ti mit 12 GB?

Ja, dank MoE. Ein Teil der Experten bleibt im RAM (32 GB). VRAM und RAM waren fast voll, daher meine Wahl von 64k Kontext.

### Warum 64k und nicht mehr?

Um nicht auf die SSD auszuweichen und etwa 54 Token pro Sekunde zu halten. Im Rückblick ist Axons groß für ein reines Frontend. 128k wäre sicher effizienter.

### Warum 60 Stunden für eine einfache Website?

Die Generierung ist schnell. Aber 45 % der Zeit gehen ins Reasoning des Modells, und die Kompaktierung allein macht 10,4 Stunden aus. Mit 64k musste das Modell oft die Unterhaltung zusammenfassen und seine Dateien erneut lesen.

### Warum nur ein e2e-Test von 5?

Mit 64k erzwang das Laden von Playwright und der nötigen Dateien fast bei jeder Nachricht eine Kompaktierung. Die erste Spec hat funktioniert, aber es hat etwa 5 Std. 30 gedauert, sie zu schreiben und zum Laufen zu bringen. Die anderen 4 hätten sicher noch mehrere Tage gedauert. Ich habe lieber dort aufgehört und die Website online gestellt.

### Ersetzt das Claude oder ein Cloud-Modell?

Nein, nicht für mich. Die Cloud bleibt viel schneller und selbstständiger. Aber zu sehen, wie ein lokales Modell 6 Tage lang ein echtes Projekt auf meinem Gaming-PC trägt, hätte ich mir vor diesem Test nicht vorgestellt.

### Ist der Code sauber?

Er ist öffentlich, jeder kann ihn auf [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4) beurteilen. Die bekannten Grenzen stehen im README.

### Was kostet das?

Kein Abonnement für das Modell. Aber ich habe den Strom nicht gemessen, also habe ich keine Zahl. Das Modell hat 6 Tage lang die ganze Grafikkarte belegt. Der Gaming-PC diente als Zusatzheizung.

## Links

- Die Website auf [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- Der Code auf [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- Das Mockup in [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- Das Lastenheft in [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- Das GitHub-Konto von Qwen, [github.com/qwen4-local](https://github.com/qwen4-local)
- Meine LM-Studio-Einstellungen und meine Demos auf [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- Der ursprüngliche LinkedIn-Beitrag, vom [15. Dezember 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)
