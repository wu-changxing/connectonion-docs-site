---
title: "Obsidian-CLI: Notizen lesen und suchen (co obsidian) | ConnectOnion"
description: "Eine Obsidian-CLI, die offline läuft. Vaults auflisten, Notizen lesen und durchsuchen, neue anlegen oder mit Vorschau ergänzen. Gut für Claude Code und Codex."
heading: "Obsidian-CLI (`co obsidian`)"
source: "ddb0e7655b2a"
anchors: ["choose-what-may-be-read","changed-notes-and-live-source-reads","create-or-append-a-note"]
---

`co obsidian` findet lokale Vaults und listet Markdown-Notizen in ausgewählten Ordnern auf, liest und durchsucht sie. `create` und `append` schreiben ausdrücklich und nur zusammen mit einer Vorschau. Die Befehle laufen offline und ohne Modell. Ohne Unterbefehl listet der Befehl jeden in Obsidian registrierten Vault auf, auch nicht verfügbare. `co obsidian --help` zeigt die Befehlsübersicht, ohne das Verzeichnis der Vaults oder Notizen zu lesen.

Führ in einem Agentenprojekt `co copy co-obsidian` aus, um den optionalen Skill zu installieren, der die Wahl der Befehle und das Vorgehen bei Fehlern erklärt. `co obsidian <command> --help` zeigt Optionen und Beispiele.

## Festlegen, was gelesen werden darf

Alle Beispiele nutzen Platzhalter und erfundenen Text. Setz einen Vault ein, den du freigegeben hast, und einen Ordner relativ dazu. Dass ein Vault gefunden wird, erlaubt nicht, ihn ganz zu lesen. Namen müssen eindeutig sein, Pfade sind es immer.

```sh
co obsidian
co obsidian vaults
co obsidian vaults --json
co obsidian ls --vault 1
co obsidian ls --vault Personal --folder 1
co obsidian read 1
co obsidian ls --vault "<vault-path>" --folder "<folder>" --ids
co obsidian read "<folder>/<note>.md" --vault "<vault-path>" --folder "<folder>"
co obsidian search "<terms>" --vault "<vault-path>" --folder "<folder>" --json
```

`co obsidian` und `co obsidian vaults` listen beide alle registrierten Vaults mit Namen, Pfaden, Verfügbarkeit und Öffnungsstatus auf. Sie lesen das Verzeichnis der Vaults, ohne Notizen zu öffnen oder zu ändern. Die nummerierte Ausgabe speichert Verweise auf Vaults 15 Minuten lang außerhalb des Vaults, `co obsidian vaults --json` speichert sie nicht. `Next` schlägt einen Befehl für den ersten verfügbaren Vault vor, mit seiner Zeilennummer, wenn eine gespeichert wurde, sonst mit seinem Pfad. Bei `--vault` funktioniert auch ein eindeutiger Name oder Pfad. `available` heißt, dass der registrierte Pfad als Verzeichnis existiert. Die Leserechte prüfen erst die Notizbefehle. `open` / `not open` ist der von Obsidian aufgezeichnete Zustand der App. Einen geschlossenen Vault kann die CLI trotzdem lesen. Eine leere Liste gilt als Erfolg. Öffne einen Vault in Obsidian, um ihn zu registrieren, oder nimm mit `--vault` direkt einen freigegebenen Pfad. Fehler beim Lesen des Verzeichnisses der Vaults werden mit einem Befehl zur Behebung gemeldet, statt eine leere Liste vorzutäuschen.

Ohne `--folder` zeigt `ls` die direkten Ordner und Markdown-Dateinamen in der obersten Ebene des Vaults, ohne Notizen zu öffnen. `Next` schlägt einen Befehl für den ersten Ordner der Liste vor. Ordner mit einem Punkt am Anfang stehen hinter den anderen. Ist ein ausgewählter Ordner leer, führt `Next` zurück zur Ordnerliste des Vaults. `ls` nutzt die letzte Vault-Liste und die letzte Ordnerliste des gewählten Vaults. Zeilen gelten 15 Minuten. Ist eine abgelaufen, liste noch einmal auf. Für einen Ordner, der wirklich `1` heißt, nimmst du `./1`. Zeilennummern gibt es für die ersten 500 Einträge einer Vault- oder Ordnerliste. Über den Pfad ist jeder Eintrag erreichbar.

