---
title: "Eigene E-Mail-Adresse für deinen KI-Agenten | ConnectOnion"
description: "co init gibt einem KI-Agenten ein eigenes Postfach unter 0x…@mail.openonion.ai, ohne DNS-Einträge und ohne E-Mail-Anbieter. Senden mit co email send, lesen mit co email inbox, auf Wunsch mit lesbarem Namen."
heading: "So gibst du einem KI-Agenten eine eigene E-Mail-Adresse"
lead: "co init gibt einem KI-Agenten ein eigenes Postfach unter 0x…@mail.openonion.ai, ohne DNS-Einträge und ohne E-Mail-Anbieter. Senden mit co email send, lesen mit co email inbox, auf Wunsch mit lesbarem Namen."
source: "4411b8e87c36"
anchors: ["create-the-agent39s-identity","find-its-address","send-an-email","read-what-arrives","claim-a-readable-name-optional","faq","do-i-need-to-set-up-dns-or-an-email-provider","can-people-reply-to-the-agent","can-another-account-use-the-same-address","how-is-this-different-from-connecting-gmail","related"]
---

Führ `co init` aus. Der Agent bekommt ein Schlüsselpaar, eine 0x-Adresse und ein Postfach unter `0x…@mail.openonion.ai`. OpenOnion hostet das Postfach, du brauchst also weder ein Konto bei einem E-Mail-Anbieter noch DNS-Einträge. Der Agent sendet mit `co email send` und liest mit `co email inbox`. Wenn du eine lesbare Adresse möchtest, sichert dir `co email name <name> --buy` die Adresse `name@openonion.ai` und bezahlt sie aus deinem Guthaben.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Die Identität des Agenten anlegen

`co init` erzeugt das Schlüsselpaar und meldet dich an. Damit ist das Postfach aktiv.

```bash
pip install connectonion
co init
```

## 2. Seine Adresse finden

`co status` zeigt die Adresse des Agenten, seine E-Mail-Adresse und das Guthaben.

```bash
co status
# │ Email: 0xcbef…@mail.openonion.ai
```

## 3. Eine E-Mail senden

Empfänger, Betreff, Text.

```bash
co email send alice@example.com "Hello" "Sent by my agent."
```

## 4. Eingegangene Mails lesen

Beim Lesen wird eine Nachricht nicht als gelesen markiert, außer du gibst `--mark-read` an.

```bash
co email inbox --unread
co email read 42
```

## 5. Einen lesbaren Namen sichern (optional)

Prüf, ob ein Name frei ist und was er kostet, und sichere ihn dir dann. Der Betrag wird von deinem OpenOnion-Guthaben abgebucht.

```bash
co email name support
co email name support --buy
```

## Häufige Fragen

### Muss ich DNS oder einen E-Mail-Anbieter einrichten?

Nein. Das Postfach wird von OpenOnion gehostet. Du brauchst keine SPF-, DKIM- oder MX-Einträge und kein Konto bei SendGrid oder Resend.

### Können Leute dem Agenten antworten?

Ja. Antworten landen im Posteingang des Agenten. `co email inbox` listet sie auf, und `co email read` zeigt den Text.

### Kann ein anderes Konto dieselbe Adresse nutzen?

Ja. Mit `co email share` darf ein anderes Konto unter einer deiner Adressen senden, lesen oder beides, ohne dass die Adresse umzieht. `co email unshare` nimmt das zurück.

### Was ist der Unterschied zur Verbindung mit Gmail?

Das hier ist die eigene Adresse des Agenten. Wenn du Gmail mit `co auth google` verbindest, arbeitet der Agent stattdessen in deinem Postfach.

## Verwandte Seiten

- [Referenz zu co email](/cli/email)
- [Einem KI-Agenten Gmail und Outlook geben](/guides/ai-agent-gmail)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
