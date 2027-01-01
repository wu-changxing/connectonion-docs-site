---
title: "co proxy: einem Agenten deine Internetverbindung leihen | ConnectOnion"
description: "Teile die Internetverbindung dieses Computers mit einem Agenten, den du berechtigst, damit er über dein Netz surft."
heading: "co proxy"
source: "06b8fb7cd0c6"
anchors: ["how-it-connects","what-gets-shared-and-what-does-not","dns-and-the-two-decisions","options","security","verified"]
---

Leih die Internetverbindung dieses Computers einem Agenten, den du berechtigst.

Wenn der entfernte Agent nur Suchergebnisse oder eine Seite als Markdown braucht, nutze die [Websuche-CLI für KI-Agenten](/cli/search) statt einer ganzen Browser-Sitzung.

Ein Browser auf einem Server geht mit der Adresse eines Rechenzentrums ins Internet. Teilst du deine Verbindung, kommt sein Datenverkehr stattdessen von *hier*:

```text
browser on the host  ──▶  your computer  ──▶  the internet (your address)
```

```bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
```

Starte dann die entfernte Sitzung darüber:

```bash
co remote-browser 0xHOST start --proxy shared
```

`--proxy direct` (der Standard) lässt den Host bei seiner eigenen Verbindung.

Jede Adresse oben kannst du weglassen, sobald `co remote-browser config 0xHOST` sich eine gemerkt hat. `co proxy share`, `stop` und `diagnose` nehmen dann diese.

## So kommt die Verbindung zustande

Dein Computer wählt den Host an. Hier lauscht nichts, es funktioniert also auch hinter einem Heimrouter oder einem Hotel-NAT, ohne Portweiterleitung oder Tunnel. `co proxy share` öffnet denselben direkten, signierten WebSocket wie `co remote-browser`, meldet sich mit einer Berechtigung an, die du signierst (mit dem Namen des Hosts und einem Ablaufdatum), und bearbeitet dann über diesen Socket die Anfragen des Hosts: löse diesen Namen auf, verbinde dich mit dieser Adresse, hier sind die Bytes.

```text
your computer ──dials──▶ host        PROXY_ATTACH  (signed grant)
your computer ◀──────── host         PROXY_STREAM  resolve / connect / data
```

Der Befehl läuft, solange die Freigabe besteht. Bricht der Socket ab, verbindet er sich mit wachsenden Pausen neu (1 s, 2 s, ... bis zu 60 s) und meldet sich mit einer Berechtigung an, die dasselbe Ablaufdatum trägt. `co proxy status` zeigt währenddessen `attached` oder `reconnecting`. Die Freigabe endet, wenn du sie stoppst, wenn `--ttl` abläuft (Standard 24 h) oder wenn der Prozess endet.

Angenommen wird nur eine direkte Verbindung. Das Relay überträgt Steuerdaten, keine Seiteninhalte. Ist der Host nur über das Relay erreichbar, meldet die Freigabe das und versucht es weiter.

## Was geteilt wird und was nicht

**Geteilt:** ein ausgehender Weg ins öffentliche Web, zu Zielen, die die Richtlinie ohnehin erlaubt.

**Nicht geteilt:** das Netz hinter deiner Verbindung. Für die Freigabe gilt dieselbe Zielrichtlinie wie für das Ausgangs-Gateway des Hosts. Ein entfernter Agent erreicht also weder deinen Router noch dein NAS, einen Dienst auf deinem Laptop oder sonst etwas in deinem LAN. Solche Anfragen kommen als `403 DESTINATION_ADDRESS_DENIED` zurück. Eine Verbindung zu leihen heißt nicht, ein Netz zu leihen, und dieselbe Prüfung, die einen entfernten Aufrufer vom privaten Netz des Hosts fernhält, hält ihn auch von deinem fern.

Nichts liest dein Browserprofil, deine Cookies, Dateien oder Zugangsdaten. Der Tunnel überträgt Bytes, die der entfernte Browser ohnehin senden wollte, und bei HTTPS bleibt die TLS-Sitzung durchgehend. Die Freigabe verbindet einen Socket und kopiert Bytes. Sie installiert kein Zertifikat und sieht keine Seiteninhalte.

