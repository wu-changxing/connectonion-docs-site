---
title: "Python-Ausnahmen automatisch mit KI debuggen | ConnectOnion"
description: "Mit auto_debug_exception() untersuchst du Laufzeitvariablen und analysierst nicht abgefangene Abstürze, ausgelöste Ausnahmen und fehlgeschlagene Assertions."
heading: "Ausnahmen automatisch debuggen"
lead: "KI-Debugger für nicht abgefangene Ausnahmen, mit Einblick in die Laufzeit"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

Debuggt NUR nicht abgefangene Ausnahmen

Diese Funktion arbeitet nur mit nicht abgefangenen Ausnahmen: Abstürzen, ausgelösten Ausnahmen und fehlgeschlagenen Assertions. Logikfehler, die keinen Absturz verursachen, machst du mit `raise` oder `assert` zu Ausnahmen.

## Schnellstart

30 Sekunden bis zum Debuggen mit KI

Eine Zeile zum Einschalten. Bei Abstürzen analysiert die KI automatisch.

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### Wenn das abstürzt, wird die KI:

- zuerst den normalen Python-Traceback zeigen
- Code im Kontext des Absturzes ausführen, um zu verstehen, was passiert ist
- mögliche Korrekturen mit deinen echten Daten testen
- dir eine funktionierende Lösung zum Kopieren geben

## Was das besonders macht

### Zugriff auf die laufende Umgebung

Die KI liest nicht nur deinen Code. Sie hat Zugriff auf den tatsächlichen Laufzeitzustand im Moment des Absturzes. Sie kann jeden Python-Ausdruck mit deinen Variablen ausführen und sieht die echten Werte, die das Problem ausgelöst haben.

### Geprüfte Lösungen

Jede Korrektur wird mit deinen echten Daten getestet, bevor sie vorgeschlagen wird. Kein „könnte funktionieren“ mehr, sondern nur erprobte Lösungen, die mit deinen Daten wirklich funktionieren.

### Genaue Analyse

Die KI kann deine Datenstrukturen erkunden, Typen prüfen, Annahmen überprüfen und Variablen durch den Aufrufstapel verfolgen, um die eigentliche Ursache zu finden.

## Tools zur Untersuchung der Laufzeit

Die KI hat starke Tools, um den Zustand beim Absturz zu untersuchen:

### execute_in_frame(code)

Führt beliebigen Python-Code im Kontext der Ausnahme aus. Damit lassen sich Variablen prüfen, Ausdrücke testen und der Zustand erkunden.

### inspect_object(name)

Nimmt ein beliebiges Objekt genau unter die Lupe: Typ, Attribute, Methoden und Werte.

### test_fix(original, fixed)

Testet eine mögliche Korrektur mit den echten Laufzeitdaten, bevor sie dir vorgeschlagen wird.

### validate_assumption(hypothesis)

Prüft Vermutungen über die Absturzursache, indem Code im Kontext des Absturzes ausgeführt wird.

### trace_variable(var_name)

Zeigt, wie sich der Wert einer Variablen durch den Aufrufstapel bis zum Absturz verändert hat.

## Beispiele aus der Praxis

### 1. Absturz bei leerer Liste

```python
from connectonion import auto_debug_exception
auto_debug_exception()

def calculate_metrics(scores):
    return {
        'average': sum(scores) / len(scores),  # Crashes if empty!
        'maximum': max(scores),
        'minimum': min(scores)
    }

result = calculate_metrics([])  # 💥 Multiple issues!
```

AI Runtime Debug Analysis:

Was ich gefunden habe:

- Ausgeführt: len(scores) → 0
- Ausgeführt: sum(scores) → 0
- Die Division 0/0 verursacht ZeroDivisionError
- Außerdem getestet: max([]) löst ValueError aus

Warum es fehlschlug:

Eine leere Liste führt zur Division durch null und lässt max()/min() fehlschlagen

Geprüfte Korrektur (mit deinen Daten getestet):

```python
def calculate_metrics(scores):
    if not scores:
        return {
            'average': 0,
            'maximum': None,
            'minimum': None
        }
    return {
        'average': sum(scores) / len(scores),
        'maximum': max(scores),
        'minimum': min(scores)
    }
```

### 2. Zugriff auf ein verschachteltes Dictionary

```python
from connectonion import auto_debug_exception
auto_debug_exception()

# API response with unexpected structure
response = {
    'data': {
        'user': {
            'profile': {'name': 'Alice'}
            # Missing 'settings' key!
        }
    }
}

# Try to access nested key
theme = response['data']['user']['settings']['theme']  # 💥 KeyError!
```

AI Runtime Debug Analysis:

Was ich gefunden habe:

- Ausgeführt: response['data']['user'].keys() → ['profile']
- Fehlender Schlüssel: 'settings' ist nicht im User-Dict
- Verfügbar: nur 'profile' existiert

Geprüfte Korrektur:

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. Logikfehler mit assert debuggen

Bei Logikfehlern ohne Absturz löst du das Debuggen mit KI durch `assert` aus:

```python
from connectonion import auto_debug_exception, Agent
auto_debug_exception()

# Create a sentiment analyzer
agent = Agent("sentiment", system_prompt="Analyze sentiment. Return ONLY 'positive', 'negative', or 'neutral'.")

text = "This product is terrible!"
result = agent.input(text)

# Validate output with assertion
valid_sentiments = ["positive", "negative", "neutral"]
actual = result.strip().lower()

assert actual in valid_sentiments, f"Invalid sentiment: '{actual}'"
assert actual == "negative", f"Wrong sentiment for '{text}': got '{actual}'"  # 💥 Triggers if wrong!
```

💡 Profi-Tipp:

Nutze `assert`-Anweisungen, um Logikfehler und falsche KI-Ausgaben abzufangen. Schlägt eine Assertion fehl, springt auto_debug_exception mit vollem Laufzeitzugriff ein und hilft dir zu verstehen, was schiefgegangen ist.

## Was debuggt wird

### Wird debuggt

- ✓Abstürze: KeyError, TypeError, ZeroDivisionError usw.
- ✓Ausgelöste Ausnahmen: raise ValueError("invalid")
- ✓Fehlgeschlagene Assertions: assert x > 0, "must be positive"
- ✓Jede nicht abgefangene Ausnahme, die sys.excepthook erreicht

### Wird nicht debuggt

- ✗Logikfehler, die keine Ausnahme auslösen
- ✗Falsche Ausgaben (außer du sicherst sie mit assert ab)
- ✗Leistungsprobleme (langsamer Code, der ohne Fehler läuft)
- ✗Endlosschleifen (Code, der nie eine Ausnahme auslöst)

Lösung:

Um Logikfehler zu debuggen, machst du sie mit `raise` oder `assert` zu Ausnahmen. Das löst auto_debug_exception aus, und du bekommst eine KI-Analyse mit Einblick in die Laufzeit.

## Konfiguration

### KI-Modell auswählen

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### Vorübergehend ausschalten

Zum Ausschalten setzt du eine Umgebungsvariable:

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## Philosophie

Kein Rätselraten mehr. Hol dir geprüfte Lösungen.

Klassische Debugging-Tools zeigen dir, *was* abgestürzt ist. Wir zeigen dir, *warum* es abgestürzt ist und *wie* du es behebst, getestet mit deinen echten Daten.

Die KI hat Live-Zugriff auf den Laufzeitzustand deines Programms. Sie kann Code ausführen, Objekte untersuchen und Korrekturen testen, bevor sie sie vorschlägt. Bei jeder Lösung ist geprüft, dass sie mit deinen Daten funktioniert.

Vom Absturz zur Lösung in Sekunden.
