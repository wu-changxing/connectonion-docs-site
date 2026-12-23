---
title: "Jira-CLI, nur lesend: Vorgänge, Kommentare (co jira) | ConnectOnion"
description: "Eine rein lesende CLI für Jira Cloud. Projekte auflisten, Vorgänge mit Kommentaren lesen und sehen, was sich seit einem Datum geändert hat. In der Vorabversion 1.9.9."
heading: "Jira-CLI (`co jira`)"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

Lies mit `co jira` die Vorgänge in Jira Cloud, an denen du beteiligt bist, ein ganzes Projekt oder einen einzelnen Vorgang mit seinen Kommentaren. Jeder Befehl ist rein lesend und schreibt weder Kopien der Quelle noch lokale Zwischenstände.

## Ein Testkonto verbinden

Nimm ein Konto, das dein gewähltes Jira-Cloud-Projekt lesen darf. Fang mit `co jira verify --help` an. Setz die Adresse der Site und deine E-Mail-Adresse und gib dann das Token in Bash/Git Bash mit verdeckter Eingabe ein (füg den Wert selbst nie in einen Befehl, einen Screenshot, einen Chat oder eine Quelldatei ein):

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

Nimm die E-Mail-Adresse, die zu deinem Atlassian-Token gehört, und ein unterstütztes Token mit Lesezugriff. Geprüft wird dieses Konto, nicht der Zugriff auf jedes Projekt. Nutzt du eine andere ausgewählte Konfiguration, gib `co --env-file PATH` bei jedem Befehl mit an. Ein Anmeldefehler nennt den sicheren Schritt, mit dem es weitergeht.

## Lesen, was sich geändert hat

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

Ohne `--project` liest `changes` die Vorgänge, an denen du beteiligt bist (als Bearbeiter, Autor oder Beobachter), in jedem Projekt, das dein Token lesen kann. So liest auch `co asana changes` die Aufgaben, die dir zugewiesen sind. Mit `--project` liest der Befehl stattdessen jeden Vorgang in diesem Projekt. Wiederhol `--issues`, um ihn auf genannte Vorgänge einzugrenzen. Ein neuer Kommentar ändert einen Vorgang, der dann ebenfalls aufgelistet wird. `show` liest einen Vorgang mit allen Kommentaren. Mit dem optionalen `--project` wird ein Schlüssel aus einem anderen Projekt schon vor dem Lesen abgelehnt. Erfolg wird erst gemeldet, wenn alle Seiten mit Suchergebnissen und Kommentaren abgerufen sind. Gelöschte oder nicht zugängliche Einträge gelten nicht als Beleg für ein erfolgreiches, leeres Lesen.

## JSON und Live-Belege

Ohne `--json` geben beide Befehle Zeilen für Menschen aus. `changes --json` liefert `{since, until, scope, items}`. Jeder Eintrag hat `id`, `version`, `time`, `title`, `project`, `status` und `link`. Gib `until` beim nächsten Mal als `--since` an. Weil die Grenzen eingeschlossen sind, kann ein Eintrag doppelt vorkommen. Entferne Duplikate deshalb nach id/version. Den Cursor verwaltet der Aufrufer, der Befehl schreibt keinen.

`show --json` liefert `id`, `title`, `text`, `author`, `author_id`, `time`, `link`, `source`, `version`, `project`, `status`, `resolved_at`, `assignee`, `assignee_id`, `assigned_to_you`, `due` und `comments`. `text` ist die aus ADF gerenderte Beschreibung, danach jeder Kommentar mit Autor und Zeit, der älteste zuerst. Hinter deinen eigenen steht `(you)`. Jeder Kommentar enthält `author_id` und `you`, denn zwei Personen können gleich heißen. Anhänge und der Änderungsverlauf werden nicht gelesen. `version` folgt der Aktualisierungszeit von Jira selbst, die sich mit jeder Bearbeitung und jedem Kommentar verschiebt. `changes` und `show` stimmen darin also überein. Eine gespeicherte Kopie ist sie nicht.

Zitiere `jira:ALPHA-1` und lies den Vorgang mit `co jira show ALPHA-1 --json`. Der Inhalt kann sich seit dem Zitat geändert haben. Fehlt ein Vorgang oder ist er nicht zugänglich, wird ein Fehler gemeldet. Ein früherer Stand wird nicht ersatzweise geliefert. Die Auswahl und Freigabe von Quellen liegt bei REM. Ein funktionierendes Jira-Token bedeutet nicht, dass du dem Lesen zugestimmt hast.

Mit `--json` stehen auf stdout nur Daten. Fehler und Hinweise zum nächsten Schritt gehen nach stderr. Erfolgreiches Lesen endet mit Exit-Code 0, auch bei einer leeren Änderungsliste. Fehler der Quelle enden mit Exit-Code 1, ohne eine Teilliste als Erfolg auszugeben. Verwendungsfehler der CLI enden mit Exit-Code 2. Führ den ausgegebenen Befehl zur Behebung aus, bevor du es noch einmal versuchst.

## Grenzen und Prüfung

Anlegen, Ändern, Löschen, Synchronisieren, Exportieren oder ein lokaler Speicher für Momentaufnahmen sind nicht enthalten. `co jira <command> --help` zeigt Beispiele und den nächsten Befehl. Prüf einen unkritischen Testvorgang, ein leeres Zeitfenster für Änderungen, die Ablehnung projektfremder Schlüssel und das Parsen des JSON, bevor du die Quelle in einem automatischen Ablauf nutzt. Dass die Quell-CLI geprüft ist, belegt allein noch nicht, dass die allgemeine Nachtstufe von REM oder der Reader sie annimmt.