## DNS und die beiden Entscheidungen

Im Modus `shared` löst der entfernte Server die Ziele des Browsers nicht selbst auf. Sein privates Gateway bittet den Laptop Proxy, den Hostnamen aufzulösen. Der Laptop stuft zuerst alle Antworten ein. Das entfernte Gateway stuft dieselben Antworten unabhängig davon ein und wählt eine numerische Adresse. Dann stuft der Laptop diese numerische Adresse noch einmal ein, bevor er den öffentlichen Socket öffnet.

```text
WTF Browser: example.com
        ↓ no server DNS
Laptop DNS: 93.184.216.34
        ↓ complete answer set is accepted by both machines
CONNECT 93.184.216.34:443      ← final Laptop dial
```

So bekommt der entfernte WTF Browser das DNS und die Grenze der öffentlichen IP des Laptops, ohne dass die Entscheidung eines der beiden Computer allein genügt. DNS-Abfragen von Chromium für Ziele, QUIC und WebRTC-UDP am Proxy vorbei sind abgeschaltet, und der Browser weicht nicht auf eine Verbindung ohne Proxy aus.

## Optionen

| Option | Was sie macht |
| --- | --- |
| `--json` | das vollständige, stabile Envelope für Skripte und Agenten |
| `--ttl SEC` | beendet die Freigabe automatisch nach dieser Zeit (Standard: 24 h) |

`co proxy stop` sendet eine authentifizierte Stoppanfrage an die laufende Freigabe, wartet, bis sie sich getrennt hat und beendet ist, und meldet erst dann Erfolg. Veraltete Zustandsdaten zu löschen gilt nicht als Beenden einer Freigabe.

`co proxy diagnose` unterscheidet zwischen „nie geteilt“, „der Freigabeprozess ist weg“ und „der Prozess läuft, ist aber gerade nicht verbunden“, jeweils mit dem einen Befehl, der das Problem behebt.

## Sicherheit

- **Du signierst die Berechtigung.** Die Anmeldung trägt eine Berechtigung, signiert mit der Identität dieses Computers, die den Host als Inhaber nennt und ein Ablaufdatum hat. Der Host lehnt eine Berechtigung ab, die für einen anderen Host gilt, abgelaufen ist oder von jemand anderem signiert wurde als der Identität am Socket. Eine kopierte Berechtigung nützt also niemandem.
- **Nur deine eigenen Sitzungen nutzen sie.** Der Host ordnet verbundene Freigaben deiner Adresse zu. `co remote-browser start --proxy shared` mit deiner Identität nutzt deine Freigabe, die Sitzung einer anderen Person kann das nicht.
- **In eine Richtung signiert, in beide per TLS.** Deine Frames an den Host sind mit Ed25519 signiert wie jeder andere Befehl. Die Frames des Hosts an dich sind nicht signiert: Sie kommen in der TLS-Sitzung an, die du zu einem Endpunkt geöffnet hast, dessen Identität du schon geprüft hast, und niemand sonst kann in diesen Socket etwas einschleusen.
- **Begrenzt.** Die Zahl der Streams pro Freigabe und der Bytes pro Frame ist gedeckelt. `max_bytes` und `expires_at` einer Berechtigung setzt der Host durch, und die Freigabe endet von selbst bei `--ttl`.
- **Richtlinie auf beiden Seiten.** Jedes Ziel wird auf dem Host eingestuft und noch einmal auf deinem Computer. Dein LAN bleibt deins.

## Geprüft

Ein Browser auf einem Server von Google Cloud, gestartet mit der privaten Ausgangsrichtlinie und ohne direkten Ausweg, geht über einen Laptop in Sydney ins Internet:

```text
the server's own address        34.21.243.229
what the site saw               129.94.43.159   (the laptop's)
```

Ohne die Freigabe meldet dieselbe Anfrage die Adresse des Servers. Genau deshalb gibt es diesen Befehl.
