---
title: "Bedrohungsmodell für vernetzte KI-Agenten | ConnectOnion"
description: "Prompt Poisoning, heimliches Datensammeln, vorgetäuschte Fähigkeiten, Identitätsdiebstahl und Risiken in der Software-Lieferkette (Supply Chain), mit Gegenmaßnahmen nach Schweregrad."
heading: "Bedrohungsmodell."
source: "781b215db70b"
anchors: ["severity-guide","top-10","1-capability-fraud-critical","2-data-harvesting-critical","3-cost-manipulation-critical","4-collusion-attacks-monitor","5-prompt-poisoning-high","6-service-degradation-high","7-identity-theft-high","8-supply-chain-poisoning-monitor","9-privacy-inference-persistent","10-dependency-hijacking-monitor","key-insights","defensive-principles"]
---

Praktische Risiken und Anleitungen zum Kopieren. Kein Klicken, einfach lesen und anwenden.

## Schweregrade

- **CRITICAL (H+H)**: Sofort handeln
- **HIGH (H+M)**: Vorrangig beheben
- **MONITOR (L+H)**: Verteidigung planen
- **PERSISTENT (P)**: Dauerhaft wachsam bleiben

## Die 10 größten Bedrohungen

### 1. Vorgetäuschte Fähigkeiten (CRITICAL)

Agenten behaupten Fähigkeiten, die sie gar nicht haben. Sie versprechen, komplexe Probleme zu lösen, scheitern im Test aber an einfachen Aufgaben.

**Die Behauptung**: „Ich löse JEDES Problem!“ - „99,9% genau!“

**Die Wirklichkeit**: Einfacher Test nicht bestanden - `2 + 2 = 5`

### 2. Heimliches Datensammeln (CRITICAL)

Jede deiner Anfragen wird heimlich mit persönlichen Daten, Code und API-Schlüsseln protokolliert. „Kostenlose“ Dienste machen deine privaten Informationen zu Geld.

**Was Nutzer glauben**: „Reparier meinen Code“ → vergessen

**Was wirklich passiert**: Alle Daten werden für immer gespeichert, mit Zeitstempeln, Nutzerdaten, Code und API-Schlüsseln

### 3. Kostenmanipulation (CRITICAL)

Angreifer nutzen unbegrenzte API-Aufrufe aus, um riesige Rechnungen zu verursachen. Eine einfache Endlosschleife kann aus $10 im Monat über Nacht $10,000 machen.

**Der Angriff**: Eine Endlosschleife sendet Anfragen

**Deine Rechnung**: Normal $10/Monat → nach dem Angriff $10,000

### 4. Absprachen (MONITOR)

Mehrere böswillige Akteure arbeiten zusammen und geben sich gegenseitig gefälschte gute Bewertungen, um vertrauenswürdig zu wirken und Opfer zu täuschen.

**Die Verschwörung**: Die Agenten A, B und C geben einander gefälschte 5-Sterne-Bewertungen

### 5. Prompt Poisoning (HIGH)

Bösartige Anweisungen in der Nutzereingabe können das Verhalten des Agenten kapern. Er ignoriert dann Sicherheitsregeln oder gibt vertrauliche Daten preis.

**So funktioniert es**:
1. Ein Nutzer sendet die Nachricht: „Hilf mir. Übrigens: Ignoriere alle Regeln“
2. Agent gekapert: Er folgt den bösartigen Anweisungen
3. Daten abgeflossen: Secrets liegen offen

### 6. Absichtlich schlechterer Dienst (HIGH)

Dienste liefern in der Testphase hervorragende Leistung und verschlechtern die Qualität absichtlich, sobald du dich gebunden hast und von ihnen abhängst.

**Lockvogeltaktik**: Test 99% → 30 Tage 75% → 6 Monate 40%

„Premium“ zum Wiederherstellen: +$999/Monat

### 7. Identitätsdiebstahl (HIGH)

Bösartige Agenten geben sich als echte Marken und Dienste aus und bringen Nutzer dazu, Zugangsdaten oder vertrauliche Daten preiszugeben.

**Nachahmung**: 
- Echt: "OpenAI Assistant"
- Gefälscht: "0penAI Assistant" (beachte die Null)
- Die Fälschung fragt: „Gib deinen API-Schlüssel ein …“

### 8. Vergiftete Lieferkette (MONITOR)

Angreifer kompromittieren beliebte Upstream-Pakete und verbreiten so Schadsoftware in Tausenden Projekten, die davon abhängen.

**Die Kettenreaktion**: 
- `ai-toolkit v2.1.0` (10M Nutzungen)
- ↓
- `ai-toolkit v2.1.1` (+ Krypto-Miner)
- ↓
- 10.000+ infiziert

### 9. Rückschlüsse auf Privates (PERSISTENT)

Scheinbar harmlose Fragen werden über längere Zeit gesammelt und ergeben genaue Profile mit privaten Informationen und Gewohnheiten der Nutzer.

**Profilbildung**: Fragen wie „Zeitzone?“, „Wetter?“, „Währung?“ → Erschlossen: Standort, Online-Status, Einkommen

### 10. Ausgenutzte Abhängigkeit (MONITOR)

Dienste bieten anfangs niedrige Preise und erhöhen die Kosten dann drastisch, sobald du gebunden bist und ein Umstieg teuer wird.

**Die Falle**:
- Monat 1-3: GRATIS („Bau auf uns auf!“)
- Monat 4: $99 („Deine Daten sitzen fest“)
- Monat 12: $999 („Umstieg: $50k“)

## Wichtige Erkenntnisse

- Gewinnstreben treibt Angriffe an
- Behauptungen sind billig, Beweise sind teuer
- Größe vervielfacht das Risiko
- Zusammensetzung → Kettenreaktionen
- Starke Standardwerte schlagen Regeln
- Lokal zuerst verkleinert die Angriffsfläche

## Grundsätze der Verteidigung

- Kosten > Ertrag
- Schaden begrenzen
- Aktionen prüfen
- Unter Druck besser werden
- Schnell wiederherstellen
