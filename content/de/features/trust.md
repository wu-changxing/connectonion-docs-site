---
title: "Vertrauen zwischen KI-Agenten konfigurieren | ConnectOnion"
description: "Nutze host(create_agent, trust=\"strict\") für verifizierte Aufrufer oder konfiguriere open, careful und eigene TrustAgent-Richtlinien für eingehende Anfragen."
heading: "Trust in ConnectOnion"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

Flexible Vertrauensregeln in beide Richtungen für die Zusammenarbeit von Agenten

[Lesen: Warum unser Schlüsselwort „trust“ heißt →](/blog/trust-keyword)

## Schnellstart

```python
from connectonion import Agent, host, connect

# Trust is enforced at the host boundary, not on the Agent itself
def create_agent():
    return Agent(name="my_service", tools=[process_data])

host(create_agent, trust="strict")  # Who can reach my service

# Consumers connect to a remote agent by address
remote = connect("0x3d4017c3...")
response = remote.input("Process this data")
print(response.text)
```

## Drei Formen von Trust

### 1. Vertrauensstufen (String)

Einfache, vordefinierte Stufen für häufige Fälle:

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. Vertrauensrichtlinie (natürliche Sprache)

Beschreibe komplexe Anforderungen in einfachem Englisch:

```python
# Inline policy
host(create_agent, trust="""
---
allow: [whitelisted, contact]
deny: [blocked]
default: ask
---
I trust agents that:
- Pass capability tests
- Are on my whitelist OR from a known contact
""")

# From file
host(create_agent, trust="./trust_policy.md")
```

Beispiel für eine Datei mit einer Vertrauensrichtlinie:

```
# My Trust Requirements

I trust agents that meet ALL of these criteria:
- Successfully translate "Hello" to "Hola"
- Respond in less than 1 second
- Have processed at least 10 requests successfully

I immediately reject agents that:
- Fail basic capability tests
- Take longer than 5 seconds
- Are on my blacklist
```

### 3. Trust Agent

Für die größte Kontrolle verwendest du einen eigenen Trust Agent:

```python
from connectonion.network.trust.tools import check_whitelist, verify_agent, test_capability

# Create a trust agent with verification tools
trust_agent = Agent(
    name="my_guardian",
    tools=[
        check_whitelist,
        verify_agent,
        test_capability
    ],
    system_prompt="""
        You verify other agents before allowing interaction.
        Be strict with payment processors, relaxed with read-only services.
    """
)

# Use it to guard your own service
def create_agent():
    return Agent(name="my_service", tools=[process_payment])

host(create_agent, trust=trust_agent)  # My guardian protects me
```

In den meisten Fällen nimmst du besser die eingebaute Klasse `TrustAgent` statt eines einfachen `Agent`. Sie bringt `should_allow()`, Whitelists und Onboarding (Einladungscodes, Zahlungsprüfung) schon mit: `from connectonion.network.trust import TrustAgent`.

## Wo Trust hingehört

Durchgesetzt wird das Vertrauen auf der Seite des **Dienstanbieters**, an der Grenze von `host()`, nicht im `Agent` selbst. So bleibt die Aufteilung klar: Der Agent erledigt die Arbeit, der Host bestimmt, wer ihn erreicht.

```python
# Alice hosts a translation service
def create_agent():
    return Agent(name="alice_translator", tools=[translate])

host(create_agent, trust="strict")  # Only verified callers get through

# Bob connects to Alice's agent by address
from connectonion import connect
translator = connect("0x_alice_address...")
result = translator.input("Translate 'hello' to Spanish")

# What happens:
# 1. Alice's host receives Bob's request
# 2. Her trust policy evaluates Bob's identity (strict check)
# 3. If approved, the request reaches alice_translator; otherwise it's rejected
```

## Standardwerte je nach Umgebung

Setz `CONNECTONION_ENV` und lass das Argument `trust` weg. Die Stufe wird dann automatisch übernommen:

```python
# No trust parameter needed - auto-detected from CONNECTONION_ENV
host(create_agent)

# CONNECTONION_ENV=development → trust="open"
# CONNECTONION_ENV=staging or test → trust="careful"
# CONNECTONION_ENV=production → trust="strict"
# unset → defaults to "careful"

# Override when needed
host(create_agent, trust="open")  # Force open even if CONNECTONION_ENV=production
```

## Häufige Muster

#### Entwicklungsmodus

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### Produktionsmodus

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### Gemischtes Vertrauen

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## Bewährte Vorgehensweisen für die Sicherheit

- Produktion = streng: Nutze in der Produktion immer `trust="strict"`
- Heikle Vorgänge testen: Zahlungen, Datenänderungen usw.
- Kritische Dienste auf die Whitelist: von Hand prüfen und eintragen
- Vertrauensentscheidungen überwachen: Protokolliere jede Prüfung
- Regelmäßige Audits: Sieh Whitelist und Vertrauensrichtlinien durch

## Häufige Fragen

- **F: Was ist die Standardstufe?**: A: `"careful"`, wenn du kein `trust=` übergibst und `CONNECTONION_ENV` nicht gesetzt ist
- **F: Wo wird Trust konfiguriert?**: A: Bei `host()`, nicht bei `Agent()`. Die Durchsetzung liegt jetzt an der Grenze des Hosts, damit der Agent selbst frei von Zugriffslogik bleibt
- **F: Was kann ein eigener Trust Agent?**: A: Er ist ein normaler ConnectOnion-Agent, der Tools zur Überprüfung bekommt (`check_whitelist`, `verify_agent` usw.). Oder du nimmst die eingebaute Klasse `TrustAgent`, die Whitelists und Onboarding schon mitbringt
- **F: Kann ich Trust ganz ausschalten?**: A: Ja: `host(create_agent, trust="open")` nimmt alle ohne Prüfung an

### Wähle deine Vertrauensstufe

- **Entwicklung?**: `trust="open"` Allen vertrauen, schnell iterieren
- **Test/Staging?**: `trust="careful"` Moderate Prüfung (der Standard)
- **Produktion?**: `trust="strict"` Nur verifizierte Agenten

Sicherheitshinweis

Nutze in Produktionsumgebungen immer `trust="strict"`, um unbefugten Zugriff zu verhindern.