Wiederhol `--folder`, um mehrere Ordner auszuwählen. `.` wählt bewusst den ganzen Vault. `.obsidian`, `.trash`, `.git`, Symlinks und Pfade, die aus dem Vault hinausführen, bleiben ausgeschlossen. Erweitere die Auswahl eines Menschen nicht, um einen Fehler zu umgehen. Befehle für Notizen indexieren und verfolgen Links nur innerhalb der ausgewählten Ordner. Hat ein Link dort kein Ziel, lässt `read --json` seinen `resolved_path` auf `null`.

Navigation, das Lesen von Notizen und gespeicherte Zeilen nutzen dieselben geprüften Pfade für Vault und Ordner. Wird ein übergeordnetes Verzeichnis nach der Auswahl umgeleitet, lehnt der Befehl den geänderten Ort ab, statt die Notizen eines anderen Vaults zu lesen. Hast du einen Vault absichtlich verschoben, liste noch einmal auf.

Ist ein Ordner ausgewählt, zeigt `ls` standardmäßig die 20 zuletzt geänderten Notizen, mit `-n` bis zu 250. Nummerierte Zeilen zeigen Dateinamen und bei mehrfach vorkommenden Namen den übergeordneten Pfad zur Unterscheidung. `--ids` zeigt die vollständigen Pfade relativ zum Vault. `search` verlangt jeden Suchbegriff und sucht in Titel, Text, Tags, Eigenschaften und Links. In Anführungszeichen gesetzte Wortgruppen bleiben zusammen. Ein Flag `--tag` oder `--property` gibt es nicht. Such erst nach Kandidaten und sieh dir dann mit `read --json` Frontmatter, Tags und aufgelöste Links an, bevor du behauptest, dass ein Feld passt. Im Terminal fasst jedes Ergebnis Titel, relativen Pfad, Änderungszeit in UTC, gefundene Felder und einen Auszug zusammen.

Im Terminal zeigt `read` den Titel und den Pfad relativ zum Vault, dann die Eigenschaften und das formatierte Markdown. `--raw` zeigt das ursprüngliche Markdown. Leitest du stdout weiter oder um, kommt standardmäßig das ursprüngliche Markdown an. `--json` liefert den vollständigen Datensatz der Notiz. `Next` zeigt auf stderr in einer eigenen Zeile einen Suchbefehl mit denselben Ordnern und, wenn möglich, dem eindeutigen Namen eines registrierten Vaults. Für den rohen Text einer schon freigegebenen Datei reicht es, sie direkt zu lesen. Für strukturierte Fragen zu Obsidian nimmst du die Metadaten der CLI. Keiner der beiden Wege erlaubt, den Umfang zu erweitern.

Listen von Notizen speichern ihre Zeilennummern 15 Minuten lang außerhalb des Vaults. `co obsidian read 1` nutzt die letzte Notizliste und ihren gespeicherten Umfang. Nummern für Notizen bekommst du aus `ls --folder` oder `search`. Kopier den vorgeschlagenen Lesebefehl oder gib `--listing <id>` an, um eine bestimmte Liste zu nutzen. Gibst du `--vault` zusammen mit einer Notiznummer an, gib auch `--folder` an. Ausdrücklich angegebene Flags für den Umfang müssen zum ursprünglichen Vault und den Ordnern passen. Zeilen für Vaults und Ordner gelten für `ls`. In Skripten nimmst du ausdrückliche Pfade. JSON lässt die gespeicherten Zeilen unverändert und gibt `Next` auf stderr aus. Ohne Ordner liefert `ls --json` `vault`, `folders` und die Dateinamen in `notes`. Die Beispiele in der Hilfe nutzen `Personal` als Vault-Namen und `Course` als Ordnernamen. Ersetz sie durch deine Auswahl. Beispiele ohne `--vault` setzen einen einzigen verfügbaren Vault oder eine gespeicherte Notizliste voraus. Findet ein Beispiel mit Ordner mehrere Vaults, häng `--vault` mit dem gewählten Namen oder Pfad an.

