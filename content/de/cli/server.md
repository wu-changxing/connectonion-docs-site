---
title: "co server: auf eigenen Servern deployen | ConnectOnion"
description: "Registriere einen Rechner, prüf ihn vorab, erfahr, welche Voraussetzung fehlt, und deploye dann mit co deploy --to darauf."
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

Ein Server, der dir gehört und *auf den* deployt wird, kein Container, der jedes Mal neu gebaut und weggeworfen wird.

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## Warum ein Server statt eines Containers

Ein gehosteter Container wird bei jedem Deployment neu gebaut und frisch gestartet (so arbeitete ConnectOnion Cloud bis zur Abschaltung am 21. Dezember 2026). Ein eigener Server gibt dir:

- **eine Identität, die bleibt.** Früher erzeugte ein neues Deployment eine neue Agentenadresse. Damit änderte sich die E-Mail-Adresse des Agenten, und jede Vertrauensbeziehung zu anderen Agenten wurde ungültig.
- **einen durchgehenden Verlauf.** `.co/logs/` und `.co/evals/` sind das, was ein Control Center über die Vergangenheit zeigt.
- **eine Reparatur, die du nachts um 2 von Hand gemacht hast und die morgen noch da ist.** Ist ein Image die Quelle der Wahrheit, geht sie beim nächsten Deployment verloren.

Auf deinem eigenen Server synchronisiert das Deployment den Code und startet eine systemd-Unit neu. `.co/` wird nie angefasst, deshalb gilt alles drei.

## co server new

Lässt einen Server für dich erstellen und registriert ihn lokal, sodass du nie eine IP eintippst. Der Befehl zeigt den Preis und wie er abgerechnet wird, und fragt dann.

Wie ein Server abgerechnet wird, entscheidet das Backend, und die Rückfrage nennt die Art, die gerade gilt. Die CLI liest sie aus `/servers/pricing` und nennt nie die eine Abrechnungsart, während das Backend gleich die andere verwendet:

- **Monatlich im Voraus** (oo-api mit Monatsabrechnung): Der erste Monat wird bei der Erstellung des Servers berechnet, jeder weitere zu seinem Beginn von deinem Guthaben. Beim Zerstören wird der ungenutzte Teil des Monats erstattet.
- **12 Monate im Voraus** (das Backend davor): Das Jahr wird bei der Erstellung berechnet, und die Rückfrage sagt `$30 / month — $360.00 for 12 months, charged now`.

Mit dem Backend für Monatsabrechnung:

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

Der erste Monat wird bei der Erstellung des Servers berechnet. Bis wann er bezahlt ist, wird ausgegeben, sobald es den Server gibt. Jeder weitere Monat wird zu seinem Beginn von deinem Guthaben abgezogen. Dein Guthaben muss den ersten Monat decken, und auf dem Konto darf nichts offen sein. Reicht es nicht, stoppt der Befehl (noch vor der Rückfrage, wenn er es erkennen kann), und es wird nichts erstellt oder berechnet. Lässt sich der Rechner nicht erstellen, wird der Monat vollständig erstattet. Nur `--yes` überspringt die Rückfrage.

Der Rechner entsteht standardmäßig in **Sydney**, startet mit Ubuntu 24.04 und enthält den SSH-Schlüssel, der aus deiner Wiederherstellungsphrase abgeleitet ist. Sonst ist nichts installiert. Das erste `co deploy --to` richtet python, das venv, systemd und Caddy ein.

| Flag |  |
| --- | --- |
| `--machine e2-medium` | eine andere Größe. Liste und Preise kommen vom Backend |
| `--disk 200` | eine größere Festplatte in einer der Größen, die das Backend anbietet (20 GB sind enthalten) |
| `--region asia-southeast1` | an einem anderen Ort als Sydney bereitstellen |
| `--yes` | die Preisbestätigung überspringen |

Ein unbekanntes `--machine` listet auf, was es mit welchem Monatspreis gibt. Mit `co server new prod --machine list` siehst du also das Angebot. Die Größen `e2-standard-4` mit 16 GB und `e2-highmem-4` mit 32 GB sind für Agenten gedacht, die Browser oder Modelle ausführen.

Jede Region hat ihr eigenes Kontingent. In Sydney ist es nach 4 laufenden Servern erschöpft (eine Obergrenze von GCE für externe Adressen, nicht von uns). `--region` ist deshalb auch der Ausweg, wenn du sie erreichst:

```bash
co server new backup --region asia-southeast1
```

Beim Backend mit 12 Monaten im Voraus wird `--disk` abgelehnt statt ignoriert, und die Guthabenzeile zeigt, was nach der Abbuchung übrig ist.

## co server add

Registriert einen Rechner, den du schon hast. Angegeben wird ein **SSH-Ziel, keine Zugangsdaten**. Wir rufen `ssh` auf, dein SSH-Agent und `~/.ssh/config` erledigen also den Rest.

```bash
co server add pi --ssh pi@192.168.1.50
```

Danach läuft derselbe Code wie bei einem Server, den wir erstellt haben. Der einzige Unterschied: Ein von Hand registrierter Rechner hat keinen Hostnamen von uns, deshalb richtet das Deployment dort kein https ein.

## co server ls

Worauf du deployen kannst, abgeglichen mit dem, was dir **berechnet** wird.

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

Für jeden Server: der Monatspreis, bis wann er bezahlt ist (dann wird der nächste Monat berechnet) und was noch offen ist. Unter der Tabelle steht, ob dein Guthaben den nächsten Monat für alle zusammen deckt. Ein Server aus der alten 12-Monats-Laufzeit zeigt stattdessen `prepaid until <date>`.

