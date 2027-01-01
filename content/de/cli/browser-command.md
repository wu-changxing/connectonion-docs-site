---
title: "Browser-Automation per CLI für KI-Agenten (co browser) | ConnectOnion"
description: "Gib einem KI-Agenten einen echten, angemeldeten Browser: einmal von Hand anmelden, auch mit 2FA, dann Funktionen direkt aufrufen oder eine Aufgabe in Anführungszeichen übergeben. Das Chrome auf deinem System ist standardmäßig kostenlos."
heading: "Browser-Automation per CLI (`co browser`)"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

Steuere einen echten Browser aus der Shell: Ruf Browserfunktionen direkt auf oder gib dem KI-Agenten eine ganze Aufgabe.

Wenn du nur Suchergebnisse oder eine Seite als Markdown brauchst, nutze die [Websuche-CLI für KI-Agenten](/cli/search), statt einen Browser zu öffnen.

## Schnellstart (60 Sekunden)

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

Der Browser bleibt **zwischen den Befehlen** offen. Jeder Aufruf von `co browser ...` steuert *dasselbe* Fenster. Navigation, Cookies und Anmeldung bleiben bestehen, bis du `close` ausführst.

## Die Browser-Engine wählen

ConnectOnion 1.8 legt die Engine einmal fest, wenn der Browser-Daemon startet:

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

Du zahlst nur, wenn du es ausdrücklich wählst. Ein gewöhnlicher Befehl startet nie eine kostenpflichtige Sitzung, auch nicht auf einem Computer, auf dem Onionwright installiert und Guthaben vorhanden ist.

Der kostenpflichtige Weg braucht Onionwright 0.0.16 oder neuer (die erste Version mit Windows-Unterstützung). Installiere oder aktualisiere das echte private Wheel ausdrücklich:

```bash
co browser install-onion
```

Dieser Befehl nutzt deine aktuelle Anmeldung bei ConnectOnion, prüft den Release-Feed mit dem fest hinterlegten öffentlichen Ed25519-Schlüssel von ConnectOnion, prüft die Prüfsumme des Wheels aus diesem signierten Manifest und ruft erst dann das pip dieses Python-Interpreters auf. Er startet weder den Browser-Daemon noch eine kostenpflichtige Sitzung, und den Client herunterzuladen und zu installieren kostet $0. Das echte Wheel kommt vom authentifizierten Artefakt-Endpunkt von OpenOnion, nicht vom Platzhalter auf dem öffentlichen PyPI.

| Modus | Verhalten |
| --- | --- |
| `auto` | Der Standard und das, was jeder Befehl ohne Engine-Angabe sendet. Wählt das Chrome auf deinem System, ohne Onionwright zu importieren, Zugangsdaten für den kostenpflichtigen Dienst zu lesen, oo-api aufzurufen oder ein Artefakt herunterzuladen. Kosten: $0. |
| `system` | Dieselbe Wahl, ausdrücklich angefordert. |
| `wtf` | Verlangt das passende Onion-Artefakt und genug Guthaben. Jeder Fehler bei der Vorprüfung kommt als typisierter Fehler zurück. Einen stillen Rückfall auf das System-Chrome gibt es nicht. `onion`, die ältere Schreibweise, wird weiter akzeptiert und bedeutet dasselbe. |

Ein Daemon bleibt bei der Engine, mit der er gestartet ist. Wenn du eine Engine ausdrücklich wählst, behalte die Option bei den folgenden Befehlen bei, auch bei `close`. Startest du neu ohne Engine, bekommst du wieder das System-Chrome. Du wählst damit eine Sitzung, es wird nicht automatisch zwischen Lesen und Schreiben umgeschaltet. Ein eigenes Bedienfeld für den kostenpflichtigen Modus gibt es nicht.

Das Artefakt zu prüfen und herunterzuladen kostet nichts. Eine kostenpflichtige Sitzung beginnt erst, wenn das vollständige Artefakt lokal bereitliegt. Dann werden $0.025 für ein Intervall von 15 Minuten im Voraus bezahlt. Verlängert wird vor Ablauf der signierten Frist. Schlägt die Verlängerung fehl, endet genau dieser Onion-Prozess bei `paid_until`. Er wird nie mitten in der Sitzung gegen das System-Chrome getauscht.

