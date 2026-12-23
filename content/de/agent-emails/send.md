---
title: "E-Mail senden mit Python: send_email() | ConnectOnion"
description: "Sende E-Mails aus dem Postfach deines Agenten, mit nachvollziehbaren Fehlern und sicheren Wiederholungen. So nutzt du send_email() in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "E-Mail senden"
lead: "Sende aus dem Postfach deines Agenten, mit nachvollziehbaren Fehlern und sicheren Wiederholungen."
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## Schnelle Fehlersuche

Prüf zuerst, woher die wirksamen Zugangsdaten kommen, und teste dann denselben CLI-Weg, den auch Nutzer verwenden:

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

Wenn beim Senden ein Timeout auftritt oder eine 5xx-Antwort kommt, bewahre den ausgegebenen Schlüssel für sichere Wiederholungen auf und verwende ihn mit `--idempotency-key` wieder. Wiederhole den Versand nicht mit einem neuen Schlüssel: Die erste Anfrage kann bereits angenommen worden sein.

## Schnellstart

30 Sekunden bis zur ersten E-Mail

Eine Zeile. Das war's.

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Führ es aus:

Code

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Ergebnis

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

E-Mail gesendet. Fertig.

## Grundidee

### Das bekommst du:

- **Einfache Funktion**: `send_email(to, subject, message)`
- **Verwaltete Zugangsdaten**: Einmal mit `co auth` anmelden
- **Deine eigene E-Mail-Adresse**: Eine eindeutige Adresse für jeden Agenten
- **Professionelle Zustellung**: Gute Reputation und Zuverlässigkeit

### Die Signatur der Funktion

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

Drei Parameter. Sonst nichts.

## Beispiele

### Einfache Benachrichtigung

Code

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

Ergebnis

```
{'success': True, 'message_id': 'msg_124'}
```

### Bestätigungscode

Code

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

Ergebnis

```
{'success': True, 'message_id': 'msg_125'}
```

### Statusmeldung

Code

```python
send_email("team@example.com", "Build passed", "All tests green")
```

Ergebnis

```
{'success': True, 'message_id': 'msg_126'}
```

### HTML-Inhalt (automatisch)

Code

```python
send_email(
    "alice@example.com",
    "Weekly Report",
    "<h1>Progress</h1><p>3 features shipped!</p>"
)
```

Ergebnis

```
{'success': True, 'message_id': 'msg_127'}
```

## Deine E-Mail-Adresse

Jeder Agent bekommt automatisch eine E-Mail-Adresse:

0x1234abcd@mail.openonion.ai

- Beruht auf deinem öffentlichen Schlüssel (die ersten 10 Zeichen)
- Professionelle Domain mit guter Reputation
- Wird bei `co init` erzeugt
- Wird mit `co auth` aktiviert

### Deine E-Mail-Adresse prüfen

Mit `co doctor` siehst du, ob die Projektdatei oder die globale Datei gilt, ohne dass Zugangsdaten ausgegeben werden:

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### Ablauf der E-Mail-Aktivierung

- **Erzeugt**: Die E-Mail-Adresse entsteht bei `co init`
- **Frage zur Aktivierung**: Du wirst gefragt, ob du die E-Mail-Adresse deines Agenten aktivieren willst
- **Aktiv**: Nach der Anmeldung funktioniert die E-Mail-Adresse vollständig

#### Zwei Wege zur Aktivierung:

Möglichkeit 1: sofort aktivieren (empfohlen)

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

Möglichkeit 2: später aktivieren

```bash
co auth
```

### Du willst einen eigenen Namen?

Wechsle für $0.99 zu einer eigenen E-Mail-Adresse:

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## Rückgabewerte

### ✓ Erfolg

```python
{
    'success': True,
    'message_id': 'msg_123',
    'from': '0x1234abcd@mail.openonion.ai',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### ✗ Fehler

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### Häufige Fehler:

- `"Rate limit exceeded"` - Dein Kontingent ist aufgebraucht
- `"Invalid email address"` - Prüf den Empfänger
- `"Authentication failed"` - Token abgelaufen, führ `co auth` aus
- `"Email not activated"` - Führ zum Aktivieren `co auth` aus

## Mit einem Agenten verwenden

Gib deinem Agenten die Fähigkeit, E-Mails zu senden:

```python
from connectonion import Agent, send_email

