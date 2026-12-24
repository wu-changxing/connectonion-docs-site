---
title: "Headless-Agenten und Headless-Software | ConnectOnion"
description: "Sieh dir an, wie ein Forward Deployed Engineer die Rechnungsabfrage in Sage ERP zu einem rein lesenden CLI-Befehl macht und einem ConnectOnion-Agenten Zugriff darauf gibt."
heading: "Headless-Agenten für interne Unternehmenssysteme"
lead: "Sieh dir an, wie ein Forward Deployed Engineer die Rechnungsabfrage in Sage ERP zu einem rein lesenden CLI-Befehl macht und einem ConnectOnion-Agenten Zugriff darauf gibt."
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

Headless-Software stellt ihre Funktionen bereit, ohne dass jemand ihre grafische Oberfläche bedienen muss. Headless-Agenten erledigen mit diesen Funktionen Aufgaben, ohne dass sich ein Mensch durch Masken klickt. Ein Agent kann zum Beispiel die Frage „Ist die Rechnung INV-42 bezahlt?“ beantworten, indem er einen Befehl ausführt, der den Zahlungsstatus zurückgibt.

## 1. Festlegen, wie der Agent das System erreicht

Eine Anwendung kann dieselbe Rechnungsabfrage auf drei Wegen anbieten. Bei einer **API** schickt dein Code eine authentifizierte Anfrage nach der Rechnung. Bei einem [Tool über das Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) findet ein Client das Tool auf einem Server und ruft es mit der Rechnungs-ID auf. Bei einer **Kommandozeile (CLI)** führt der Agent ein Programm aus und liest dessen Ausgabe. Der Befehl kann darunter dieselbe API aufrufen.

[Salesforce beschreibt Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) so: Jede wichtige Funktion von Salesforce ist als „an API, Model Context Protocol (MCP) tool, or CLI command“ verfügbar, also als API, MCP-Tool oder CLI-Befehl. Diese Idee kannst du auf einen einzelnen Vorgang in einem internen System anwenden, auch wenn der Rest weiter eine Desktop-App braucht.

## 2. Den Befehl um eine einzige Frage herum bauen

Für einen Agenten mit Shell-Zugriff ist die CLI unser Goldstandard. Ein **atomarer** Befehl erledigt genau eine Aufgabe. Wer den Zahlungsstatus abfragt, kann damit nicht auch noch eine Mahnung verschicken. Er kann **extrem sparsam mit Tokens** sein, weil der Agent nur den passenden Teil der Hilfe und ein kurzes Ergebnis braucht. **`--help` ist der Prompt**, wenn dort steht, was der Agent übergeben muss, und ein funktionierendes Beispiel dabei ist. **Die CLI selbst ist ausführbarer Code**, den ein Mensch noch einmal ausführen und ein Skript testen kann.

Ein Skill kann erklären, wann eine Rechnung zu prüfen ist und wer sich eine Ausnahme ansehen soll. Die Abfrage macht der Befehl. Wenn der Kunde die Abfrage schon über MCP anbietet, behalt diese Anbindung. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

## 3. Eine Rechnungsabfrage in Sage ERP verpacken