Der Daemon ist an seine gewählte Engine gebunden. Schließ ihn, bevor du den Modus wechselst:

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close` beendet die Tabs aller Sitzungen. Läuft der kostenpflichtige Browser nicht, weil seine Sitzung zu Ende ist oder er nicht starten konnte, dann schaltet ein Befehl, der das System-Chrome verlangt, den Daemon um, ohne etwas zu schließen:

```bash
co browser --engine system -t mytab go_to example.com
```

Andere Sitzungen behalten ihre Tabs und bekommen sie beim nächsten Befehl im System-Chrome zurück. Solange ein kostenpflichtiger Browser läuft, gilt die Bindung weiter.

System-Chrome und Onion Browser nutzen getrennte dauerhafte Profile. Cookies und Fingerprint-Daten werden nicht stillschweigend zwischen ihnen kopiert. `co browser status` zeigt die angeforderte und die gewählte Engine, den typisierten Grund und im kostenpflichtigen Modus das genaue Artefakt. Der lokale Status zeigt außerdem das Benutzerdatenverzeichnis von Chromium, die Profilordner auf der Festplatte und, wenn verfügbar, die PID des Browsers. Welches Profil in diesem Verzeichnis genau läuft (zum Beispiel `Default`), siehst du in diesem Browser unter `chrome://version` beim Eintrag **Profile Path**.

### Der WTF Browser in /Applications (macOS)

`co` lädt eine eigene Kopie des WTF Browser herunter und startet diese. Die App, die du doppelklickst, `/Applications/WTF Browser.app`, ist eine zweite Kopie. `co` sorgt dafür, dass sie nicht hinter dem Build zurückbleibt, den es selbst nutzt: Nach jedem Start mit `--engine wtf` vergleicht es beide (Version und Release-Kanal, zwei kleine Dateien) und tut nichts, wenn sie übereinstimmen.

| Was in /Applications liegt | Was `co` tut |
| --- | --- |
| nichts | installiert den Build, den es gerade gestartet hat |
| der Browser von OpenOnion, ältere Version oder anderer Kanal | legt ihn als `WTF Browser <version> <date time>.app` in den Papierkorb und installiert dann den Build, den es gerade gestartet hat |
| derselbe Build | nichts |
| der Browser von OpenOnion, gleicher Kanal, neuere Version als die von `co` | rührt ihn nicht an: Ein anderes `co` auf diesem Mac mit einer späteren festen Version hat ihn dorthin gelegt, und ein älterer Build würde abgelehnt |
| die App ist geöffnet | rührt sie nicht an und ersetzt sie bei einem späteren Start, sobald sie geschlossen ist |
| eine App mit diesem Namen, die nicht von OpenOnion ist | rührt sie nicht an |
| du darfst in `/Applications` nicht schreiben | lässt alles, wie es ist |

Die Kopie ist etwa 350 MB groß und wird neben dem Browser angelegt, wenn er schon läuft. Sie verzögert den Start nicht, und wenn das Kopieren fehlschlägt, scheitert der Start nicht daran. Ein Skript, das den WTF Browser startet und sofort endet, wartet, bis die Kopie fertig ist. Was getan wurde, steht im stderr des startenden Prozesses, und `co browser status` zeigt den aktuellen Stand:

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

Hier lässt sich nichts einstellen, und der kostenlose Weg über das System-Chrome fasst `/Applications` nie an.

## Wozu das gut ist

Du kannst einen Browser auf zwei Arten über die CLI nutzen und wählst bei jedem Befehl neu:

- **Direkter Funktionsaufruf**: `co browser go_to x.com`. Vorhersehbar und sofort, ohne LLM-Kosten. Was der Browser selbst kostet, hängt von der gewählten Engine ab. Gut für Skripte und für genaue Schritte, die du schon kennst.
- **Natürliche Sprache**: `co browser "find the cheapest flight"`. Der KI-Agent findet die Schritte selbst heraus. Gut, wenn du sie nicht einzeln aufschreiben willst.

