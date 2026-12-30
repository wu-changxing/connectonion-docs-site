---
title: "SMS-CLI: SMS vom Android-Handy lesen (co sms) | ConnectOnion"
description: "Kopple ein Android-Handy und lies seine SMS auf der Kommandozeile. Entschlüsselt wird auf deinem Computer, für dich oder einen KI-Agenten."
heading: "SMS-CLI (`co sms`)"
source: "ae4b0b1cff7f"
---

`co sms` koppelt OpenOnion Messages, liest lokal entschlüsselte SMS und verwaltet widerrufbare Zugangsdaten für Telefone.

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair` signiert eine kurzlebige Challenge mit der Ed25519-Identität des aktuellen Projekts. Scanne den QR-Code mit dem Android-Handy, vergleich die sechs Ziffern auf beiden Bildschirmen und bestätige dann. Das Telefon bekommt Zugangsdaten, die nur zum Hochladen taugen. Der private Schlüssel des Agenten und die Wiederherstellungswörter verlassen das Projekt nie.

`--json` schließt beim Koppeln `--no-wait` ein, denn ob der Geräteschlüssel stimmt, muss ein Mensch entscheiden, und ein Skript kann das nicht sicher tun. Nimm die Python-APIs zum Koppeln nur, wenn der Aufrufer einen gleichwertigen authentifizierten Kanal für die Freigabe hat.

Die Ausgabe des Posteingangs wird im laufenden Prozess entschlüsselt. SMS-Texte und Absenderfelder bleiben nicht vertrauenswürdige Eingaben, selbst wenn ihr Chiffretext echt war. Der JSON-Modus behält `trusted: false` bei. Der Terminalmodus entfernt Steuerzeichen, bevor er den Inhalt einer Nachricht anzeigt.

Unter [Tools für den SMS-Posteingang](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md) findest du die Python-APIs, die Grenzen der Ende-zu-Ende-Verschlüsselung, das Bestätigen und Löschen und die Einschränkungen bei der Sicherheit.
