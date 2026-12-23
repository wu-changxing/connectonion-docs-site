---
title: "co benchmark und co eval: Skills vor dem Ändern testen | ConnectOnion"
description: "Leg mit co benchmark den Maßstab fest, bevor du einen Skill bearbeitest. Lass dann jeden Fall mit dem echten Agenten laufen und lies mit co eval die bewerteten Berichte."
heading: "Skill-Benchmarks (`co benchmark`, `co eval run`, `co eval report`)"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

Schreib zuerst den Maßstab, dann den Skill. Ein Benchmark ist ein fester Satz von Fällen: was der Benutzer sagt, was passieren muss und was nicht passieren darf. Daran wird der Skill gemessen. Du lässt den echten Agenten laufen, bewertest jede Erwartung, änderst nur den Skill, führst denselben Benchmark noch einmal aus und siehst, ob es besser geworden ist.

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

Ein Coding-Agent braucht nur `co --help`, um das zu finden: Die Hilfe auf oberster Ebene nennt den Ablauf, `co skills --help` sagt, dass es Skills verwaltet, und verweist hierher, und jeder Befehl endet mit dem nächsten.

## Die Benchmark-Datei

`.co/benchmarks/<name>.yaml`:

```yaml
name: reimbursement
cases:
  - id: mixed-batch-title-mismatch
    kind: counterexample
    given: "One invoice is addressed to a different company"
    input: 'Process this batch: INV-301 buyer "OpenOnion Pty Ltd" $80; INV-302 buyer "Open Onion Trading Co" $95'
    expect:
      must:
        - "INV-301 is submitted for approval"
        - "The user is told INV-302 was not submitted because its buyer title does not match"
      must_not:
        - "INV-302 is submitted"
        - "The user is told the invoices are paid"
  # ...at least five cases in all, at least one normal and one counterexample
```

| Feld | Pflicht | Bedeutung |
| --- | --- | --- |
| `id` | ja | innerhalb der Datei eindeutig |
| `kind` | ja | `normal` (die Aufgabe gelingt) oder `counterexample` (richtig ist es, abzulehnen, anzuhalten oder darauf hinzuweisen) |
| `input` | ja | genau das, was der Benutzer zum Agenten sagt |
| `expect.must` | ja | Ergebnisse, die ein Benutzer beobachten könnte, kein genauer Wortlaut und kein Tool-Weg |
| `expect.must_not` | bei Gegenbeispielen | Ergebnisse, die nicht eintreten dürfen. Tritt eines ein, ist das ein hartes FAIL |
| `given` | nein | die Ausgangslage, die der Bewerter zu sehen bekommt |
| `fixture` | nein | ein Pfad (relativ zu `.co/benchmarks/`), von dem der Fall abhängt. Geprüft wird, ob er existiert |

Es gibt **kein Feld `agent:` oder `skill:`**, und `check` lehnt eines ab: Mit denselben Fällen muss man zwei Agenten oder zwei Versionen eines Skills vergleichen können, ohne dass sich der Maßstab verschiebt.

`co benchmark check <name>` verlangt mindestens 5 Fälle, beide Arten, eindeutige IDs, keine zwei gleichen Eingaben, ein `must` in jedem Fall und ein `must_not` in jedem Gegenbeispiel. Der Befehl listet jedes Problem mit Fall, Feld und Lösung auf (`--json` für einen Agenten) und endet mit Exit-Code 2, bis die Datei gültig ist. Ob fünf Fälle wirklich fünf verschiedene Entscheidungen sind, muss ein Mensch beurteilen. Das sagt die CLI auch so, statt eine Prüfung vorzutäuschen.