## Geänderte Notizen und Live-Lesen der Quelle

Zwei weitere rein lesende Befehle liefern dieselben obersten Felder wie die Quell-CLI für Asana. Sie arbeiten offline und schreiben keine Dateien: keine gespeicherten Texte, keine Momentaufnahmen, keinen Cursor, keinen Zwischenspeicher für Listen und kein Quellenverzeichnis.

```sh
co obsidian changes --since 2026-11-20T00:00:00Z --vault Personal --folder Course --json
co obsidian show "<id-from-changes>" --vault Personal --folder Course --json
co obsidian show Course/Note.md --vault Personal --folder Course --json
```

Nimm bei beiden Aufrufen die freigegebenen **Pfade** von Vault und Ordner. Wiederhol `--folder` für mehrere Ordner in diesem Vault. Ein Ordner ist Pflicht, auch wenn nur ein Vault verfügbar ist. `.` ist eine bewusste Auswahl des ganzen Vaults, nie ein Ausweg nach einem Fehler. Diese Befehle nutzen keine vorübergehenden Zeilennummern.

Als kürzere Angabe von Hand nimmt `show` auch den `path` relativ zum Vault, den `changes` ausgibt, etwa `Course/Note.md`. Setz Pfade mit Leerzeichen in Anführungszeichen. Stell einem Pfad `./` voran, wenn er mit einem Bindestrich beginnt oder wie eine ID oder ein Beleg aussieht. Der ausgegebene nächste Befehl nutzt bei Ausgabe für Menschen `./` plus diesen Pfad und bei JSON die stabile ID. Beide Formen lesen eine Datei mit denselben Ordnerprüfungen und liefern dieselbe stabile `id`. Gespeicherte Zeilen sind nicht nötig. Gespeicherte Belege nutzen weiter diese ID mit ihrer Bindung an den Vault, keinen Pfad und keine Zeilennummer.

`changes` liefert `{"since": "…", "until": "…", "items": […]}`. Jeder Eintrag hat `id`, `title`, `time`, `path`, `folder` und `link`. Der Befehl sieht sich nur Dateinamen und Änderungszeiten an und öffnet keinen Markdown-Text. Die Einträge sind nach Alter sortiert, der älteste zuerst, bei Gleichstand nach relativem Pfad. Überlappende Ordner erzeugen keine doppelten Einträge. Schlägt ein Durchlauf fehl, gibt es einen Fehler, nie ein unvollständiges JSON.

`--since` muss eine Zeitzone enthalten und darf nicht in der Zukunft liegen. `until` wird festgehalten, bevor die Quelle durchsucht wird. Beide Grenzen sind eingeschlossen, ein Aufrufer kann einen Eintrag an der Grenze also gefahrlos wiederholen. Hat er das ganze Ergebnis erfolgreich verarbeitet, kann er `until` für das nächste Lesen behalten und Duplikate nach `id` und `time` entfernen. Die Befehle selbst speichern diesen Cursor nicht. Dateien, die nach `until` bearbeitet wurden, warten auf einen späteren Aufruf. Dateien mit Zeitstempeln in der Zukunft warten, bis die Uhr sie eingeholt hat. Bearbeitungen, die mtime nicht ändern, wie manche Importe oder Wiederherstellungen, lassen sich nicht zuverlässig erkennen. Wiederhol einen weiter gefassten Durchlauf, wenn solche Dateien noch einmal geprüft werden sollen. Das ist ein Durchlauf des Dateisystems, kein vollständiges Ereignisprotokoll. Gelöschte Dateien fehlen einfach, ohne Löschvermerk.