# Create an agent with email capability
agent = Agent(
    "customer_support",
    tools=[send_email],
    system_prompt="You help users and send them email confirmations"
)

# The agent can now send emails autonomously
response = agent.input("Send a welcome email to alice@example.com")
# Agent sends: send_email("alice@example.com", "Welcome!", "Thanks for joining...")
```

### Praxisbeispiel: Überwachung

```python
from connectonion import Agent, send_email
import time

def check_system_status() -> dict:
    """Check if the system is running properly."""
    cpu_usage = 95  # Simulated high CPU
    return {"status": "warning", "cpu": cpu_usage}

# Create monitoring agent
monitor = Agent(
    "system_monitor",
    tools=[check_system_status, send_email],
    system_prompt="Monitor system health and alert admin@example.com if issues"
)

# Agent checks system and sends alerts
monitor.input("Check the system and alert if there are problems")
# Agent will:
# 1. Call check_system_status() 
# 2. See high CPU (95%)
# 3. Call send_email("admin@example.com", "Alert: High CPU", "CPU at 95%...")
```

## Vollständiges Beispiel

Ein Beispiel aus der Praxis, das verschiedene Arten von E-Mails sendet:

```python
from connectonion import send_email

# Welcome email
result = send_email(
    "new_user@example.com",
    "Welcome to our platform!",
    "We're excited to have you. Check out our docs to get started."
)
print(f"Welcome email: {result['success']}")

# Alert notification
result = send_email(
    "admin@example.com",
    "🚨 High CPU usage detected",
    "Server CPU at 95% for the last 5 minutes"
)
print(f"Alert sent: {result['success']}")

# Daily report with HTML
result = send_email(
    "team@example.com",
    "Daily Summary",
    """
    <h2>Today's Metrics</h2>
    <ul>
        <li>Users: 1,234</li>
        <li>Revenue: $5,678</li>
        <li>Uptime: 99.9%</li>
    </ul>
    """
)
print(f"Report sent: {result['success']}")
```

## Die Details

### Kontingente

- Free-Tarif: 100 E-Mails pro Monat
- Plus-Tarif: 10.000 E-Mails pro Monat
- Pro-Tarif: 50.000 E-Mails pro Monat

### Ratenbegrenzung

Eine automatische Ratenbegrenzung verhindert Missbrauch:

- Gibt einen Fehler zurück, wenn das Limit überschritten ist
- Wird monatlich zurückgesetzt
- Keine Konfiguration nötig

### Inhaltstypen

- Reiner Text
  Einfach einen String senden
- HTML
  Wird anhand der Tags automatisch erkannt
- Gemischt
  HTML mit reinem Text als Ausweichfassung

### Absenderadresse

- Free-Tarif:
  0x{key_prefix}@mail.openonion.ai
- Eigener Name:
  yourname@mail.openonion.ai

### Hinter den Kulissen

- Anmeldung mit `co auth`
- `co doctor` zeigt gefahrlos, welche Zugangsdaten Vorrang haben
- Zustellung über die API von Resend
- Wiederholungen sind idempotent, wenn du denselben Schlüssel wiederverwendest
- Gibt Request IDs für Support und Nachverfolgung zurück
- SPF und DKIM sind eingerichtet

## Fehlerbehebung

### Wirksame Quelle der Zugangsdaten prüfen

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

Wenn Zugangsdaten fehlen oder abgelaufen sind, führ `co auth` aus und danach noch einmal doctor.

### Auf Fehler prüfen

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

Gib dem Support die Request ID. Verwende denselben Idempotenzschlüssel nur dann wieder, wenn du genau diese Nachricht noch einmal sendest.

### Der Ordner „Gesendet“ ist laut Meldung nicht verfügbar

E-Mails senden und gesendete E-Mails auflisten sind zwei getrennte Funktionen im Backend. Während einer schrittweisen Einführung kann das Senden funktionieren, während `co email sent` meldet, dass sein Endpunkt noch nicht bereitsteht.

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## Philosophie

Eine Funktion, ein Zweck: eine E-Mail senden

Keine Vorlagen, die du lernen musst. Keine Konfigurationsdateien. Keine komplizierten APIs.

Nur `send_email(to, subject, message)`.

Einfaches einfach halten.
