---
title: "CLI do Gmail para Claude Code, Codex e scripts (co gmail) | ConnectOnion"
description: "Uma CLI do Gmail sem projeto no Google Cloud para configurar. Leia, busque, crie rascunhos, envie e responda pelo terminal ou deixe o Claude Code ou o Codex fazer isso."
heading: "CLI do Gmail (`co gmail`)"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

Envie e leia e-mails da sua conta do Gmail direto no terminal: o mesmo acesso à API do Gmail que seus agentes têm com a [ferramenta do Gmail](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md), em forma de comando.

## Início rápido

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Use a linha que corresponde ao seu rascunho; `create` imprime o ID completo dele, mas não o coloca na linha 1. Você pode usar esse ID diretamente, sem listar de novo.

## Configuração

`co gmail` precisa de uma conta do Google conectada:

```bash
co auth google
```

Isto abre o fluxo OAuth do Google e salva as credenciais `GOOGLE_*` (token de acesso, token de atualização, escopos, e-mail) no arquivo env selecionado: por padrão, o `~/.co/keys.env` global. Use `co --env-file /absolute/project/.env auth google` para selecionar outro arquivo explicitamente. Os tokens se renovam sozinhos: o token de acesso é renovado no início de cada comando, então você autoriza uma única vez. Criar e editar rascunhos precisa do escopo `gmail.modify`; reconecte se um token mais antigo não o tiver.

Veja os escopos pedidos em [Integração com o Google](../integrations/google.md).

## Comparação com outras ferramentas de Gmail para a linha de comando

O `co gmail` não precisa de projeto no Google Cloud nem de senha de app: você faz login no Google uma vez, no navegador. As outras ferramentas da tabela precisam de um projeto, de uma senha de app ou de um token que você fornece.