`show --json` liefert `id`, `title`, `text`, `author`, `time` und `link`, dazu `path`, `folder`, `properties`, `tags` und `links`. `text` ist das vollständige aktuelle Markdown samt Frontmatter und ursprünglichen Zeilenenden. `title` ist der Dateiname ohne `.md`. `author` ist eine nicht leere Texteigenschaft `author`, sonst null. Andere Formen von author bleiben in `properties`. Wem das Konto gehört, belegt das nicht. Zu den Tags gehören die aus dem Frontmatter und die im Text. Links behalten ihre Ziele und Aliasse, werden aber nicht aufgelöst: Verknüpfte Notizen, Einbettungen und Anhänge werden nie gelesen. `show` liest nur die ausgewählte Notiz. Eine andere Notiz mit kaputtem YAML verhindert das also nicht.

Die ID ist ein SHA-256 aus dem kanonischen Pfad des Vaults, einem Doppelpunkt und dem prozentkodierten Notizpfad relativ zum Vault (Schrägstriche bleiben stehen). Sie bleibt stabil, wenn sich der Inhalt ändert. Sie ist kein Hash des Inhalts und kein Zugriffstoken. Verschiebst du den Vault oder benennst du eine Notiz um, ändert sich die ID. Ersetzt du eine Datei am selben Pfad, bleibt sie gleich. Leite aus dieser ID keine früheren Umbenennungen ab. Ein Live-Beleg ist `obsidian:<id>`. Entferne dieses Quellpräfix, bevor du `show` aufrufst, und übergib den gespeicherten, freigegebenen Umfang getrennt. Ein alter Beleg liest die aktuelle Datei. Fehlt eine Datei, wurde sie verschoben, ist sie nicht zugänglich oder liegt sie außerhalb des Umfangs, gibt es einen klaren Fehler. Auf eine frühere Kopie wird nicht ausgewichen. Vergleichst du die zurückgegebene Zeit mit der des ursprünglichen Zitats, kannst du eine Änderung erkennen, mit den oben genannten Einschränkungen bei mtime.

