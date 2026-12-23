---
title: "Google-Integration: Gmail, Drive und Kalender | ConnectOnion"
description: "Sende E-Mails über Gmail und lies Kalendertermine mit deinen KI-Agenten. In 30 Sekunden eingerichtet. So nutzt du die Google-Integration in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Ein lokaler Google-Login"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail, Drive, Calendar und YouTube teilen sich einen Zustimmungsablauf und einen lokal gespeicherten Login.

Verfügbar ab ConnectOnion 1.8.3. Aktualisiere einmal und nutze dann deinen lokalen Google-Login immer wieder.

## Verbinden und ein Tool wählen

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | Standard-Scopes |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

Für die Identität werden außerdem userinfo.email und userinfo.profile angefragt. Das sind weitreichende Berechtigungen für die unterstützten Dienste, aber nicht für jede Google-API. Gespeichert werden die tatsächlich erteilten Scopes. Abgelehnte Berechtigungen gelten nie als erteilt.

```bash
co auth google --scopes youtube.readonly
```

## Zugangsdaten bleiben auf diesem Computer

Die CLI erzeugt einen kurzlebigen Schlüssel und einen Loopback-Callback. Der Broker tauscht den Google-Code ein, versiegelt das Paket mit den Zugangsdaten für diesen Schlüssel und schickt es direkt an die CLI. Google-Zugangsdaten oder Scopes werden dabei in keine Datenbank geschrieben.

Access Token, Refresh Token, Ablaufzeit, Scopes und die E-Mail-Adresse des Kontos werden in ~/.co/keys.env oder AGENT_CONFIG_PATH/keys.env gespeichert, lesbar und schreibbar nur für den Besitzer. Eine vorhandene .env im Projekt wird ebenfalls aktualisiert. Wenn du abbrichst, bleibt der bisherige Login erhalten.

Beim Erneuern geht der lokale Refresh Token über TLS an den zustandslosen Broker. Das Google-Anwendungsgeheimnis bleibt auf dem Server. Nutzer-Token liegen dort nur kurz während des Austauschs, nicht als dauerhafte Zugangsdaten. Anfragen zu Inhalten gehen direkt vom Computer an Google.

## Vor dem Schreiben prüfen

Kalenderänderungen zeigen lokal nur eine Vorschau, bis du --yes angibst. YouTube-Uploads und Änderungen an Metadaten brauchen mit --confirm genau den Digest der Vorschau. Beim Senden von Gmail-Entwürfen wird nach einer Bestätigung gefragt. Direktes Senden und Antworten in Gmail sowie Schreibvorgänge in Drive werden sofort ausgeführt. Ruf sie also nur für eine freigegebene Aktion auf.

Calendar nutzt den Hauptkalender. Freie Zeiten decken 09:00–17:00 UTC ab und berücksichtigen andere Teilnehmer nicht. YouTube liest Metadaten, keine Videodaten. Die Zustimmung belegt weder, dass ein Upload freigegeben ist, noch dass Verarbeitung oder Kontingent gesichert sind. TikTok ist nicht enthalten.

## Aktualisieren und wiederherstellen

Der Broker braucht die passende CLI mit lokalen Token. Ältere Clients, die pollen oder ohne Body erneuern, müssen aktualisiert werden. Vorhandene Datenbankzeilen bleiben unangetastet und werden weder migriert noch zurückgesetzt. Vorhandene lokale Refresh Token bleiben nutzbar.

```bash
co status
co auth google
```

Browser und CLI müssen auf demselben Computer laufen. Auf die Zustimmung wird bis zu fünf Minuten gewartet. Gib Token-Dateien niemals aus. Zum Widerrufen nutzt du die Berechtigungen in deinem Google-Konto und entfernst die lokalen Einträge GOOGLE_*. Ein Dashboard kann Zugangsdaten nicht von diesem Computer löschen.