Fang mit dem [Briefing zum Umbau der Sage-ERP-CLI](https://github.com/wu-changxing/connectonion-docs-site/issues/388) an. Ein Forward Deployed Engineer (FDE) setzt sich mit dem Finanzteam des Kunden zusammen und fragt, welches Feld es prüft, bevor es einer Zahlung nachgeht. Nimm für dieses Beispiel die Unterscheidung zwischen unbezahlt, teilweise bezahlt und bezahlt aus der [Sage-Doku zum Rechnungsstatus](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses).

Speichere dieses eigenständige Beispiel als `invoice_status.py`. Es nutzt Beispieldaten und greift nicht auf das Netzwerk zu. Das Skript gehört dem Kunden. ConnectOnion liefert keinen Sage-Befehl mit.

```python
import argparse

parser = argparse.ArgumentParser(
    description="Read the payment status of one invoice.",
    epilog="Example: python invoice_status.py INV-42",
)
parser.add_argument("invoice_id", help="Invoice ID, such as INV-42")
args = parser.parse_args()

def lookup(invoice_id):
    return {"INV-42": "part paid"}.get(invoice_id)

status = lookup(args.invoice_id)
if status is None:
    parser.error("Invoice unavailable")
print(status)
```

## 4. Den Befehl mit dem Konto der späteren Umgebung testen

Führ diese Befehle in dem Verzeichnis aus, in dem das Skript liegt. Der erste gibt die Verwendung aus, der zweite `part paid`, und der letzte bricht mit einem Fehler ab. Eine nicht verfügbare Rechnung darf nie als unbezahlt gelten.

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. Einem ConnectOnion-Agenten die Abfrage geben

Wenn du [ConnectOnion eingerichtet](/quickstart) hast, speicherst du das hier als `finance.py` neben dem Befehl und führst `python finance.py` aus. Der [Agent](/agent) bekommt ein einziges Python-[Tool](/tools). Es übergibt die ID als separates Argument und gibt nur den Status oder einen ausdrücklichen Fehler zurück. Der Agent kann die Rechnung prüfen, ohne Zugriff auf eine allgemeine Shell zu haben.

```python
import subprocess
import sys
from pathlib import Path
from connectonion import Agent

command = Path(__file__).with_name("invoice_status.py")

def invoice_status(invoice_id: str) -> str:
    """Check one invoice before deciding whether to follow up."""
    result = subprocess.run(
        [sys.executable, str(command), "--", invoice_id],
        capture_output=True, text=True,
    )
    if result.returncode:
        return "Status unknown. Ask finance to check."
    return result.stdout.strip()

agent = Agent("finance", tools=[invoice_status])
print(agent.input("Check INV-42. Has it been paid in full?"))
```

## 6. Die Daten des Kunden anbinden und den Zugriff prüfen

Für den echten Einsatz ersetzt du `lookup` durch einen Lesezugriff auf einen Dienst, den der Kunde freigegeben hat, oder auf einen autorisierten ERP-Export. Wenn es nur die grafische Oberfläche gibt, vereinbare zuerst einen Export mit den Verantwortlichen für das System. Nimm bei einem Export den Stichtag mit auf, damit das Finanzteam erkennt, ob eine aktuelle Zahlung fehlen könnte.

Lass FDE und Finanzteam die Ergebnisse mit bekannten Rechnungen vergleichen, darunter eine Teilzahlung und ein Datensatz, auf den das eingesetzte Konto keinen Zugriff hat. Gib dem Konto nur Leserechte und teste, ohne dass jemand da ist, der Rückfragen bestätigt. Eine Mahnung zu verschicken ist eine eigene Aktion, die eine Freigabe braucht. Siehe [Headless heißt nicht unkonfiguriert](/blog/headless-does-not-mean-unconfigured).

## Häufige Fragen

### Was sind Headless-Agenten?

Das sind Agenten, die ihre Arbeit über Software-Schnittstellen erledigen, ohne dass jemand eine grafische App bedient. Ein geplanter Agent könnte strittige Rechnungen prüfen und fehlende Datensätze für das Finanzteam markieren.

### Was heißt headless bei Software?

Eine Funktion arbeitet ohne ihre übliche Oberfläche. Menschen können weiter die Rechnungsmaske benutzen, während Skripte und Agenten dieselbe Abfrage direkt aufrufen.

### Headless-Agenten und Salesforce

[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) stellt Funktionen über APIs, MCP-Tools und CLI-Befehle bereit. Ein Agent kann die Schnittstelle nutzen, die seine Umgebung unterstützt und die er mit seiner Identität aufrufen darf.

### Brauchen Headless-Agenten MCP?

Nein. Ein Agent kann eine API nutzen oder direkt eine CLI ausführen. MCP ist nützlich, wenn ein Server den Vorgang schon anbietet und der Agent einen kompatiblen Client hat.

### Headless-Agenten vs CLI

Der Agent entscheidet, was er prüft, und deutet die Antwort. Die CLI führt den Vorgang aus. Wer im Finanzteam arbeitet, kann denselben Befehl unabhängig davon ausführen und das Ergebnis so überprüfen.

## Verwandte Seiten

- [CLI vs MCP](/guides/cli-vs-mcp)
- [Was ist ein Agent-CLI-Harness?](/guides/what-is-an-agent-cli-harness)
- [Headless heißt nicht unkonfiguriert](/blog/headless-does-not-mean-unconfigured)

Aktualisiert am 23.12.2026. Das Agenten-Beispiel beruht auf der Doku zu ConnectOnion 1.9.8. Die Rechnungsdaten sind Beispieldaten.