`link` nutzt die [URI zum Öffnen nach Pfad](https://help.obsidian.md/Extending+Obsidian/Obsidian+URI) von Obsidian mit dem kodierten absoluten Pfad. Der Link öffnet beim Zurückgeben weder Obsidian noch gewährt er Zugriff auf einen anderen Umfang. JSON geht nach stdout, Folgebefehle und Fehler gehen nach stderr. Exit-Code 0 bedeutet Erfolg (auch bei einer leeren Änderungsliste), 1, dass die Quelle nicht vollständig gelesen werden konnte, und 2 eine ungültige Eingabe oder einen ungültigen Umfang.

Diese Befehle sind die Quell-CLI für Obsidian in REM. Der Aufrufer in REM übergibt den freigegebenen Umfang, verfolgt seinen Cursor und kümmert sich um nicht verfügbare Quellen. Das nächtliche Sammeln, das Weiterleiten von Live-Belegen und die durchgängige Prüfung gehören zur REM-Integration.

## Eine Notiz anlegen oder ergänzen

Nimm einen vorhandenen, ausgewählten Ordner und einen `.md`-Pfad relativ zum Vault. Zuerst die Vorschau:

```sh
co obsidian create Course/Plan.md --vault Personal --folder Course --content 'Draft plan'
co obsidian append Course/Plan.md --vault Personal --folder Course --content 'Review complete'
```

Jeder Befehl gibt den ausgewählten Pfad, die Anzahl der Bytes, den vorgeschlagenen Text und einen `Next`-Befehl mit `--yes --expect <hash>` aus. Prüf die Vorschau und kopier diesen Befehl unverändert, um zu schreiben. `--yes` allein wird abgelehnt. Der Hash bindet den Vorgang, den kanonischen Vault, die ausgewählten Ordner, die Identität des übergeordneten Verzeichnisses, den Zielpfad, den Eingabetext und die ursprüngliche Version der Datei. Ändert sich etwas davon, brauchst du eine neue Vorschau. Nach einem erfolgreichen, nicht leeren Anhängen lässt sich ein Token für append nicht noch einmal verwenden.

`create` überschreibt nie eine vorhandene Datei und legt nie übergeordnete Verzeichnisse an. Mit leerem Inhalt kann es eine leere Notiz anlegen. `append` braucht eine vorhandene, normale, beschreibbare Notiz in UTF-8 und behält ihre ursprünglichen Bytes und das Frontmatter bei. Falls nötig, fügt es vor dem neuen Text einen Zeilenumbruch ein (CRLF, wenn die Notiz welche enthält, sonst LF). Leerer Inhalt bei append bewirkt nichts. Symlinks, Ziele mit Hardlinks bei append, ausgeschlossene Verzeichnisse und Pfade außerhalb der Auswahl werden abgelehnt.

Nach `ls --folder` oder `search` zeigt `co obsidian append 1 --content 'Review complete'` eine Vorschau für eine Notizzeile in ihrem gespeicherten Umfang. Der Bestätigungsbefehl nennt Vault, Ordner und Notizpfad ausdrücklich. Eine Zeilennummer zusammen mit `--yes` wird abgelehnt. Erneuere abgelaufene Zeilen, statt ihre Ziele zu raten.

Jede Vorschau und jeder bestätigte Schreibvorgang nutzt den Vault und die Ordner, die für diesen Befehl geprüft wurden. Erkennt die Prüfung einen umgeleiteten Pfad, wähl den Pfad neu und ruf eine neue Vorschau auf.

Mehrzeiligen Inhalt übergibst du als UTF-8 per Pipe. Ein Terminal mit `--content -`, aber ohne Pipe, wird abgelehnt, statt auf getippte Eingabe zu warten:

```sh
printf '# Plan\n\nReview complete.\n' | co obsidian create Course/Plan.md --vault Personal --folder Course --content -
```

Gib genau dieselben Bytes per Pipe an den ausgegebenen Bestätigungsbefehl. `--json` liefert eine strukturierte Vorschau oder ein strukturiertes Ergebnis auf stdout und die Befehle zur Behebung und für den nächsten Schritt auf stderr. Eine Vorschau legt weder Datei noch Verzeichnis, Beleg oder Zwischenspeicher an. Der vorgeschlagene Inhalt steht in der Vorschau. Prüf ihn, bevor du die Ausgabe weitergibst.

Notizen speichern geht nur unter macOS und Linux. Auf nicht unterstützten Plattformen wird das Schreiben abgelehnt. Für Windows ist es nicht umgesetzt. Eine vorbereitete Datei ist vollständig auf die Festplatte geschrieben, bevor sie an ihren Platz kommt. Create legt sie dort ab, ohne einen vorhandenen Namen zu ersetzen. Append ersetzt das Ziel durch die vollständige neue Datei und behält ihre Zugriffsrechte. Inode-Identität, Besitzer, erweiterte Attribute und ACLs bleiben bei diesem Ersetzen nicht erhalten. Nimm append nicht, wenn diese Metadaten bestehen bleiben müssen. Eine nicht blockierende Verzeichnissperre ordnet diese Schreibvorgänge der CLI nacheinander, und ursprünglicher Inhalt und Umfang werden direkt vor dem Ablegen noch einmal geprüft. Halte andere Editoren und Synchronisierungstools an, während du bestätigst. Sie können weiter in die Datei schreiben, und dabei können Änderungen verloren gehen. Das hier ist keine Dateisystem-Transaktion, die vor beliebigen anderen Programmen schützt. Lies nach einem unterbrochenen oder fehlgeschlagenen Schreibvorgang das Ziel, bevor du es noch einmal versuchst.

Exit-Code 0 bedeutet, dass die Vorschau, das Schreiben oder ein Vorgang ohne Wirkung abgeschlossen ist. Exit-Code 1 steht für nicht verfügbare Dateien, Schreibfehler und veraltete Vorschauen. Exit-Code 2 steht für ungültige Argumente, fehlende Bestätigung oder unsichere Pfade. Die Behebung bleibt immer innerhalb des ausgewählten Umfangs.