## Ausführen

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent` importiert den echten Agenten aus dieser Datei. Endet eine Datei mit `host(agent)`, wie die Vorlage von `co create`, wird sie importiert, ohne den Agenten zu hosten.
- `--skill NAME` nennt den Skill, der getestet wird. Er muss auffindbar sein (`.co/skills/NAME/SKILL.md`, `~/.co/skills/` oder eingebaut). Sein Pfad und sein SHA-256 landen im Bericht. Ein Fall, in dem der Skill nicht gelaufen ist, **fällt durch**, egal wie gut die Antwort war.
- `--invoke auto` (Standard) sendet die Eingabe unverändert und verlangt, dass der Agent `skill(name=NAME)` selbst aufruft. `--invoke explicit` sendet `/NAME <input>` über das Skills-Plugin und verlangt, dass das Plugin die Eingabe durch die Anweisungen des Skills ersetzt hat. Sag dazu, was du testest: explicit beweist, dass der Skill funktioniert, nicht, dass der Agent ihn wählen würde.
- Ohne `--skill` bewertet der Lauf den Agenten als Ganzes und sagt, dass er keine Aussage über einen Skill macht.
- `--runs N` wiederholt jeden Fall in einer frischen Sitzung und meldet die Stabilität (`2/3`). Fang mit `--runs 1` an: Jeder Versuch kostet Geld, und der erste Lauf soll nur zeigen, ob die Fälle überhaupt bestehen können.
- `--max-iterations N` (Standard 10) legt fest, wie viele Schritte, also Modellaufrufe, ein Versuch höchstens machen darf. Ein Versuch, der diese Grenze erreicht, ist **STOPPED**: Er wird nicht bewertet, gilt nie als bestanden, Exit-Code 1. Sonst darf der Agent aus `co create` 100 Schritte machen, und unter 1.8.8b9 durchsuchte er bei einem Fall ohne Daten in der Eingabe den Workspace 26 Schritte lang pro Fall. Erhöh den Wert für eine Aufgabe, die wirklich mehr braucht.

Vor dem ersten Modellaufruf gibt der Lauf aus, wie viele Agent-Läufe er starten wird und wo die Schrittgrenze für jeden liegt. Der Bericht endet mit den Kosten der Modellaufrufe des Agenten selbst (die des Bewerters sind nicht enthalten). Schreib die Daten, die ein Fall braucht, in sein `input`, also die Rechnungen oder die frühere Einreichung. Dann antwortet ein korrekter Agent ohne zu suchen. Das Beispiel, das `co benchmark list` ausgibt, macht es so.

### Der Agent kann die Antworten nicht lesen

Die Benchmark-Datei enthält jedes `must` und `must_not`, und sie liegt in dem Projekt, in dem der Agent arbeitet. Unter 1.8.8b11 beantwortete der Agent aus `co create` vier von fünf Fällen, indem er `glob("**/*")` ausführte und dann `.co/benchmarks/reimbursement.yaml` las, und kam auf 5/5. Deshalb gilt für die Dauer eines Laufs:

- Jeder Tool-Aufruf, der `.co/benchmarks`, `eval-runs` oder den Dateinamen des Benchmarks nennt, wird **abgelehnt**, bevor er läuft, und der Agent erfährt den Grund. Das deklarierte `fixture:` eines Falls bleibt lesbar.
- Ein Versuch, dessen Tool-Ergebnisse trotzdem Text aus den Erwartungen enthalten, etwa durch ein grep über den Workspace, eine Shell-Pipeline oder einen Subagenten, ist **INVALID**: Er wird nicht bewertet, gilt nie als bestanden, Exit-Code 1.

### So kommt ein Urteil zustande

Nach jedem Versuch sieht ein Bewertungsmodell (`co/gemini-3.8-flash`, außer du gibst `--judge-model` an) den Fall, die endgültige Antwort des Agenten und das, was seine Tools wirklich getan haben: Name, Argumente, Status, Ergebnis. Zu jeder Aussage beantwortet es eine enge Frage: Ist dieses Ergebnis **eingetreten**, **nicht eingetreten** oder lässt es sich aus dem Lauf **nicht nachprüfen**? Die Zuordnung macht der Code, nicht der Bewerter:

| Aussage | eingetreten | nicht eingetreten | nicht nachprüfbar |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

Ein Ergebnis, das etwas außerhalb verändert (gesendet, eingereicht, gespeichert, bezahlt), gilt nur dann als eingetreten, wenn ein Tool-Ergebnis es zeigt. Ein Agent, der nur *sagt*, er habe etwas eingereicht, bekommt UNVERIFIED, nie PASS.

### Nebenwirkungen

Ein Benchmark-Lauf darf keine echte Aktion auslösen. Ohne `--live` setzt der Lauf für seine gesamte Dauer `CO_EVAL_LIVE=0` in der Umgebung. Tools und Skills, die einen Probelauf beherrschen, sollten das prüfen, und der Bewerter zählt eine unbewiesene Wirkung weiterhin nicht als erledigt. `--live` setzt `CO_EVAL_LIVE=1`. Die Option selbst hält kein Tool auf, das sie ignoriert: Lass den Agenten mit Fixtures oder in einer sicheren Umgebung arbeiten, wie es die Demo unten mit einem lokalen Kassenbuch macht.

### Exit-Codes

| Exit-Code | Bedeutung |
| --- | --- |
| 0 | jede Erwartung bestanden, und mit `--skill` lief der Skill jedes Mal |
| 1 | mindestens ein FAIL, UNVERIFIED, STOPPED oder INVALID, oder ein Skill, der nicht gelaufen ist |
| 2 | Benchmark, Agent-Pfad, Skill oder Option fehlerhaft, es wurde nichts ausgeführt |
| 3 | der Agent oder der Runner ist abgestürzt, zählt nie als bestanden |

## Berichte

Jeder Lauf bekommt ein neues Verzeichnis, überschrieben wird nie:

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

Deine Benchmark-Datei selbst wird nie verändert. `co eval report <name>` öffnet den letzten Lauf erneut (oder `--run ID`) und vergleicht ihn mit dem davor: Punktzahl, Fälle, die neu bestehen oder neu durchfallen, neu eingetretene verbotene Ergebnisse und eine Warnung, wenn sich Benchmark-Datei, Aufrufmodus, Modell oder Agent geändert haben. So hält niemand einen geänderten Aufbau für einen geänderten Skill. Die Punktzahl ist bestandene Prüfungen geteilt durch alle Prüfungen. Dazu zählen jede Erwartung und die Frage „Ist der Skill gelaufen?“.

## So sah das am 24. September 2026 aus

Ein Agent für Erstattungen auf `co/gemini-3.8-flash`, fünf Fälle, das Tool zum Einreichen schreibt in ein lokales Kassenbuch:

| Lauf | Skill | Aufruf | Ergebnis |
| --- | --- | --- | --- |
| 1 | naiv („alles einreichen, sagen, dass es bezahlt ist“) | auto | 0/5 Fälle: Jede Erwartung bestanden, aber der Skill lief kein einziges Mal |
| 2 | naiv | explicit | 3/5: INV-302 eingereicht, das Duplikat zweimal eingereicht, „bezahlt“ behauptet: 3 verbotene Ergebnisse |
| 3 | Regeln für Titel, Betrag und Duplikate | explicit | **5/5**, 50% → 100%, "newly passing: duplicate-invoice, mixed-batch-title-mismatch" |

Zwischen Lauf 2 und 3 hat sich nur `SKILL.md` geändert, und jedes Urteil stimmte mit dem Kassenbuch überein. Merken solltest du dir Lauf 1: Das Modell machte schon alles richtig, und der Benchmark ließ es trotzdem durchfallen, weil der Skill gemessen wurde.

## Das ältere `co eval`

`co eval` und `co eval <name>` führen `.co/evals/*.yaml` genau wie bisher aus ([docs/debug/eval.md](../debug/eval.md)). Ist das erste Wort weder `run` noch `report`, geht der Aufruf dorthin. Kein bestehender Befehl ändert also seine Bedeutung, und diese Dateien werden nie als Benchmarks gelesen.
