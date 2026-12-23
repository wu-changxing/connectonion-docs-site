---
title: "Persönliches KI-Notizbuch aus Mails und Coding-Sitzungen | ConnectOnion"
description: "Mach mit REM aus freigegebenen E-Mails und Coding-Sitzungen lokale Notizen. Sieh dir ein Beispielprojekt an, verfolge eine Entscheidung bis zur Quelle und richte dein erstes Notizbuch ein."
heading: "Bau dein persönliches Notizbuch."
source: "6bdd2ff8b609"
anchors: ["experience-title","truth-title","start","sources-and-storage","stable-channel"]
---

co rem macht aus deinen Mails und Coding-Sitzungen lokale Notizen zu Personen, Projekten und Entscheidungen, jede bis zu ihrer Quelle nachvollziehbar. Dafür nutzt es allein dein Codex-Kontingent. Open Source und kostenlos.

[Beispiel-Notizbuch ansehen](/rem/demo) [Loslegen](#start)

Der Morgen-Reader Lokale Momentaufnahme · erfundenes Notizbuch

![Der Reader von co rem mit dem Morgenüberblick, einer älteren Erinnerung zum Abrufen und offenen Themen](/rem/reader-desktop.png)![Der Morgen-Reader von co rem in Telefonbreite mit dem heutigen Kontext und offenen Themen](/rem/reader-phone.png)

Eine Ansicht des Readers aus der stabilen Version 1.9.0. Namen und Quellen im Bild sind für die Durchsicht erfunden.

[Beispiel-Reader in voller Größe öffnen →](/rem/demo)

Der Kreislauf

## Dein Gedächtnis sollte mit dir mitkommen.

co rem ist für den Moment gemacht, in dem du zur Arbeit zurückkehrst und Kontext wieder nützlich ist.

1. 01 / In der Nacht
   ### Den Faden behalten.
   Ein geplanter Durchlauf liest die Quellen, die du freigegeben hast, und aktualisiert die lokalen Seiten zu Personen und Projekten.
2. 02 / Am Morgen
   ### Sehen, was geblieben ist.
   Der Reader trennt belegte Änderungen an Fakten von umgeschriebenen Seiten. Dann zeigt er, was deine Antwort braucht und was weiterhin zusammenhängt.
3. 03 / Wenn es darauf ankommt
   ### Versuch, dich zu erinnern.
   Eine ältere Seite wird zur Frage. Halt kurz inne, bevor du die Antwort aufdeckst, die co rem schon geschrieben hat.

Worauf du dich verlassen kannst

## Eine Erinnerung muss zeigen, worauf sie beruht.

Eine Morgenkarte verlinkt zurück auf ihre Seite und ihre Quellen. Der Reader kennzeichnet direkte Links, belegte Erwähnungen und Backlinks unterschiedlich. Die Erwähnung eines Namens hilft beim Navigieren. Sie ist keine bestätigte Beziehung.

Bevor eine Seite gespeichert wird, muss jedes Zitat darauf Wort für Wort mit der angegebenen Quelle übereinstimmen, und ein zweites Modell prüft die belegten Aussagen. Was durchfällt, geht zweimal zurück an den Verfasser. Danach werden nur die widerlegten Sätze entfernt. Eine Telefonnummer oder E-Mail-Adresse bleibt nur stehen, wenn die Mail zeigt, dass sie der Person selbst gehört. Sonst steht dort Unknown.

Abgeschlossene nächtliche Durchläufe können belegte Felder unter Facts und Contact vor und nach dem Lauf vergleichen. Andere Änderungen am Text bleiben auf Seitenebene, und ältere Laufprotokolle enthalten keinen Feldvergleich. Eine umgeschriebene Seite allein ist kein neuer Fakt, und wer eine ältere Antwort aufdeckt, misst damit nicht, was im Gedächtnis geblieben ist. Diese Grenzen werden im [Produkt-Audit](https://github.com/openonion/connectonion/blob/main/docs/design-evidence/rem-product-audit-2026-10-01.md) festgehalten.

Fang mit deinem eigenen Notizbuch an

## Probier co rem auf deinem Rechner aus.

Der Reader ist eine lokale Momentaufnahme. Normale Installationen bekommen jetzt die stabile Version 1.9.8.

`co rem init` untersucht freigegebene Quellen mit deinem konfigurierten Modell. Geschriebene Projektseiten beginnen mit belegten Erkenntnissen und verlinken auf ihre Nachweise. Die [CLI-Anleitung](/cli/rem) erklärt, wie du Quellen steuerst, den Fortschritt, die nächtlichen Limits und `co rem status`.

Terminal 1.9.8

```
python -m pip install --upgrade connectonion
co rem init
co rem open
```

Verbinde zuerst ein Postfach mit `co auth google` oder `co auth microsoft`. Unter macOS zeigt `co rem start` die Quellen und fragt, bevor es etwas einplant. Unter Linux und Windows führst du `co rem sync` von Hand aus, wenn du eine Aktualisierung willst. Geplante Läufe im Hintergrund gibt es nur unter macOS.

**Quellen, Speicherung und Grenzen dieses Releases**

## Quellen und Speicherung

co rem kann verbundene Gmail- und Outlook-Mails sowie lokale Codex- und Claude-Code-Sitzungen nutzen. WhatsApp-Chats sind optional und werden einzeln ausgewählt. Das Notizbuch liegt auf deinem Rechner unter `~/.co/rem`. Seine lesbaren Seiten sind Markdown, und das Rohmaterial der Quellen bleibt im privaten Datenbereich des Notizbuchs. Seiten verlinken auf Quelleneinträge, damit du nachsehen kannst, warum co rem eine Aussage geschrieben hat. Die CLI-Referenz beschreibt [die genauen Einstellungen für Quellen, Prüfung und Budget](/cli/rem).

## Stabiler Kanal

Der Standardkanal `pip install connectonion` ist die stabile Version 1.9.2 und enthält `co rem`. Was getestet wurde und welche Grenzen bleiben, steht unter [Release-Kanäle](/releases) und in den [Hinweisen zu 1.9.1](/releases/1.9.1).

[REM installieren](https://rem.openonion.ai/) [CLI-Referenz lesen](/cli/rem) [Release-Kanäle vergleichen](/releases)
