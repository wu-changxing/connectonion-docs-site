---
title: "read_file : lire PDF, Word, images et audio par IA | ConnectOnion"
description: "Un seul outil à copier qui lit n’importe quel fichier (texte, images, PDF, PowerPoint, Word, audio, vidéo) et transmet le contenu extrait à l’agent."
heading: "read_file"
lead: "Un seul outil à copier qui lit n’importe quel fichier (texte, images, PDF, PowerPoint, Word, audio, vidéo) et transmet le contenu extrait à l’agent."
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

Donnez-lui un chemin de fichier et récupérez son contenu : c’est l’agent qui décide quoi en faire. Les images entrent même dans la vision du modèle, qui peut donc les *voir* et les décrire.

## Démarrage rapide

`read_file` est un outil à copier : il ne s’importe pas depuis le paquet. Copiez-le dans votre projet :

```bash
co copy read_file        # → ./tools/read_file.py
```

Passez-le à votre agent. Ajoutez le plugin [image_result_formatter](/useful-plugins/image-result-formatter) pour que les images atteignent le modèle de vision :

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

## Formats pris en charge

Un seul outil, qui s’adapte à l’extension du fichier :

| Extension | Renvoie |
| --- | --- |
| .txt .md .csv .json .tex + code | le texte du fichier, tel quel (UTF-8, ou GB18030 pour le chinois) |
| .png .jpg .jpeg .gif .webp | une URL `data:image/…;base64,…` que voit le modèle de vision |
| .pdf | le texte extrait, une section par page |
| .pptx | le texte de chaque diapositive |
| .docx | le texte du document |
| .mp3 .wav .m4a … (audio) | une transcription (via `transcribe()`) |
| .mp4 .mov .mkv … (vidéo) | une transcription de la piste **audio** (ffmpeg → `transcribe()`) |

Les anciens formats binaires `.ppt` / `.doc`, les PDF scannés (sans texte) et l’absence de `ffmpeg` renvoient une chaîne `Error: …` qui dit quoi faire. Pour une vidéo, seul l’audio est lu : un enregistrement d’écran muet n’a rien à transcrire.

### Remplace le read_file intégré

Cet outil porte le même nom, `read_file`, que le lecteur de texte léger intégré à [FileTools](/useful-tools/file-tools) (texte + numéros de ligne). Copiez celui-ci quand vous avez besoin des formats plus lourds, et passez l’un ou l’autre, pas les deux.

## Comment les images atteignent le modèle de vision

Quand il lit une image, l’outil ne fait **pas** d’OCR ni de légende. `read_file` produit seulement les *données* de l’image ; un plugin distinct les transforme en quelque chose que le modèle peut réellement voir :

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

Seule l’URL `/img` d’environ 70 octets entre dans l’historique des messages, jamais le base64 : les captures d’écran n’alourdissent donc ni le contexte rejoué ni les logs de session. L’envoi nécessite `OPENONION_API_KEY` (configurée par `co init`) ; oo-api stocke les octets et les fournit à chaque fournisseur sous la bonne forme au moment de l’appel (par exemple directement dans la requête pour Gemini, qui ne peut pas récupérer d’URL).

**Pourquoi un plugin, et pas read_file lui-même ?** La valeur renvoyée par un outil ne peut devenir qu’un message d’outil *texte*. Placer une image dans la conversation suppose de modifier la liste des messages, ce qui n’est sûr que lors de l’événement `after_tools` : c’est donc un plugin qui s’en charge. Les captures d’écran du navigateur suivent le même chemin.

**Conséquence :** les images n’atteignent le modèle que si l’agent a le plugin [image_result_formatter](/useful-plugins/image-result-formatter). Le modèle de projet `minimal` l’active par défaut ; un simple `Agent(...)` ne le fait pas : ajoutez `plugins=[image_result_formatter]`.

## Dépendances

Les paquets Python sont livrés avec connectonion (pas d’imports différés, pas de solution de repli « paquet manquant » : ce sont de vraies dépendances) :

- `pypdf` — texte des PDF
- `python-pptx` — texte des diapositives PowerPoint
- `python-docx` — texte des documents Word
- `charset-normalizer` — détection de l’encodage du texte

Outil système : **ffmpeg** dans le `PATH`, pour la vidéo uniquement (ce n’est pas un paquet pip : `brew install ffmpeg` / `apt install ffmpeg`). La transcription audio et vidéo utilise `transcribe()`, basé sur Gemini, qui nécessite `co auth` (une clé gérée) ; l’audio n’a pas besoin de ffmpeg.

## Voir aussi

- [image_result_formatter](/useful-plugins/image-result-formatter) — transforme la data URL de l’image en une vraie image que voit le modèle de vision
- [FileTools](/useful-tools/file-tools) — le read_file léger intégré, pour le texte (numéros de ligne, lecture obligatoire avant modification)
