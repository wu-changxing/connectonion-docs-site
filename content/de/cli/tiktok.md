---
title: "TikTok-CLI: Postplan vor dem Upload prüfen (co tiktok) | ConnectOnion"
description: "Eine experimentelle TikTok-CLI. Sie prüft Videodatei, Beschreibung und Anmeldung und gibt einen Postplan aus. Hochladen oder auf TikTok veröffentlichen kann sie noch nicht."
heading: "TikTok-CLI (`co tiktok`)"
source: "fae219697e62"
anchors: ["status","see-also"]
---

> **Experimentell.** Nichts wird hochgeladen oder gepostet: `--confirm` prüft den Plan und lehnt dann ab.

Bereite lokal einen Postplan für TikTok vor und sieh dir die aktuelle Browserseite an. Diese Ausbaustufe lädt keine Datei hoch, legt keinen TikTok-Entwurf an und veröffentlicht keinen Beitrag.

```bash
co tiktok post clip.mp4 --caption "Demo #example" --account @creator --dry-run --json
co tiktok inspect --tab creator-tiktok --json
co tiktok --help
```

`post` prüft eine normale, nicht leere lokale Datei mit Video-Endung, berechnet einen Hash ihrer Bytes und nimmt die genaue Beschreibung und den vorgesehenen @handle in einen Plan auf, den du durchsehen kannst. Standardmäßig zeigt der Befehl nur eine Vorschau, `--dry-run` macht das ausdrücklich. Die lokale Grenze für die Beschreibung liegt derzeit bei 2.200 Zeichen. Das ist eine vorsichtige Grenze für die Vorschau, keine Aussage über jede Version der TikTok-Oberfläche. Die Sichtbarkeit muss später im geprüften Upload-Formular gewählt werden. Der @handle ist nur deine Angabe, kein Nachweis einer Anmeldung.

`--confirm <plan.confirmation>` prüft den SHA-256-Hash und gibt dann `submit_unavailable` mit Exit-Code 1 zurück. Es lädt nie etwas hoch und klickt nie. Der Schalter macht die Grenze in Tests nachvollziehbar, ein funktionierender Weg zum Veröffentlichen ist er nicht. Die normale Ausgabe und `--json` nennen das Ergebnis ausdrücklich einen lokalen Plan.

Der nächste Befehl der Vorschau, `co browser tab ls`, listet verfügbare Tabs auf. Willst du den Browser untersuchen, reservier dir zuerst mit dem Skill `co-browser` einen eigenen Tab und öffne `https://www.tiktok.com/tiktokstudio/upload`. Setz bei jedem Befehl `CO_WHO`. Die CLI nimmt einen Screenshot des sichtbaren Bereichs und den Kontext auf, bevor sie etwas liest. Ihr Skript aus dem Skill prüft die Überschrift der Anmeldeseite anhand von genauem Text und Hash. Eine Anmeldeseite ergibt `ok: false, reason: login_required`, auch wenn die Prüfung der Überschrift selbst gelingt. Jede andere Oberfläche ergibt derzeit `unverified_surface`. Ein sichtbares Dateifeld gilt nicht als Bereitschaft.

Die echte Seite leitete am 2026-09-05 zur Anmeldung weiter. Eine künftige Umsetzung braucht ein von Hand angemeldetes Testkonto mit Einwilligung, den gespeicherten Kontext des Upload-Formulars, eine geprüfte Kontoidentität, semantische Selektoren für Dateifeld und Beschreibung, die Auswahl der Sichtbarkeit, einen Nachweis für den abgeschlossenen Upload und eine letzte, einmalige Freigabe zum Veröffentlichen. Zugangsdaten sollen weder ausgelesen noch automatisiert werden. Eine Anmeldung allein berechtigt nie zum Hochladen. Schon eine Datei anzuhängen ist eine Aktion nach außen, die einen genehmigten Umfang braucht.

Der [Skill co-tiktok](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-tiktok/SKILL.md) nennt die genauen Skripte und den Ablauf für Nachweise. Behalte rohe Screenshots und DOM-Mitschnitte lokal und veröffentliche nur bereinigte Testnachweise. Der Browser-Kern hat kein eigenes Verhalten für TikTok bekommen.

Der Browser-Ansatz folgt [#262](https://github.com/openonion/connectonion/issues/262). Die Prüfung durch TikTok und die Client-Beschränkungen der offiziellen Content Posting API müssen noch gesondert bewertet werden. Diese CLI ruft diese API nicht auf. Ebenso wenig umgesetzt sind die in [#1426](https://github.com/openonion/connectonion/issues/1426) vorgeschlagenen Profil- und Videoabfragen über die Display API mit genehmigter App, die plattformweite Suche, Kommentare, private Nachrichten, Entwürfe oder Statistiken.

Exit-Code 0 bedeutet eine lokale Vorschau, 1 ungültige Eingabe, nicht unterstütztes Absenden, eine Anmeldeseite, eine unbekannte Seite oder einen Browserfehler, 2 falsche Verwendung der CLI. Jede Ausgabe im Betrieb enthält genau einen wörtlichen nächsten Befehl, auch in einer Pipe. Bei falscher Verwendung stehen Ursache und Hinweis zur Lösung auf stderr, wie bei jedem anderen `co`-Befehl.

## Stand

In dieser Vorabversion enthalten: `post` (lokaler Plan, die Bestätigung verweigert das Absenden) und `inspect` (nur Nachweis der Anmeldung). Nicht umgesetzt: Hochladen, Entwurf, Veröffentlichen, die Content Posting API und jeder Live-Abnahmetest mit einem echten TikTok-Konto.

## Siehe auch

- [Claude Code × TikTok](/guides/claude-code-tiktok)
