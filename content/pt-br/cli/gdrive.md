---
title: "CLI do Google Drive: CLI gdrive para arquivos grandes | ConnectOnion"
description: "Uma CLI do Google Drive (CLI gdrive) para enviar e baixar arquivos grandes. O co gdrive get retoma o download após uma interrupção. Os arquivos ficam em disco, fora do payload MCP e da janela de contexto do modelo."
heading: "CLI do Google Drive (`co gdrive`)"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

O `co gdrive` é uma CLI do Google Drive, também chamada de CLI gdrive: liste, busque, baixe e envie arquivos do Drive pelo terminal. É o mesmo acesso ao Drive que seus agentes têm com a [ferramenta GDrive](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md), em forma de comando.

A CLI lê e grava o arquivo local diretamente, então um envio ou download grande não é limitado por um payload MCP nem pela janela de contexto de um modelo. `co gdrive get` grava o arquivo em disco à medida que ele chega e retoma após uma interrupção. `co gdrive put` envia a partir do arquivo local com o protocolo de upload retomável do Drive.

A implementação da 1.8.4 usa as configurações globais por padrão. Selecione um projeto com `co --env-file /absolute/project/.env gdrive list`; veja [seleção de ambiente](environment.md).

## Início rápido

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

Cada resultado imprime um próximo comando, inclusive quando a saída vai para um pipe.

## Configuração

O `co gdrive` precisa de uma conta do Google conectada com o escopo do Drive:

```bash
co auth google
```

O Drive foi acrescentado aos escopos pedidos **depois** do Gmail e do Calendar. Se você autorizou antes disso, execute `co auth google` mais uma vez: renovar um token não amplia os escopos, então um token antigo tem tudo, menos o Drive. Se isso acontecer, o comando avisa exatamente assim.

## Comandos

### `co gdrive`: arquivos recentes

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

Cada listagem ou busca imprime um token congelado. Os números exigem `--listing <listing-id>` em get, info e rm; IDs completos dispensam o cache. Os tokens ficam vinculados à conta confirmada pelo Drive e à família de arquivos, expiram depois de 15 minutos e guardam no máximo 128 listas. Listagens simultâneas ou vazias não alteram linhas anteriores. Os caches antigos de última lista e os números sozinhos agora falham, em vez de selecionar um arquivo que pode ser outro.

Os arquivos que estão na lixeira ficam de fora.

### `co gdrive search <query>`: busca pelo nome

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

Um detalhe que vale conhecer: o Drive compara **prefixos de palavras, não qualquer trecho**. Em um arquivo chamado `HelloWorld`, buscar `Hello` encontra e `World` não. Esse é o comportamento da API, não nosso.

### `co gdrive info <full-file-id>`: inspecionar sem baixar

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

Devolve a conta confirmada pelo provedor, o ID resolvido do arquivo, nome, tipo MIME, data de modificação, link web, `raw_size` (null quando desconhecido), tipo e sufixo de exportação e o tamanho da exportação, desconhecido. Use um ID completo ou uma linha com o `--listing <listing-id>` de list/search. O JSON usa o esquema 1, com status, complete, data, error e next_command. O código de saída 0 significa que a inspeção terminou, 1 é uma falha operacional e 2 é sintaxe inválida. A resolução de atalhos é limitada a 20 entradas; ciclos, destinos ausentes e itens na lixeira falham. A inspeção não baixa bytes nem altera o compartilhamento. O acesso do destinatário ao link continua sem verificação. A integração com o Gmail verifica se o Drive e o Gmail confirmam a mesma conta antes de ler a origem de um anexo.

### `co gdrive get <#>`: baixar

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Google Docs, Sheets e Slides não têm bytes de arquivo próprios, então são **exportados** no download e recebem a extensão correspondente:

| No Drive | É baixado como |
| --- | --- |
| Google Doc | Markdown (`.md`) |
| Google Sheet | CSV (`.csv`, primeira aba) |
| Google Slides | PDF (`.pdf`) |
| Google Drawing | PDF (`.pdf`) |

Todo o resto é baixado byte a byte. Pastas e formulários do Forms não têm nenhum formato de exportação: o comando falha em vez de gravar um arquivo quebrado. Atalhos levam ao item para o qual apontam.

Um arquivo com bytes próprios, como um vídeo, vai para o disco à medida que chega:

- Ele é gravado em `NAME.part` e só é renomeado para `NAME` quando o tamanho e o md5 coincidem com os que o Drive informa. Um `.part` que não coincide é removido, e o comando avisa.
- A cada 5 segundos, uma linha no stderr mostra os bytes recebidos até o momento, a taxa e o tempo restante (`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`); stdout fica só com o resultado. `--quiet` desliga essas linhas.
- Foi interrompido ou encerrado? Execute o mesmo comando de novo: ele encontra o `.part` e pede ao Drive só o que falta (`Range`).
- Depois de 60 segundos sem dados, ou se a conexão cair, ele reconecta a partir do que está no disco, até 5 vezes seguidas. Então para com código de saída 1, diz onde está o `.part` e imprime o comando que retoma o download.

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

Um arquivo existente nunca é substituído: se o nome já estiver em uso (ou for um link simbólico), o download é salvo como `name-1.ext`, `name-2.ext`, … e o caminho impresso mostra qual. Só o último segmento de um nome do Drive é usado, então um arquivo compartilhado como `../../.zshrc` vai para a sua pasta `--to` como `.zshrc`.