Beide steuern **denselben laufenden Browser**, du kannst sie also mischen: Die langweiligen Teile erledigt ein Skript, den schwierigen Teil der Agent.

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## So funktioniert es

Der erste Befehl mit `co browser` startet im Hintergrund einen kleinen **Daemon**, dem ein Browser gehört. Jeder spätere Befehl verbindet sich über einen lokalen Socket mit ihm und steuert denselben Browser. Der Daemon lebt genau so lange wie der Browser:

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

Um den Daemon musst du dich nie selbst kümmern: Der **erste Befehl startet ihn**, und `close` (oder das Schließen des Fensters) beendet ihn. Einen eigenen Startschritt gibt es nicht.

### Wohin ein Befehl geht

Das erste Wort wird mit den Funktionsnamen des Browsers verglichen:

| Du tippst | Was passiert |
| --- | --- |
| `co browser go_to x.com` | `go_to` **ist** eine Funktion → wird direkt ausgeführt |
| `co browser "..."` | Gibt eine Aufgabe in Anführungszeichen an den KI-Agenten |
| `co browser frobnicate` | passt zu nichts → `unknown command: frobnicate` (Exit-Code 1) |

> Setz Anweisungen in natürlicher Sprache in Anführungszeichen: `co browser "click the blue button"`. Ein einzelnes Wort, das zufällig ein Funktionsname ist (wie `click`), gilt als direkter Aufruf, nicht als Sprache.

## Funktionen finden

Die CLI beschreibt sich selbst: `help` listet jede aufrufbare Funktion mit ihren Argumenten und einer Zeile Beschreibung auf (dafür startet kein Browser):

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

Für Menschen wie für KI-Agenten ist das der schnellste Weg, vor dem Aufruf den genauen Funktionsnamen und die Argumente zu finden.

## Häufige Funktionen

Jede Funktion, die `co browser help` auflistet, kannst du aufrufen. Am häufigsten brauchst du diese:

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

Argumente sind einfache Zeichenketten. Optionen wie `--full-page` und `--index=2` entsprechen den Parametern der Funktion, und `--index 2` oder `--full-page true` bedeuten dasselbe wie die Formen mit `=`. Bei `fill_text_by_selector`, `type_text_by_selector` und `keyboard_type` liest ein `--stdin` am Ende den Text aus der umgeleiteten Standardeingabe. So tauchen Passwörter und Einmalcodes nicht in den Prozessargumenten auf. Nimm `fill_text_by_selector`, wenn du ein vom Framework gesteuertes Eingabefeld ersetzt, und `type_text_by_selector`, um an einem Selektor etwas anzuhängen.