| Ferramenta | Lê e-mails | O que preparar antes | Escolha quando |
| --- | --- | --- | --- |
| `co gmail` | Sim | `co auth google`, no navegador | Você quer o Gmail no terminal, ou no Claude Code ou Codex, e revisar um rascunho antes do envio |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli), a CLI oficial do Google Workspace | Sim | Um projeto no Google Cloud e um cliente OAuth | Você quer a ferramenta do próprio Google |
| [`gog`](https://github.com/openclaw/gogcli) | Sim | Um projeto no Google Cloud e um cliente OAuth para computador | Você quer um só comando para quase todo o Google Workspace, com um modo somente leitura |
| [Himalaya](https://github.com/pimalaya/himalaya) | Sim | Uma senha de app, ou um token de outro programa | Você também lê e-mails de outros provedores, por IMAP, JMAP ou Microsoft Graph |
| [`msmtp`](https://marlam.de/msmtp/) | Não, só envia | Uma senha de app, ou um token OAuth | Um servidor ou um script só precisa enviar e-mails |

Uma senha de app só funciona em uma conta com a verificação em duas etapas, e o Google diz que [senhas de app não são recomendadas](https://support.google.com/accounts/answer/185833).

As outras ferramentas são descritas com base na própria documentação delas, consultada em 1º de janeiro de 2027.

## Comandos

### `co gmail`: mostrar a caixa de entrada

Sem subcomando, imprime seus e-mails mais recentes. É o mesmo que `co gmail inbox`.

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

Toda listagem imprime um token `Listing:`. Um número precisa desse token, por exemplo `co gmail read 3 --listing <listing-id>`. IDs completos não precisam de token. As listagens ficam congeladas por 15 minutos e vinculadas à conta confirmada pelo provedor. Abrir outra listagem da caixa de entrada, de busca, de enviados ou vazia não muda uma linha anterior. Até 128 listagens são mantidas; as expiradas, descartadas, corrompidas ou que não correspondem ao pedido falham com código de saída 1. Liste de novo ou use um ID completo. Os caches antigos de última listagem são ignorados; números sozinhos agora falham em vez de escolher uma mensagem ambígua.

Um ● verde marca as não lidas.

### `co gmail read <#>`: ler um e-mail

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

Imprime os cabeçalhos em um painel e o corpo abaixo. O estado de não lida é preservado por padrão; `--mark-read` opta por mudá-lo, com `gmail.modify` ou a permissão de e-mail completo. Uma permissão que se sabe ser somente leitura sai com código 1; quando faltam metadados locais de escopo, o provedor decide. O comando nunca informa sucesso quando a ação pedida de marcar como lida falhou.

### `co gmail reply <#> <message>`: responder

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

Com encadeamento: a resposta volta para a conversa original. Uma mensagem `-` lê o corpo do stdin.

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`, `--bcc` e `--attach/-a` (podem se repetir) funcionam como em `co gmail send`, e a resposta fica na própria thread. Um arquivo ausente sai com código `1` antes que qualquer coisa seja enviada.
- `--all` mantém também os To e Cc originais. Seus próprios endereços são retirados, assim como quem aparecer duas vezes.
- `--draft` salva a resposta sem enviar, na mesma thread (threadId, `In-Reply-To`, `References`), e imprime o id do rascunho. O Gmail salva a resposta com todos os anexos em um único rascunho. Se um anexo local não passar na validação, o comando sai antes de criar o rascunho. Depois, `co gmail draft attach`, `review` e `send` trabalham nele, e ele continua na thread.
- Não existe `--at`. A API do Gmail não tem envio agendado, então, até que exista a retenção no servidor (#934), `--draft` é a forma de segurar uma resposta antes que ela saia.

### `co gmail draft`: montar e revisar uma mensagem não enviada

O fluxo de rascunho é o caminho seguro quando há anexos ou arquivos do Drive. Criar, anexar, remover, substituir e ver a prévia não enviam e-mail. `draft review` é a revisão final canônica; `preview` continua como comando de inspeção para quem já o usa. O envio exige o token dessa revisão exata ou a confirmação em um terminal real, cujo padrão é Não. Um `yes` vindo de um pipe não serve como aprovação.

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Os números de rascunho usam o `--listing <listing-id>` do `co gmail draft list` e as mesmas regras de conta e validade das mensagens. Tokens de mensagens não servem para rascunhos. Um ID completo de rascunho do Gmail funciona sem listagem. Os números de anexo vêm do `draft preview` e continuam se referindo ao manifesto de anexos atual desse rascunho. Criar um rascunho imprime o ID dele e não altera nenhuma listagem congelada. O cache, que guarda só IDs, fica em `gmail-listings/`, no diretório global de configuração; ele armazena um digest da conta, não o endereço dela nem o conteúdo das mensagens. Responder não, encerrar a entrada ou interromper o prompt de confirmação mantém o rascunho, sai com código 1 e imprime de novo o comando de revisão.

Use arquivos locais ou do Drive sem antes copiar o conteúdo do Drive para o disco:

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google Docs, Sheets, Slides e Drawings são exportados nos mesmos formatos do `co gdrive get`. Um link do Drive não muda as permissões de compartilhamento do arquivo; o destinatário ainda precisa ter acesso. O tamanho somado dos anexos decodificados deve ser de no máximo 25.000.000 bytes; o MIME final precisa caber em 35.000.000 bytes. São MB decimais, o que preserva a constante que o SDK já usava. `review --json` inclui a conta, From, To/Cc/Bcc, o corpo e o digest, os IDs do rascunho e da thread, o manifesto das fontes, os tamanhos por arquivo e somados, os tamanhos do MIME final e em base64, os limites, os avisos e o token de revisão. O campo `items` reúne primeiro os arquivos e depois os links gerenciados. O `attachments` antigo mantém o formato só com arquivos. Tamanhos desconhecidos de links são `null`.

Os registros gerenciados do Drive vão e voltam dentro do MIME do provedor; URLs quaisquer no corpo nunca viram itens gerenciados. Os links mantêm o compartilhamento inalterado e o acesso do destinatário não verificado. Para editar separadamente o texto de um link gerenciado, é preciso remover ou substituir esse item. Edições comuns mudam o token de revisão. Os metadados de origem são removidos da mensagem enviada depois de entrarem no hash da revisão.

O envio busca o rascunho de novo e recusa qualquer token alterado; depois, fornece o MIME exato que foi revisado, com o ID do rascunho, em uma única solicitação `drafts.send` do Gmail. Uma edição tardia no provedor não pode trocar os bytes enviados, embora consumir o rascunho possa descartar essa edição. O Gmail não oferece compare-and-swap para edições de rascunho; evite edições simultâneas. A verificação prévia de criação e atualização recusa fontes inválidas ou MIME grande demais antes da gravação no provedor. Perder a resposta de uma atualização do provedor ainda pode significar que a atualização foi concluída; inspecione o rascunho antes de tentar de novo.

Antes da submissão, um marcador privado de envio, restrito à conta e ao rascunho, é gravado no diretório global `gmail-send-attempts/`. Ele guarda hashes e IDs de comprovante, nunca o conteúdo da mensagem. Diante de uma resposta ambígua, outro comando de envio confere primeiro o Message-ID determinístico. O Gmail pode reescrever esse cabeçalho, então as novas tentativas também levam `X-ConnectOnion-Send-Attempt` no MIME revisado. Se o Message-ID não for encontrado, a recuperação inspeciona no máximo 100 registros de metadados de mensagens enviadas desde cinco minutos antes da submissão e exige exatamente um cabeçalho de tentativa correspondente. Uma página a mais de resultados, um marcador duplicado ou a falta de correspondência deixam o resultado incerto; nada é reenviado. Registros de tentativas mais antigos, sem esse cabeçalho, continuam protegidos, mas não podem usar a alternativa. Não remova esse registro para forçar uma nova tentativa. Um comprovante confirmado pode ser retornado mesmo depois de o Gmail ter removido o rascunho. Recusas HTTP explícitas permitem uma tentativa posterior intencional. Isto é uma proteção local contra repetição, não uma garantia de envio único do Gmail entre outros clientes ou computadores. O comportamento atual de envio e resposta em um só passo continua separado.

O script de aceitação ao vivo confere o conteúdo armazenado no provedor e informa separadamente se o marcador (label) da caixa de entrada foi observado; o roteamento da caixa de e-mail não muda o comprovante de envio, e isso não é uma prova independente de entrega por SMTP.

### `co gmail send <to> <subject> <message>`: enviar na hora

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

Os destinatários são separados por vírgulas. `--cc` e `--bcc` aceitam o mesmo formato. Uma mensagem `-` lê o corpo do stdin. Repita `-a`/`--attach` para anexar vários arquivos; o tamanho somado deve ser de no máximo 25 MB. Como é a pessoa que opera quem escolhe explicitamente esses caminhos, a CLI pode anexar um arquivo de fora do projeto atual. As ferramentas `Gmail()` usadas por agentes continuam limitadas aos arquivos do projeto.

Este comando envia na hora e existe por compatibilidade e para automação. Use `co gmail draft` quando uma pessoa deve conferir os destinatários, o corpo e o manifesto de anexos antes da entrega.

### `co gmail sent`: enviados recentes

```bash
co gmail sent
co gmail sent -n 25
```

Listagem somente leitura, com os IDs completos das mensagens e o próprio token de listagem congelada. Leia uma mensagem enviada diretamente pelo ID ou use a linha dela com esse token. Listagens anteriores da caixa de entrada e de busca mantêm as linhas originais.

### `co gmail search <query>`: buscar

Aceita a sintaxe de busca completa do Gmail, não só palavras simples:

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

Os resultados da busca seguem as mesmas regras de ID completo e `--listing` da caixa de entrada.

## Uso com pipes

### Páginas estruturadas e ações na caixa de e-mail

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

Todo comando novo da caixa de e-mail aceita `--json`, assim como inbox, sent, search, read, draft list, preview, review e send. `co gmail --json` é a caixa de entrada padrão. O JSON usa um único envelope de esquema 1: `provider`, `account`, `operation`, `status`, `complete`, `data`, `error`, `next_command`. Ele não imprime prompts nem texto extra no stdout. Os comandos novos põem as dicas para pessoas no stderr. Falhas operacionais ou parciais saem com 1; flags inválidas e argumentos ausentes saem com 2. Uma leitura com `--mark-read` falha quando essa alteração falha. Se os metadados de escopo são desconhecidos, o provedor decide.

`data.next_cursor` continua a mesma conta, consulta, filtro e limite por 15 minutos. `data.truncated` informa que há mais páginas candidatas; `complete` significa que esta página ou operação pedida foi concluída, não que a caixa de e-mail inteira foi buscada. Mensagens e rascunhos permitem de 1 a 500 itens; unanswered examina de 1 a 100 threads por página e pode retornar menos resultados. As contagens do provedor são estimativas. A estimativa de unanswered se refere explicitamente às threads candidatas. Páginas ao vivo podem repetir ou omitir linhas se os e-mails mudarem. As listagens para pessoas também informam se há mais resultados no provedor.

Unanswered seleciona a última mensagem que não é rascunho pelo horário do provedor, verifica se ela é recebida e está na janela escolhida e inclui conversas que você iniciou. A identidade exata e normalizada da caixa de e-mail e a evidência SENT do provedor evitam correspondências por trecho e aliases adivinhados. `--exclude-automated` é opcional e filtra Auto-Submitted e cabeçalhos de envio em massa, de lista e de lixo. Nomes de remetente como support, billing e invoice não são filtrados automaticamente.

Os anexos recebidos incluem arquivos com nome aninhados e partes explicitamente inline. Os IDs de anexo do provedor e os identificadores inline `part:<partId>` são estáveis dentro da mensagem. Os bytes de uma mensagem anexada são baixados como um único arquivo; os itens aninhados nela também são listados quando o provedor os fornece como partes MIME. Os downloads exigem um diretório de destino existente e exatamente um seletor: `--all` ou `--attachment ID`. Os nomes são sanitizados; colisões ganham sufixos. Arquivos e links simbólicos existentes nunca são sobrescritos. Arquivos temporários privados só ficam visíveis depois que as verificações de base64 e de tamanho passam. Limites: 25 MB por arquivo, 100 MB por invocação, 100 anexos, profundidade MIME de 30 e 1.000 nós, e 40 MB por resposta de API em streaming. Sistemas de arquivos sem criação atômica de hard links informam uma falha. Resultados parciais mantêm os arquivos concluídos e incluem o caminho, o hash ou o erro de cada um; confira antes de tentar de novo.

As ações precisam de `gmail.modify` ou da permissão de e-mail completo. Ler, listar e baixar precisam do acesso de leitura do Gmail. Não foram acrescentados criação de marcadores, resposta automática, compartilhamento no Drive nem envio agendado. A [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md) registra as decisões de transporte e paginação.

### Saída para pessoas

Em um terminal, você recebe uma tabela Rich com colunas truncadas. Quando a saída vai para um pipe, você recebe a listagem simples com os **ids completos das mensagens**, então scripts e agentes nunca recebem um valor truncado:

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

As formas simples para pipe mantêm a dica literal do próximo comando, inclusive depois de falhas, para que o passo de recuperação continue visível para scripts e agentes.

## Uso a partir de um agente

A CLI envolve a mesma ferramenta `Gmail` que seus agentes usam:

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

Ou chame-a diretamente:

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## Solução de problemas

| Saída / resultado | Comando de recuperação |
| --- | --- |
| 0, resultado da caixa de entrada ou da busca | `co gmail read <full-message-id>` |
| 1, permissão ausente | `co auth google` |
| 1, número de mensagem desconhecido ou cache de numeração ilegível | `co gmail inbox` |
| 1, falha de conexão ao enviar ou responder | `co gmail sent` |
| 1, confirmação de rascunho recusada ou desatualizada | `co gmail draft review <draft-id> --json` |
| 1, envio de rascunho incerto | `co gmail sent --json` |
| 2, argumento de leitura ausente | `co gmail read --help` |

Leia a causa impressa e o próximo comando mesmo quando mandar a saída para um pipe. Os corpos dos erros do provedor são omitidos. Uma falha de conexão depois do envio pode significar que a resposta se perdeu após a entrega: confira os e-mails enviados antes de repetir o envio ou a resposta.

- **"Google account not connected"** → execute `co auth google`.
- **Faltam escopos do Gmail** → execute `co auth google` de novo para dar o consentimento outra vez.
- **Listagem de rascunhos indisponível** → execute `co gmail draft list` e use o ID completo ou o número com `--listing`.
- **`Draft has no attachment #N`** → execute `co gmail draft preview <draft>` e use o número do manifesto atual.
- **Um link do Drive abre com acesso negado para o destinatário** → mude você mesmo o compartilhamento no Drive ou anexe os bytes do arquivo com `--drive` em vez de `--link`.
- **Listagem de mensagens indisponível** → liste de novo com `co gmail inbox` e use um ID completo ou o token novo. Quando a conta não corresponde, não há como recorrer a outra lista.
- **Uma conta de projeto intencional não está mais selecionada** → use `co --env-file /absolute/project/.env gmail inbox`. O padrão são as configurações globais; veja a [migração de ambiente](environment.md).

## Veja também

- [`co outlook`](outlook.md): a mesma interface para uma caixa de e-mail do Outlook
- [`co email`](email.md): o endereço próprio do seu agente, sem OAuth
- [Ferramenta do Gmail](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md): a lista completa de métodos para agentes
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