Einen weiteren Server zu erstellen wird abgelehnt, solange ein Monat unbezahlt ist. Das nötige Guthaben ist der Monat für diesen Server plus je ein Monat für jeden Server, den du schon hast.

Kann dein Guthaben einen Monat nicht bezahlen, wird der Server ausgesetzt (gestoppt, die Festplatte bleibt) und gelöscht, wenn der Betrag offen bleibt. Bei einem Server mit offenem Betrag nennt `ls` das Datum, an dem er stoppt, und das Datum, an dem er gelöscht wird: das `unpaid_since` des Backends (das Ende des ältesten unbezahlten Monats) plus die Tage aus dessen Zeitplan `pricing.unpaid`. Ein fortgesetzter Server kommt mit einer neuen IP zurück. `ls` bemerkt, dass die Adresse nicht mehr zu deinem lokalen Eintrag passt, und gibt die Zeile mit `co server add` aus, die ihn aktualisiert.

`~/.co/servers.yaml` ist ein Zwischenspeicher, das Backend führt das Hauptbuch. Die Zeile, die nur das Backend liefern kann, **berechnet, hier nicht registriert**, steht für einen Server, den du bezahlst und den `co` dir sonst nie zeigen würde: auf einem anderen Laptop erstellt oder mit `co server forget` ausgetragen.

Bist du offline oder nicht angemeldet, fehlt die Spalte BILLING, und deine lokalen Ziele werden trotzdem aufgelistet. „Wir konnten nicht fragen“ und „du besitzt nichts“ sind verschiedene Antworten und werden nie vermischt.

## co server check

Eine Vorabprüfung, damit „auf meinem Rechner geht es nicht“ eine beantwortbare Aussage bleibt. Ubuntu 24.04, python 3.11+, systemd, genug Speicherplatz. Der Befehl nennt die Voraussetzung, die nicht erfüllt ist, statt nur einen allgemeinen Fehler zu melden.

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget oder destroy

Mit Absicht zwei Befehle, denn einer beendet die Abrechnung und der andere nicht.

|  | Was er macht | Der Rechner |
| --- | --- | --- |
| `co server forget prod` | entfernt den lokalen Eintrag | läuft weiter und kostet weiter |
| `co server destroy prod` | baut ihn ab | ist weg. Der ungenutzte Teil dieses Monats wird erstattet (alte 12-Monats-Laufzeit: der ungenutzte Teil des Jahres) |

Ein einzelnes „remove“ würde einen von zwei Fehlern bedeuten, je nachdem, was es tut: Du glaubst, nicht mehr zu zahlen, und zahlst weiter, oder du räumst deine Konfiguration auf und löschst die Produktion.

`destroy` verlangt, dass du **den Namen noch einmal eintippst**, nicht y/N, denn ein reflexhaftes „y“ ist genau der Weg zum zweiten Fehler. Bevor du tippst, sagt der Befehl, was erstattet wird. Danach gibt er den Betrag und die Gutschrift aus:

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

Wurde der laufende Monat eines Servers nie bezahlt (er ist in der Karenzzeit), gibt es nichts zu erstatten. Stattdessen schuldest du die Tage, die er lief. Der Befehl nennt den Gesamtbetrag, der dafür noch offen ist und beim nächsten Aufladen berechnet wird. Bei einem Server mit der alten 12-Monats-Laufzeit wird stattdessen der ungenutzte Teil des Jahres als Betrag erstattet: `$150.41 of $360.00 refunded`.

## co server invoice

Für jede monatliche Abbuchung und für den letzten angebrochenen Monat eines zerstörten Servers gibt es eine Rechnung.

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

Die Monate gelten in UTC und richten sich nach dem Rechnungsdatum. `--all` ohne `--month` meint diesen Monat. Jeder Betrag und jede Zeile stammt vom Backend, die CLI rechnet nichts zusammen. `--pdf` schreibt diesen Text auf A4-Seiten, jede Rechnung beginnt auf einer eigenen Seite, lange Zeilen werden umgebrochen. `--pdf` ohne Nummer oder Monat schreibt die einzige Rechnung, die ein Server hat, und rät nicht, wenn es mehrere gibt. `--pdf` und `--json` lassen sich nicht kombinieren, und `--all` nimmt keinen Servernamen.

Das PDF nutzt die eingebaute Schriftart Courier, die nur westeuropäischen Text darstellt (den Zeichensatz cp1252). Ein Rechnungsname oder eine Adresse in einer anderen Schrift, etwa Chinesisch, fehlt im PDF. Eine Zeile weist darauf hin, und an der Stelle steht die Kontoadresse. `co server invoice <name> <number>` gibt den vollständigen Text aus. Ein Backend, das noch 12 Monate im Voraus berechnet, stellt keine Serverrechnungen aus, und der Befehl sagt das.

## Was auf dem Server liegt

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

Pfade aus der `.gitignore` in der obersten Ebene des Projekts bleiben ebenfalls erhalten. Nutz das für Verzeichnisse, die zur Laufzeit im Projekt entstehen, etwa `work/` oder `state/`.

`systemctl` leistet, wofür der Container da war: `Restart=always` für den Neustart nach einem Absturz, `enable` für den Start beim Hochfahren, journald für die Logs.

## Siehe auch

- [deploy.md](../network/deploy.md): die drei Wege zu deployen
- [host.md](../network/host.md): was `host()` macht