Para anexar um arquivo do Drive diretamente a um rascunho ainda não enviado do Gmail, mantenha a listagem atual do Drive e use o número da linha:

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

A primeira forma lê o arquivo para o rascunho do Gmail sem gravar uma cópia local. A forma com link não altera nem o conteúdo do Drive nem as permissões de compartilhamento.

### `co gdrive list --all`: todos os arquivos, com somas de verificação

`co gdrive list` mostra os 20 arquivos mais recentes. Com `--all`, ele percorre as páginas até o fim, e os filtros restringem o resultado: `--type video` (ou image, audio, pdf, folder, doc, sheet, slides ou um tipo MIME), `--in <folder-id>` para uma única pasta e `--mine` para os arquivos que pertencem a esta conta. `--json` imprime um objeto por arquivo, com `md5`, `sha256` e `owned_by_me` sempre que o Drive os tem; `co gdrive info` também os inclui.

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>`: já está no Drive?

Antes de excluir cópias locais, verifique cada uma. Um arquivo está `on_drive` quando esta conta é dona de um arquivo do Drive com o mesmo nome, tamanho e md5. É `shared_copy` quando os mesmos bytes só existem no arquivo de outra pessoa, que some se ela o excluir, então não serve de backup. É `differs` quando um arquivo com esse nome tem outros bytes, e `missing` nos demais casos. O comando só lê e sai com 0 somente quando todos os arquivos estão `on_drive`.

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>` e `co gdrive access <id>`: compartilhamento

`share` dá acesso imediato a um arquivo ou pasta para uma pessoa, como `reader` (o padrão), `commenter` ou `writer`. O Drive envia um e-mail a ela, a menos que você use `--no-notify`. `access` lista quem pode abrir o item e só lê.

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>`: enviar

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

Envia o arquivo para a raiz do seu Drive e imprime o link. O comando lê o arquivo local e o envia com o protocolo de upload retomável do Drive, então um envio grande não é limitado por um payload MCP nem pela janela de contexto de um modelo.

### `co gdrive rm <#>`: mover para a lixeira

```bash
co gdrive rm 3 --listing <listing-id>
```

Move o arquivo para a lixeira do Drive. Ele **não** é excluído de forma permanente: se foi um engano, restaure-o em drive.google.com.

## Uso com pipes

Em um terminal, você vê uma tabela do Rich com colunas truncadas. Quando a saída vai para um pipe, cada arquivo é uma linha separada por tabulações com `name`, `type`, `size`, o **ID completo do arquivo** e o **número da linha** usado por `get`. As quatro colunas originais mantêm suas posições; o número da linha é a quinta coluna:

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

Esses comandos também imprimem uma última linha com uma dica, que não é uma linha de arquivo. Se você processa as linhas, filtre antes as que têm cinco campos separados por tabulações:

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

A dica traz um ID completo. Os números de linha continuam na quinta coluna e exigem o token de listagem impresso. Filtre as linhas de metadados e de dica ao processar linhas separadas por tabulações.

## Usar com um agente

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

Ou chame diretamente:

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## Solução de problemas

| Saída / resultado | Comando de recuperação |
| --- | --- |
| 0, resultados de listagem ou busca | `co gdrive get <full-file-id>` |
| 0, busca vazia | `co gdrive list` |
| 1, permissão ausente | `co auth google` |
| 1, linha desconhecida ou cache ilegível | `co gdrive list` |
| 1, o arquivo a enviar não existe | `co gdrive put <path to an existing file>` |
| 1, falha do provedor, da conexão ou de E/S local | `co gdrive list` |
| 2, falta o argumento do download | `co gdrive get --help` |

O corpo dos erros do provedor é omitido. Perder a resposta de um envio não prova que ele falhou. Confira a listagem mais recente antes de enviar de novo, para evitar duplicatas. O comando de recuperação impresso continua visível em pipes.

- **"Google account not connected"** → execute `co auth google`.
- **"Google Drive permission missing"** → seu token é anterior ao suporte ao Drive; execute `co auth google` de novo para renovar o consentimento.
- **`No file #N in your last listing`** → o número está fora do intervalo ou a listagem mudou; execute `co gdrive` para atualizar a numeração.
- **Uma busca não encontra algo que você vê no Drive** → o Drive compara prefixos de palavras, não trechos. Tente o começo de uma palavra do nome.

## Perguntas frequentes

### O `co gdrive` é uma CLI do Google Drive?

Sim. O `co gdrive` é a CLI do Google Drive, ou CLI gdrive, do ConnectOnion. Depois de `co auth google`, você pode buscar, baixar e enviar pelo terminal ou deixar o Claude Code ou o Codex executar os mesmos comandos.

### Esta CLI gdrive consegue enviar e baixar arquivos grandes?

Sim. `co gdrive get` transmite o arquivo para o disco, grava um arquivo `.part`, retoma com Range após uma interrupção, tenta de novo quando a transferência trava e confere o tamanho e o md5 antes de renomear. `co gdrive put` envia a partir do arquivo local com o protocolo de upload retomável do Drive.

### Por que usar a CLI em vez de colocar o arquivo no contexto do modelo?

A CLI lê e grava o arquivo local. Os bytes do arquivo não precisam passar por um payload MCP nem ocupar a janela de contexto de um modelo, então um envio ou download grande não fica preso a esses limites.

## Veja também

- [`co gmail`](/cli/gmail): o mesmo formato para a sua caixa de e-mail do Gmail
- [Integração com o Google](../integrations/google.md): os escopos OAuth pedidos
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