`keyboard_type` und `type_text_by_selector` fügen den Text als ein einziges Ereignis ein. Ein Beitrag mit 1.400 Zeichen steht so auf einmal da, statt etwa 0,1 s pro Zeichen zu brauchen (#2901). Mit `--human` wird stattdessen Taste für Taste in menschlichem Tempo getippt, für Felder, bei denen der Rhythmus zählt, etwa ein Anmeldeformular. Kommt das Einfügen nicht an, wie bei headless Chrome unter Windows über SSH, wird der ganze Text über das CDP-Kommando `Input.insertText` eingesetzt, das keine Zwischenablage des Systems braucht. Das Ergebnis sagt, was passiert ist: `Entered by paste.`, `Entered by CDP insertText…` oder `Entered key by key.` Nimmt ein Feld beides nicht an, wird Taste für Taste getippt: lateinische Zeichen einzeln, chinesische, japanische und koreanische Abschnitte eingefügt. Auf IME-Eingabe wird nur ausgewichen, wenn sich der Text im Feld überhaupt nicht geändert hat. Ein leerer Rich-Text-Editor (Feishu, Lark, Slate) ersetzt beim ersten Einfügen einen Platzhalter ohne Breite. Die Prüfung „um die volle Länge gewachsen“ ist deshalb falsch, und seit 1.8.9b19 wird der Text einmal eingegeben, nicht zweimal (#1877). Kommt ein eingefügter Text nur teilweise an, wird er nicht noch einmal getippt. Mach also weiterhin einen Screenshot, bevor du Enter drückst.

Bevor du fokussierten Text mit einem Tastenkürzel ersetzt, sieh dir das Ziel an:

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element` folgt dem Fokus in offene Shadow Roots und meldet, ob das Ziel bearbeitbar ist. Die Wertvorschau ist in der Länge begrenzt, und Passwörter sind immer geschwärzt. `keyboard_press` verweigert „Alles auswählen“, Backspace und Entf, wenn der Fokus außerhalb eines bearbeitbaren Eingabefelds, einer Textarea oder eines contenteditable-Elements liegt. Für ein bewusstes Tastenkürzel auf Seitenebene bestätigst du das Risiko ausdrücklich mit `--allow-non-editable`.

Die Fokusprüfung gilt für das oberste Dokument und offene Shadow Roots. Liegt der Fokus in einem Iframe, beschreibt das Ergebnis das Iframe selbst und behandelt es als nicht bearbeitbar. Geschlossene Shadow Roots lassen sich nicht prüfen. In diesen Fällen wird sicherheitshalber abgelehnt: Sprich das Feld über einen Selektor an oder nimm die ausdrückliche Ausnahme erst, wenn du den Frame und die gewollte Aktion auf Seitenebene geprüft hast.

> **Nimm absolute Pfade für Dateien, die der Browser liest.** `upload_file_by_selector` und `run_page_script` lösen einen relativen Pfad vom Arbeitsverzeichnis des *Daemons* aus auf (dort, wo er zuerst gestartet wurde), nicht von dem Verzeichnis, in dem du den jeweiligen Befehl ausführst. Screenshots sind die Ausnahme: Das Bild wird zurückgestreamt und von deinem eigenen Befehl gespeichert, der Pfad ist also relativ zu dem Ort, an dem du ihn ausgeführt hast.

## Screenshots

`take_screenshot` schreibt eine PNG-Datei und gibt aus, **wo sie liegt**, nicht die Bilddaten:

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

Ein relativer Pfad wird von dem Verzeichnis aus aufgelöst, in dem du den Befehl ausgeführt hast. Lässt du den Pfad weg, bekommt das Bild einen Namen unter `.tmp/screenshots/` in diesem Verzeichnis:

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

Mit `--full-page` nimmst du die ganze scrollbare Höhe auf statt nur den sichtbaren Bereich.

> **Warum ein Pfad und nicht das Bild?** Die zugrunde liegende Funktion `take_screenshot()` gibt eine Base64-Data-URL zurück. Die „sieht“ der KI-Agent bei einer Aufgabe in Anführungszeichen. Ein direkter CLI-Aufruf gibt stattdessen absichtlich den **Dateipfad** aus, damit `co browser take_screenshot` dein Terminal nie mit Base64 überschwemmt. Öffne die gespeicherte Datei oder leite sie weiter, wenn du das Bild selbst brauchst.

## In Skripten

Auf stdout steht saubere Ausgabe, Fehler gehen nach stderr. Der Exit-Code ist `0` bei Erfolg, `1`, wenn die Aktion fehlgeschlagen ist (ein Selektor ohne Treffer, ein fehlendes Skript, ein Seitenindex, den es nicht gibt, oder ein Befehl, der seine Frist von 120 Sekunden überschritten hat), `2` bei falscher Verwendung (falsche Argumente für eine Funktion oder eine Adresse für `go_to`, die keine Web-URL ist), `3`, wenn es nichts zu bearbeiten gibt (noch kein Browser offen oder ein unbekannter Tab bei `-t`), `4`, wenn ein anderer Agent den Tab hält, `5`, wenn einer Aufgabe in Anführungszeichen Konto oder Zugangsdaten für ihr Modell fehlen (`co auth`), und `6`, wenn der laufende Daemon an eine andere Engine gebunden ist. Die Befehle lassen sich also kombinieren wie jedes Unix-Tool:

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## Den Browser mit anderen Agenten teilen

Ein Computer, ein Browser, oft mehrere Agenten. Sie kommen sich nicht in die Quere, weil sie benannte Tabs nutzen und sagen, wie lange sie einen voraussichtlich brauchen.

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs` nimmt `30s`, `10m` oder `2h`. Es ist keine Sperre, sondern die Schätzung, die andere Agenten lesen, bevor sie deinen Tab anfassen:

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**Innerhalb dieser Zeit lässt du den Tab in Ruhe** und öffnest deinen eigenen. **Ist sie vorbei, ist der Tab frei**, und ihn zu schließen ist eine Gefälligkeit: Eine abgelaufene Schätzung bei offenem Tab heißt, dass jener Agent abgestürzt ist, nicht, dass er noch arbeitet.

Ein Tab ohne `--needs` wird nach ~2 Minuten Stille frei. Das ist falsch, sobald du auf eine langsame Seite oder einen Menschen wartest. Gib die Zeit an.

Benannte Tabs sind auch die Grenze für paralleles Arbeiten. Der Daemon besitzt eine asyncio-Browserlaufzeit: Zwei Aktionen auf `scrape` reihen sich hintereinander ein, während `scrape` und `inbox` gleichzeitig laufen können. Eine Sperre in der Registry entscheidet, wer einen Tab bekommt, bevor eine der Aktionen eine Seite berührt. Parallel arbeiten heißt also nie, dass zwei Agenten sich unbemerkt einen Tab teilen.

Setz `CO_WHO`, damit deine Befehle deine Identität tragen:

```bash
export CO_WHO=alice
```

## Headless oder mit Fenster

Standardmäßig ist der Browser **sichtbar** (ein echtes Chrome-Fenster, dem du zusehen kannst). Für Skripte und CI hängst du `--headless` an:

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

Der Modus steht fest, sobald der Daemon startet (beim ersten Befehl, der einen braucht; eine Leseabfrage wie `get_current_url` antwortet ohne laufenden Browser mit Exit-Code 3 und startet nichts). Erreicht ein `--headless` einen Daemon, der schon ein Fenster zeigt, erscheint ein Hinweis auf stderr, statt dass die Option einfach ignoriert wird. Zum Wechseln führst du zuerst `co browser close` aus und startest dann im gewünschten Modus neu.

## Agent für natürliche Sprache

Eine Aufgabe in Anführungszeichen lässt den vollständigen KI-Browser-Agenten auf dem laufenden Browser arbeiten und gibt seine endgültige Antwort aus:

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

Dieser Weg nutzt verwaltete Schlüssel. Führ einmal `co auth` aus, wenn eine Meldung zur Anmeldung erscheint.

## Installation

**Nicht nötig (ab 1.2.1).** Die Patchright-Bibliothek wird mit connectonion ausgeliefert, und der erste Befehl, der eine Seite steuert, installiert automatisch einen Browser, wenn keiner da ist: ein einmaliger Download, im Terminal angekündigt, in dein Benutzerverzeichnis (ohne Administratorrechte). Ist ein Google Chrome für den Desktop am üblichen Ort installiert, wird es erkannt und stattdessen verwendet, ganz ohne Download.

Notfalls von Hand (ältere Versionen, Computer ohne Netz oder eine fehlgeschlagene automatische Installation):

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## Sitzungen und Profil

- Eine asynchrone Browserlaufzeit pro Computer, gestützt auf ein dauerhaftes Profil unter `~/.co/browser_profile/`. Anmeldungen überstehen so einen Neustart.
- Der Endpunkt des Daemons: unter Linux ein Unix-Socket unter `/tmp/co-<user>/browser.sock`, unter macOS `<per-user temp dir>/co-<user>/browser.sock`. Beide sind gleich, egal wie du dich angemeldet hast, weil keine Sitzungsvariable sie verschiebt. Unter Windows ist es eine Named Pipe pro Benutzer (nativ, ab 1.2.1, ohne WSL). Mit `$CO_BROWSER_SOCK` überschreibst du den Ort. Ein Daemon, den eine ältere Version unter `$XDG_RUNTIME_DIR/co/`, `/run/user/<uid>/co/` oder `$TMPDIR/co-<user>/` gestartet hat, wird weiter gefunden, bis er geschlossen ist.
- Die Arbeit der Clients ist begrenzt: höchstens 1 MiB pro Anfrage, 120 Sekunden Frist fürs Lesen und Antworten, 120 Sekunden Frist für den Befehl selbst (danach wird er abgebrochen und sein Tab frei), 32 zugelassene Verbindungen (ein weiterer Befehl erfährt, dass der Daemon mit Verbindungen ausgelastet ist, außer `status`, `close`, `tab ls` und `tab close`, die acht eigene Verbindungen haben) und acht blockierende Transport-Worker unter Windows. Trennt sich ein Client, endet auch sein Befehl. Die Prüfung nach der Antwort, ob Chrome noch lebt, läuft erst nach dem Schließen der Verbindung und gibt Chrome 3 Sekunden. Keine Antwort gilt nie als toter Browser.
- Der Client wartet 30 Sekunden auf `status`/`tab ls`, bei anderen Befehlen so lange wie die Frist des Daemons, also 120 Sekunden oder ein längeres `--timeout` plus 15, und danach weitere 10 Sekunden auf die Antwort. Eine Leseabfrage (`get_current_url`, `list_pages`, `cookies`, `save_state`, ...) fragt beim Warten alle 10 Sekunden `status` ab. Bei einem eingefrorenen Daemon gibt sie also auf, sobald `status` es täte, während eine Abfrage hinter einem langsamen Befehl bei einem lebenden Daemon weiter wartet. Ein Daemon, der nichts sagt (angehalten, hängt), wird als nicht antwortend gemeldet. `co browser close` beendet ihn dann zwangsweise und entfernt Socket, `.pid` und `.lock`, die er hinterlassen hat.
- Läuft kein Daemon, antworten Leseabfragen (`get_current_url`, `list_pages`, `cookies`, `save_state`, `tab ls`, `tab close`, `status`), dass kein Browser offen ist, und starten nichts. Ein späterer Befehl mit `--headless` kann den Fenstermodus also noch bestimmen.
- Unter Windows kehrt `co browser close` erst zurück, wenn der zuständige Daemon beendet ist. Der nächste Befehl kann also sofort und gefahrlos einen neuen starten.
- Für einen isolierten Automatisierungslauf setzt du `$CO_BROWSER_PROFILE_DIR` auf ein eigenes absolutes Verzeichnis und `$CO_BROWSER_SOCK` auf einen eigenen Socket. Behalte das echte `$HOME`: Ersetzt du es, können Browserfunktionen und Zugangsdaten, die am Betriebssystem hängen, nicht mehr funktionieren. Auch die kostenpflichtige Onion-Engine beachtet das: Ihr Profil landet in `$CO_BROWSER_PROFILE_DIR/onion` statt im eigenen Profil der App, unter macOS `~/Library/Application Support/WTF Browser/profile`. Es ist ein eigener Ordner, weil es ein anderer Chromium-Build ist als das System-Chrome, das die kostenlose Engine im Verzeichnis selbst öffnet.
- Ein Supervisor kann `$CO_BROWSER_DAEMON_PID` auf die positive PID seines schon laufenden lokalen Daemons setzen. Befehle schlagen dann fehl, wenn dieser eingetragene Besitzer fehlt, ersetzt wurde oder nicht erreichbar ist. Sie starten nie einen Daemon und installieren keinen Browser. Engine-Abfragen, Wiederverbindungen und Keepalives beim Lesen behalten dieselbe Bindung. Ein close greift zum erzwungenen Aufräumen nie auf einen Nachfolger zu. Lass diese Umgebung nur für den überwachten Job gelten und nimm einen privaten Endpunkt und ein privates Profil. Die PID ist eine Vorgabe für den Lebenszyklus und weder eine Authentifizierung noch die ID einer kostenpflichtigen Sitzung. Ausdrücklich genannte private Ziele des Hosts ignorieren diese lokale Bindung. Ohne sie funktioniert der normale Start beim ersten Befehl wie bisher. Gebundene gewöhnliche Befehle überspringen auch die automatische Installation des kostenpflichtigen Clients. Ein ausdrückliches `install-onion` bleibt eine Installationsanfrage.

## Anmeldungen aus Chrome importieren

Ein neues Browserprofil ist überall abgemeldet, und sich aus einem neuen Browser erneut anzumelden ist genau das, was manche Websites als ungewöhnlich einstufen. `co browser import` übernimmt stattdessen die Sitzung, die du in Google Chrome schon hast, in das Profil von co browser:

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile` nimmt den Ordnernamen von Chrome (`Default`, `Profile 1`) oder den Namen, den Chrome für das Profil anzeigt (`openonion`). Standard: `Default`.
- `--domain` behält eine Website und ihre Subdomains. Für mehrere gibst du die Option mehrmals an. Ohne sie wird jede Website im Profil importiert.
- `--engine` wählt das Ziel. Ohne die Option geht der Import an die Engine, die `co browser config` nennt, sonst an den kostenpflichtigen WTF Browser, weil dessen Profil leer anfängt. Ein echter Import startet eine Browsersitzung, und eine Sitzung mit dem WTF Browser wird abgerechnet.
- `--dry-run` listet nur Websites und Cookie-Anzahlen auf: ohne Schlüsselbund, ohne Browser.
- `--yes` überspringt die einzige Rückfrage. Ohne Terminal ist die Option Pflicht.
- Eine Website, bei der der Zielbrowser schon angemeldet ist, bleibt unverändert und wird als "already signed in in the target" gemeldet, mit dem Namen des gefundenen Anmelde-Cookies. Ein Import wechselt also nie ein Konto, das der Zielbrowser gerade nutzt. Angemeldet heißt: Es gibt ein Anmelde-Cookie, nicht irgendein Cookie: `user_session` auf github.com, `li_at` auf linkedin.com, `SID`/`__Secure-1PSID` auf google.com, `auth_token` auf x.com, `c_user` auf facebook.com, `_aat` auf airbnb.com. Auf anderen Websites ist es ein Cookie mit Secure und HttpOnly, dessen Name nach einer Sitzung klingt (session/auth/token/sid) und das auch das Chrome-Profil hat. Anonyme Cookies von einem früheren Besuch zählen nicht: Der Import läuft weiter und meldet, wie viele er ersetzt hat. `--replace` importiert auch über eine echte Anmeldung hinweg. Cookies mit gleichem Namen, gleicher Domain und gleichem Pfad werden überschrieben, die anderen bleiben.

So funktioniert es: Der Befehl liest eine private Kopie der Cookie-Datenbank von Chrome (Chrome sperrt die Datei, solange es läuft, und das Quellprofil wird nie verändert), entschlüsselt sie wie Chrome selbst mit dem Schlüssel "Chrome Safe Storage" aus dem macOS-Schlüsselbund und schreibt jede Website über die Cookie-API des Zielbrowsers (Playwright `add_cookies`). Das Ziel verschlüsselt sie also so, wie es Cookies eben speichert, auch mit einem simulierten Schlüsselbund. Cookie-Werte werden nie ausgegeben. Der Bericht nennt jedes übersprungene Cookie mit Grund: abgelaufen, partitioniert (es gehört zu einer einzigen einbettenden Website), nicht entschlüsselbar oder vom Zielbrowser abgelehnt.

Grenzen dieser ersten Version:

- **Nur macOS und Google Chrome.** Andere Browser und Plattformen werden noch nicht gelesen.
- **Nur Cookies.** Local Storage, gespeicherte Passwörter, Verlauf und Erweiterungen werden nicht importiert. Gespeicherte Passwörter werden nie gelesen.
- **Der Schlüsselbund-Dialog.** macOS fragt eventuell, ob `security` "Chrome Safe Storage" lesen darf. Das ist der Schlüssel, mit dem Chrome seine Cookies verschlüsselt. Wähl „Erlauben“. Lehnst du ab, wird nichts importiert.
- **An das Gerät gebundene Sitzungen.** Eine Website, die ihre Sitzung an das Gerät koppelt (Google, manche Banken), kann trotzdem eine Anmeldung verlangen. Prüf es mit `co browser --engine wtf go_to https://<site>`.
- Playwright kann keine Host-only-Cookies erstellen. Ein Cookie, das Chrome für genau einen Host gespeichert hat, wird deshalb als Domain-Cookie für diesen Host gesetzt. Ein `__Host-`-Cookie kann aus demselben Grund abgelehnt werden und wird dann so gemeldet.

## Fehlermeldungen

`go_to` endet mit Exit-Code `1` und `BrowserNavigationError`, wenn der Proxy die Authentifizierung ablehnt oder Chromium statt des Zieldokuments einen Netzwerkfehler liefert. Der Code lautet `NAVIGATION_PROXY_AUTH_FAILED` bei einem beobachteten 407 oder einem ausdrücklichen Authentifizierungsfehler und `NAVIGATION_NETWORK_ERROR` bei anderen Netzwerkfehlern von Chromium (auch bei abgelehnten Challenges, die der Treiber so meldet). Diese Meldungen lassen URLs und Treiberlogs weg, die Zugangsdaten enthalten könnten. Eine gewöhnliche leere Seite oder ein HTTP-404-Dokument bleibt lesbar und gilt nicht als Übertragungsfehler.

Eine Adresse, die gar nicht laden kann, wird mit Exit-Code `2` abgelehnt, bevor etwas startet: ein anderes Schema als `http`, `https`, `file`, `data`, `about` oder `chrome`, oder Text, der kein Hostname ist.

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

Fehler gehen nach **stderr**, und der Exit-Code ist nicht null (`1` bei einer fehlgeschlagenen Aktion, die übrigen stehen unter „In Skripten“). Jeder Fehler nennt dir den nächsten Schritt. Das hilft, wenn ein KI-Agent die CLI steuert und sich selbst korrigieren muss.

**Unbekannte Funktion**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

Das erste Wort passte zu keiner Browserfunktion. Liste sie mit `co browser help` auf oder setz eine vollständige Aufgabe in Anführungszeichen: `co browser "<instruction>"`.

**Falsche Argumente**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

Die Funktion gibt es, aber die Argumente passen nicht. Der Befehl endet deshalb mit `2` (falsche Verwendung), ohne etwas auszuführen. Die Zeile `usage:` zeigt die genaue Signatur. Gib das fehlende Argument an: `co browser go_to example.com`. Ein Wert vom falschen Typ (`wait abc`) ist dieselbe Art Fehler.

**Zeit abgelaufen**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

Jeder Befehl wird innerhalb von 120 Sekunden beantwortet oder innerhalb seines eigenen längeren `--timeout` plus 15. Antwortet ein angehaltener Daemon nie, gibt der Client 10 Sekunden danach auf. Ein Timeout des Treibers liest sich genauso, `go_to timed out: Timeout 30000ms exceeded.`, mit einem nächsten Schritt statt eines Ausnahmenamens und eines Aufrufprotokolls.

**Anmeldung erforderlich** (nur bei einer Browseraufgabe in Anführungszeichen)

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

Der Agent für natürliche Sprache nutzt verwaltete Schlüssel. Führ einmal `co auth` aus. Direkte Funktionsaufrufe brauchen das nicht.

**Patchright ist nicht installiert**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## Fehlerbehebung

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## Siehe auch

- [`co auth`](/cli/auth): verwaltete Schlüssel für den Agenten, der Browseraufgaben erledigt
- [Bibliothek der Browser-Tools](/useful-tools/browser-tools): `BrowserAutomation` in deinen eigenen Agenten
- [Vorlagen](/tutorials/templates): ein Projekt anlegen, dessen Agent diese CLI steuert
