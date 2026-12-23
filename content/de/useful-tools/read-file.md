---
title: "read_file: PDF, Word, Bilder und Audio lesen | ConnectOnion"
description: "Ein Tool zum Kopieren, das jede Datei liest (Text, Bilder, PDF, PowerPoint, Word, Audio, Video) und den ausgelesenen Inhalt an den Agenten gibt."
heading: "read_file"
lead: "Ein Tool zum Kopieren, das jede Datei liest (Text, Bilder, PDF, PowerPoint, Word, Audio, Video) und den ausgelesenen Inhalt an den Agenten gibt."
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

Gib einen Dateipfad an, und du bekommst den Inhalt zurück. Der Agent entscheidet, was er damit macht. Bilder gelangen sogar in den Vision-Eingang des Modells, sodass es sie *sehen* und beschreiben kann.

## Schnellstart

`read_file` ist ein Tool zum Kopieren und wird nicht aus dem Paket importiert. Kopiere es in dein Projekt:

```bash
co copy read_file        # → ./tools/read_file.py
```

Übergib es deinem Agenten. Füge das Plugin [image_result_formatter](/useful-plugins/image-result-formatter) hinzu, damit Bilder beim Vision-Modell ankommen:

```python
from connectonion import Agent
from connectonion.useful_plugins import image_result_formatter
from tools.read_file import read_file

agent = Agent(
    "assistant",
    tools=[read_file],
    plugins=[image_result_formatter],   # required so images reach the vision model
)

agent.input("What's in report.pdf?")
agent.input("Describe diagram.png")     # the model actually sees the image
```

## Unterstützte Formate

Ein Tool, das nach der Dateiendung entscheidet:

| Endung | Rückgabe |
| --- | --- |
| .txt .md .csv .json .tex + Code | der Text der Datei, unverändert (UTF-8 oder GB18030 für Chinesisch) |
| .png .jpg .jpeg .gif .webp | eine `data:image/…;base64,…`-URL, die das Vision-Modell sieht |
| .pdf | ausgelesener Text, ein Abschnitt pro Seite |
| .pptx | der Text jeder Folie |
| .docx | der Text des Dokuments |
| .mp3 .wav .m4a … (Audio) | ein Transkript (über `transcribe()`) |
| .mp4 .mov .mkv … (Video) | ein Transkript der **Tonspur** (ffmpeg → `transcribe()`) |

Alte binäre Formate (`.ppt` / `.doc`), gescannte PDFs ohne Text und ein fehlendes `ffmpeg` geben einen String `Error: …` zurück, der sagt, was zu tun ist. Bei Videos wird nur der Ton gelesen. Eine stumme Bildschirmaufnahme enthält nichts zum Transkribieren.

### Ersetzt das eingebaute read_file

Dieses Tool heißt genauso wie der schlanke eingebaute Textleser `read_file` in [FileTools](/useful-tools/file-tools) (Text + Zeilennummern). Kopiere dieses hier in dein Projekt, wenn du die aufwendigeren Formate brauchst. Übergib entweder das eine oder das andere, nicht beide.

## So gelangen Bilder zum Vision-Modell

Beim Lesen eines Bildes macht das Tool **weder** Texterkennung **noch** eine Bildbeschreibung. `read_file` liefert nur die *Daten* des Bildes. Ein eigenes Plugin macht daraus etwas, das das Modell wirklich sehen kann:

```text
read_file("diagram.png")
      │  returns  "data:image/png;base64,iVBORw0KGgo…"   (raw image bytes, base64)
      ▼
tool result  →  a normal text tool-message in the conversation
      ▼
image_result_formatter plugin        (runs on the after_tools event)
      │  1. detects the  data:image/…;base64,…  URL in the result
      │  2. uploads the bytes to oo-api → gets back a short /img URL
      │  3. replaces the tool message with a short placeholder
      │  4. inserts a user message: { "type": "image_url", "image_url": {"url": "…/img/…"} }
      ▼
next LLM call  →  the model SEES the image (vision), not base64 text
```

In den Nachrichtenverlauf gelangt nur die `/img`-URL von etwa 70 Byte, nie das base64. Screenshots blähen also weder den erneut gesendeten Kontext noch die Sitzungslogs auf. Der Upload braucht `OPENONION_API_KEY` (richtet `co init` ein). oo-api speichert die Daten und stellt sie beim Aufruf passend für den jeweiligen Anbieter bereit (z. B. direkt eingebettet für Gemini, das keine URLs abrufen kann).

**Warum ein Plugin und nicht read_file selbst?** Der Rückgabewert eines Tools kann nur zu einer Tool-Nachricht mit *Text* werden. Um ein Bild in die Unterhaltung zu bringen, muss die Nachrichtenliste geändert werden, und das ist nur beim Event `after_tools` sicher. Deshalb übernimmt es ein Plugin. Denselben Weg nehmen auch Browser-Screenshots.

**Die Folge:** Bilder erreichen das Modell nur, wenn der Agent das Plugin [image_result_formatter](/useful-plugins/image-result-formatter) hat. Die Vorlage `minimal` schaltet es standardmäßig ein, ein einfaches `Agent(...)` nicht. Ergänze dort `plugins=[image_result_formatter]`.

## Abhängigkeiten

Die Python-Pakete kommen mit connectonion (keine verzögerten Importe, keine Ausweichlösungen für „Paket fehlt“, es sind echte Abhängigkeiten):

- `pypdf`: Text aus PDFs
- `python-pptx`: Text aus PowerPoint-Folien
- `python-docx`: Text aus Word-Dokumenten
- `charset-normalizer`: Erkennung der Textkodierung

Systemwerkzeug: **ffmpeg** im `PATH`, nur für Video (kein pip-Paket, sondern `brew install ffmpeg` / `apt install ffmpeg`). Die Transkription von Audio und Video nutzt `transcribe()` auf Basis von Gemini und braucht `co auth` (einen verwalteten Schlüssel). Für Audio ist kein ffmpeg nötig.

## Siehe auch

- [image_result_formatter](/useful-plugins/image-result-formatter): macht aus der Data-URL ein echtes Bild, das das Vision-Modell sieht
- [FileTools](/useful-tools/file-tools): das eingebaute, schlanke read_file für Text (Zeilennummern, erst lesen, dann bearbeiten)
