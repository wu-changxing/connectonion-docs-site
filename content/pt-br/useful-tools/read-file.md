---
title: "read_file: ler PDF, Word, imagem e áudio com agentes | ConnectOnion"
description: "Uma ferramenta que você pode copiar e que lê qualquer arquivo (texto, imagens, PDF, PowerPoint, Word, áudio, vídeo) e entrega o conteúdo extraído ao agente."
heading: "read_file"
lead: "Uma ferramenta que você pode copiar e que lê qualquer arquivo (texto, imagens, PDF, PowerPoint, Word, áudio, vídeo) e entrega o conteúdo extraído ao agente."
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

Aponte para o caminho de um arquivo e receba o conteúdo de volta: o agente decide o que fazer com ele. As imagens chegam até a visão do modelo, então ele consegue *ver* e descrever cada uma.

## Início rápido

`read_file` é uma ferramenta para copiar: ela não é importada do pacote. Copie para o seu projeto:

```bash
co copy read_file        # → ./tools/read_file.py
```

Passe para o seu agente. Adicione o plugin [image_result_formatter](/useful-plugins/image-result-formatter) para que as imagens cheguem ao modelo de visão:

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

## Formatos aceitos

Uma só ferramenta, que age conforme a extensão do arquivo:

| Extensão | Retorna |
| --- | --- |
| .txt .md .csv .json .tex + código | o texto do arquivo, como está (UTF-8, ou GB18030 para chinês) |
| .png .jpg .jpeg .gif .webp | uma URL `data:image/…;base64,…` que o modelo de visão enxerga |
| .pdf | texto extraído, uma seção por página |
| .pptx | o texto de cada slide |
| .docx | o texto do documento |
| .mp3 .wav .m4a … (áudio) | uma transcrição (via `transcribe()`) |
| .mp4 .mov .mkv … (vídeo) | uma transcrição da faixa de **áudio** (ffmpeg → `transcribe()`) |

Arquivos binários antigos `.ppt` / `.doc`, PDFs digitalizados (sem texto) e a falta do `ffmpeg` retornam uma string `Error: …` que diz o que fazer. No vídeo, só o áudio é lido: uma gravação de tela sem som não tem nada para transcrever.

### Substitui o read_file integrado

Esta ferramenta tem o mesmo nome, `read_file`, do leitor de texto leve integrado ao [FileTools](/useful-tools/file-tools) (texto + números de linha). Copie esta quando precisar dos formatos mais pesados, e passe uma ou outra, não as duas.

## Como as imagens chegam ao modelo de visão

Ler uma imagem **não** significa que a ferramenta faz OCR ou gera legendas. `read_file` só produz os *dados* da imagem; um plugin separado os transforma em algo que o modelo consegue realmente ver:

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

Só a URL `/img` de ~70 bytes entra no histórico de mensagens, nunca o base64, então as capturas de tela não incham o contexto reenviado nem os logs da sessão. O upload precisa de `OPENONION_API_KEY` (configurada por `co init`); o oo-api guarda os bytes e os prepara para cada provedor na hora da chamada (por exemplo, embute as imagens para o Gemini, que não consegue buscar URLs).

**Por que um plugin, e não o próprio read_file?** O valor de retorno de uma ferramenta só pode virar uma mensagem de ferramenta de *texto*. Colocar uma imagem na conversa significa modificar a lista de mensagens, o que só é seguro no evento `after_tools`, então um plugin faz isso. É o mesmo caminho usado pelas capturas de tela do navegador.

**Consequência:** as imagens só chegam ao modelo se o agente tiver o plugin [image_result_formatter](/useful-plugins/image-result-formatter). O modelo de projeto `minimal` o ativa por padrão; um `Agent(...)` puro, não: adicione `plugins=[image_result_formatter]`.

## Dependências

Os pacotes Python vêm com o connectonion (sem importações tardias, sem alternativas de "pacote ausente": são dependências de verdade):

- `pypdf`: texto de PDF
- `python-pptx`: texto de slides do PowerPoint
- `python-docx`: texto de documentos do Word
- `charset-normalizer`: detecção da codificação do texto

Ferramenta do sistema: **ffmpeg** no `PATH`, só para vídeo (não é um pacote pip: `brew install ffmpeg` / `apt install ffmpeg`). A transcrição de áudio e vídeo usa o `transcribe()` baseado no Gemini, que precisa de `co auth` (uma chave gerenciada); o áudio não precisa do ffmpeg.

## Veja também

- [image_result_formatter](/useful-plugins/image-result-formatter): transforma a data URL em uma imagem real, que o modelo de visão enxerga
- [FileTools](/useful-tools/file-tools): o read_file leve e integrado, só para texto (números de linha, leitura antes da edição)
